# server/app.py
import asyncio
import hmac
import ipaddress
import websockets
import json
import os
import logging
import time
import base64
from collections import deque
from datetime import datetime, timedelta, timezone
import jwt

# Import local modules
import config 
from urllib.parse import urlparse, parse_qs
from session_manager import SessionManager
from gemini_service import GeminiService, resolve_model_override
from prompts import (
    INITIAL_GENERATION_PROMPT_TEMPLATE,
    NOTE_REFINEMENT_PROMPT_TEMPLATE,
    AI_ANALYSIS_REFINEMENT_PROMPT_TEMPLATE,
    IMAGE_ANALYSIS_PROMPT_TEMPLATE,
    CONVERSATIONAL_CASE_DISCUSSION_PROMPT_TEMPLATE,
    REALTIME_SUGGESTION_PROMPT_TEMPLATE
)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(name)s - %(message)s')
logger = logging.getLogger(__name__)

def log_event(action: str, **fields):
    payload = {"action": action, **fields}
    try:
        logger.info(json.dumps(payload))
    except Exception:
        logger.info(f"{action} | {fields}")


# Simple sliding-window rate limiter with bounded memory and stale-key pruning
class RateLimiter:
    def __init__(self, max_requests: int, window_seconds: int, max_keys: int = 4096, ttl_seconds: int | None = None):
        self.max_requests = max_requests
        self.window = window_seconds
        self.max_keys = max(1, int(max_keys))
        self.ttl = ttl_seconds if ttl_seconds is not None else max(window_seconds * 5, 300)
        self.events = {}
        self.metrics = {}
        self._last_seen = {}
        self._ops = 0

    def prune(self, now: float | None = None) -> int:
        current = time.time() if now is None else now
        stale_keys = []
        for key, q in list(self.events.items()):
            while q and q[0] <= current - self.window:
                q.popleft()
            last_seen = self._last_seen.get(key, 0.0)
            if not q and (current - last_seen) >= self.ttl:
                stale_keys.append(key)
        for key in stale_keys:
            self.events.pop(key, None)
            self.metrics.pop(key, None)
            self._last_seen.pop(key, None)
        return len(stale_keys)

    def _evict_if_full(self, incoming_key: str, now: float):
        if incoming_key in self.events or len(self.events) < self.max_keys:
            return
        self.prune(now)
        while len(self.events) >= self.max_keys and self._last_seen:
            oldest_key = min(self._last_seen, key=self._last_seen.get)
            self.events.pop(oldest_key, None)
            self.metrics.pop(oldest_key, None)
            self._last_seen.pop(oldest_key, None)

    def allow(self, key: str):
        now = time.time()
        self._ops += 1
        if self._ops % 64 == 0:
            self.prune(now)
        self._evict_if_full(key, now)
        q = self.events.setdefault(key, deque())
        metric = self.metrics.setdefault(key, {"allowed": 0, "blocked": 0, "last_block": None})
        self._last_seen[key] = now
        # Drop old events
        while q and q[0] <= now - self.window:
            q.popleft()
        if len(q) >= self.max_requests:
            metric["blocked"] += 1
            metric["last_block"] = now
            retry_after = max(1, int(self.window - (now - q[0])))
            if metric["blocked"] % RATE_LIMIT_ALERT_THRESHOLD == 0:
                log_event("rate_limit_alert", client=key, blocked=metric["blocked"], window=self.window)
            return False, retry_after
        q.append(now)
        metric["allowed"] += 1
        return True, None

    def snapshot(self):
        return self.metrics.copy()


# Initialize services
session_manager = SessionManager()
gemini_service = None
rate_limiter = RateLimiter(max_requests=60, window_seconds=60)  # 60 messages/minute per client
ai_rate_limiter = RateLimiter(max_requests=config.AI_RATE_LIMIT_PER_MIN, window_seconds=60)
active_connections_by_ip = {}
# Message types that perform no provider work and must always receive their acknowledgment.
RATE_LIMIT_EXEMPT_TYPES = frozenset({"start_new_session"})
AI_GENERATION_TYPES = frozenset({
    "stop_finalize_recording",
    "stream_generate",
    "analyze_image",
    "integrate_image_description",
    "discussion_input",
})
RATE_LIMIT_ALERT_THRESHOLD = int(os.getenv("RATE_LIMIT_ALERT_THRESHOLD", "20"))
JWT_TTL_MINUTES = 15
LEGACY_SUBJECT = "legacy-client"
MAX_SYNC_TRANSCRIPT_CHARS = 100_000
MAX_SYNC_FIELD_CHARS = 50_000
MAX_SYNC_HISTORY_ITEM_CHARS = 4_000
MAX_DISCUSSION_TEXT_CHARS = 8_000


def issue_jwt(subject: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": subject,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=JWT_TTL_MINUTES)).timestamp()),
    }
    return jwt.encode(payload, config.JWT_SIGNING_SECRET, algorithm="HS256")


def verify_jwt(token: str):
    try:
        return jwt.decode(token, config.JWT_SIGNING_SECRET, algorithms=["HS256"], options={"require": ["exp", "iat", "sub"]})
    except jwt.PyJWTError as exc:
        raise ValueError("Invalid authentication token") from None


def decode_ramie_auth_subprotocol(encoded_token: str) -> str | None:
    """
    Decode a base64url token supplied via the WebSocket subprotocol header.

    Browsers don't allow setting custom headers for WebSocket connections, so we
    support passing an auth token as a subprotocol entry:
      Sec-WebSocket-Protocol: ramie-auth.<base64url(token)>
    """

    try:
        padded = encoded_token + ("=" * (-len(encoded_token) % 4))
        raw = base64.urlsafe_b64decode(padded.encode("utf-8"))
        return raw.decode("utf-8")
    except Exception:
        return None


def _normalize_ip_token(raw_host: str | None) -> str | None:
    if not isinstance(raw_host, str):
        return None
    candidate = raw_host.strip().split("%", 1)[0]
    if not candidate:
        return None
    try:
        return str(ipaddress.ip_address(candidate))
    except ValueError:
        return candidate


def extract_client_ip(remote_address, request_headers=None) -> str | None:
    """Resolve client IP, honoring X-Forwarded-For only when TRUSTED_PROXY_HOPS > 0."""
    trusted_hops = getattr(config, "TRUSTED_PROXY_HOPS", 0)
    if trusted_hops > 0 and request_headers:
        xff = request_headers.get("X-Forwarded-For") or request_headers.get("x-forwarded-for")
        if isinstance(xff, str) and xff.strip():
            chain = [part.strip() for part in xff.split(",") if part.strip()]
            if chain and len(chain) >= trusted_hops:
                idx = len(chain) - trusted_hops
                parsed = _normalize_ip_token(chain[idx])
                if parsed:
                    return parsed

    if not remote_address:
        return None
    raw_host = remote_address[0] if isinstance(remote_address, tuple) else str(remote_address)
    return _normalize_ip_token(raw_host)


def _normalize_client_ip(remote_address) -> str | None:
    return extract_client_ip(remote_address, None)


def _is_websocket_closed(websocket) -> bool:
    """Detect closed WebSocket connections without breaking open finite-iterator test doubles."""
    if getattr(websocket, "closed", False):
        return True
    if getattr(websocket, "close_code", None) is not None:
        return True
    state = getattr(websocket, "state", None)
    return getattr(state, "name", None) in {"CLOSING", "CLOSED"}


def build_client_key(claims_sub: str | None, session_id: str | None = None, remote_address=None, request_headers=None):
    """
    Generate a normalized rate-limit bucket key without client-controlled bypasses.

    - Authenticated JWT clients are keyed by their verified token `sub` claim.
    - Legacy (shared-secret) clients are keyed by normalized client IP address
      (honoring X-Forwarded-For only when TRUSTED_PROXY_HOPS > 0) so reconnects
      cannot reset limits.
    """
    del session_id  # Never key rate limits by ephemeral per-connection session IDs.

    if isinstance(claims_sub, str):
        normalized_sub = claims_sub.strip()
        if normalized_sub and normalized_sub != LEGACY_SUBJECT:
            return f"sub:{normalized_sub}"

    ip = extract_client_ip(remote_address, request_headers)
    if ip:
        return f"{LEGACY_SUBJECT}:{ip}"

    return LEGACY_SUBJECT


def get_gemini_service():
    """Lazily construct the GeminiService when an API key is present."""
    global gemini_service
    if gemini_service is not None:
        return gemini_service

    if not config.GEMINI_API_KEY:
        logger.warning("GEMINI_API_KEY not configured; AI responses are disabled.")
        return None

    gemini_service = GeminiService(api_key=config.GEMINI_API_KEY)
    return gemini_service


async def ensure_gemini_service(websocket):
    """Ensure the Gemini client is available, otherwise notify the caller."""
    service = get_gemini_service()
    if service is None:
        await websocket.send(json.dumps({
            "type": "error",
            "message": "Gemini API key is not configured on the server. AI features are unavailable."
        }))
    return service

# --- Custom HTTP Request Processing for Health Checks ---
async def process_http_request(connection, request):
    """
    Handles initial HTTP requests.
    Responds to Render's health checks (often GET or HEAD on /)
    to prevent WebSocket handshake errors from these pings.
    """
    path = urlparse(getattr(request, "path", "") or "").path
    headers = getattr(request, "headers", None)
    upgrade_header = headers.get("Upgrade") if headers else None
    logger.debug(f"process_http_request received: Path='{path}', Upgrade='{upgrade_header}'")

    # If it's a WebSocket upgrade request, let the library handle it
    if upgrade_header and upgrade_header.lower() == "websocket":
        logger.debug("Request is a WebSocket upgrade. Passing to WebSocket handler.")
        return None  # Let the WebSocket handshake proceed

    # Treat requests to the root path (or missing path) as health checks regardless of method.
    if path in (None, '', '/'):
        logger.info(f"Responding to HTTP health check (path: '{path}').")
        return connection.respond(200, "OK")
    
    logger.warning(f"Unhandled HTTP request for path: '{path}'. Returning 404.")
    return connection.respond(404, "Not Found")


# --- WebSocket Handler ---
async def handler(websocket):
    """
    Handles WebSocket connections and messages from clients.
    """
    session_id = None
    client_key = None
    client_ip = None
    connection_counted = False
    suggestion_tasks = set()
    generation_tasks = set()
    note_generation_tasks = set()

    async def cancel_tasks(task_set):
        tasks = tuple(task_set)
        for task in tasks:
            task.cancel()
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        task_set.clear()

    async def cancel_suggestions():
        await cancel_tasks(suggestion_tasks)

    def cancel_note_generations_nonblocking():
        for task in tuple(note_generation_tasks):
            task.cancel()

    async def cancel_generations():
        await cancel_tasks(generation_tasks)
        note_generation_tasks.clear()

    def spawn_generation_task(coro):
        task = asyncio.create_task(coro)
        generation_tasks.add(task)
        task.add_done_callback(generation_tasks.discard)
        return task

    def spawn_note_generation_task(coro):
        task = asyncio.create_task(coro)
        note_generation_tasks.add(task)
        generation_tasks.add(task)
        task.add_done_callback(note_generation_tasks.discard)
        task.add_done_callback(generation_tasks.discard)
        return task

    try:
        request = getattr(websocket, "request", None)
        request_headers = getattr(request, "headers", None)
        request_path = getattr(request, "path", "") if request else ""

        origin = request_headers.get("Origin") if request_headers else None
        if not origin or not str(origin).strip():
            if not config.ALLOW_MISSING_ORIGIN:
                logger.warning("Rejected connection due to missing Origin header")
                await websocket.close(code=4003, reason="Origin required")
                return
        elif origin not in config.ALLOWED_ORIGINS:
            logger.warning(f"Rejected connection from disallowed origin: {origin}")
            await websocket.close(code=4003, reason="Origin not allowed")
            return

        subprotocol_token = None
        subprotocol_header = request_headers.get("Sec-WebSocket-Protocol") if request_headers else None
        if subprotocol_header:
            offered = [p.strip() for p in subprotocol_header.split(",") if p.strip()]
            for proto in offered:
                if proto.startswith("ramie-auth."):
                    encoded = proto[len("ramie-auth.") :]
                    subprotocol_token = decode_ramie_auth_subprotocol(encoded)
                    if not subprotocol_token:
                        logger.warning("Rejected invalid ramie-auth subprotocol token (decode failed).")
                    break

        bearer_header = request_headers.get("Authorization") if request_headers else None
        auth_header = request_headers.get("X-Auth-Token") if request_headers else None
        query_token = None

        effective_path = request_path or ""
        parsed = urlparse(effective_path)
        redacted_path = parsed.path
        if parsed.query:
            query_token = parse_qs(parsed.query).get("token", [None])[0]

        raw_token = auth_header or subprotocol_token or query_token
        presented_token = None

        if bearer_header and bearer_header.lower().startswith("bearer "):
            presented_token = bearer_header.split(" ", 1)[1].strip()
        elif raw_token:
            presented_token = raw_token.strip()

        claims = None
        issued_jwt = None

        # Accept either a signed JWT or the shared secret (for legacy clients); if shared secret, issue a short-lived JWT.
        if presented_token:
            if config.SESSION_SECRET and hmac.compare_digest(
                presented_token.encode("utf-8"),
                config.SESSION_SECRET.encode("utf-8"),
            ):
                claims = {"sub": LEGACY_SUBJECT}
                issued_jwt = issue_jwt(claims["sub"])
            else:
                try:
                    claims = verify_jwt(presented_token)
                except ValueError as exc:
                    logger.warning(f"Rejected connection due to invalid JWT: {exc}")
                    await websocket.close(code=4008, reason="Authentication required")
                    return
        else:
            logger.warning("Rejected connection due to missing token")
            await websocket.close(code=4008, reason="Authentication required")
            return

        client_ip = extract_client_ip(getattr(websocket, "remote_address", None), request_headers) or "unknown"
        max_conns = getattr(config, "MAX_CONNECTIONS_PER_IP", 20)
        current_conns = active_connections_by_ip.get(client_ip, 0)
        if current_conns >= max_conns:
            logger.warning("Rejected connection due to per-IP connection limit (%s)", client_ip)
            await websocket.close(code=4029, reason="Too many connections")
            return
        active_connections_by_ip[client_ip] = current_conns + 1
        connection_counted = True

        session_id = session_manager.create_session()
        client_key = build_client_key(
            claims.get("sub") if claims else None,
            session_id,
            websocket.remote_address,
            request_headers,
        )
        log_event(
            "connection",
            session_id=session_id,
            client=client_key,
            path=redacted_path,
            token_in_query=bool(query_token),
            token_in_subprotocol=bool(subprotocol_token),
            address=str(websocket.remote_address),
        )
        ack_payload = {"type": "connection_ack", "sessionId": session_id, "message": "Connected to AI Scribe Server"}
        if issued_jwt:
            ack_payload["token"] = issued_jwt
        await websocket.send(json.dumps(ack_payload))

        async for message_str in websocket:
            message_start = time.perf_counter()
            message_type = "unknown"
            message = None
            data = None
            try:
                message = json.loads(message_str)
                if not isinstance(message, dict) or not isinstance(message.get("type"), str):
                    raise ValueError()
                data = message.get("data", {})
                if not isinstance(data, dict):
                    raise ValueError()
            except (ValueError, TypeError):
                message = None
            # The client fences all clinical output until its reset is acknowledged, so the
            # cheap, local session reset must always be answered rather than rate-limited.
            rate_limit_exempt = message is not None and message["type"] in RATE_LIMIT_EXEMPT_TYPES
            if not rate_limit_exempt:
                allowed, retry_after = rate_limiter.allow(client_key)
                if not allowed:
                    await websocket.send(json.dumps({
                        "type": "error",
                        "message": "Rate limit exceeded. Please slow down and retry.",
                        "retryAfter": retry_after
                    }))
                    log_event("rate_limited", client=client_key, session_id=session_id, retry_after=retry_after)
                    continue
                if message is not None and message["type"] in AI_GENERATION_TYPES:
                    ai_allowed, ai_retry_after = ai_rate_limiter.allow(client_key)
                    if not ai_allowed:
                        await websocket.send(json.dumps({
                            "type": "error",
                            "message": "AI generation rate limit exceeded. Please slow down and retry.",
                            "retryAfter": ai_retry_after
                        }))
                        log_event("ai_rate_limited", client=client_key, session_id=session_id, retry_after=ai_retry_after)
                        continue
            if message is None:
                await websocket.send(json.dumps({"type": "error", "message": "Invalid message format."}))
                continue
            message_type = message["type"]
            current_session_id_to_use = session_id 

            session = session_manager.get_session(current_session_id_to_use)
            if not session:
                logger.error(f"Session {current_session_id_to_use} not found for client {websocket.remote_address}")
                await websocket.send(json.dumps({"type": "error", "message": "Session not found. Please reconnect."}))
                break

            logger.debug("Received a client message")

            if message_type == "start_new_session":
                reset_id = data.get("resetId")
                if reset_id is not None and (not isinstance(reset_id, str) or not 1 <= len(reset_id) <= 80):
                    await websocket.send(json.dumps({"type": "error", "message": "Invalid session reset identifier."}))
                    continue
                logger.info(f"Starting new session explicitly for {current_session_id_to_use}")
                # Invalidate before yielding: providers may return while handling cancellation.
                session.reset_session_data()
                await cancel_suggestions()
                await cancel_generations()
                await websocket.send(json.dumps({
                    "type": "status", "event": "session_reset", "resetId": reset_id,
                    "message": "New session initialized. Ready to record."
                }))

            elif message_type == "transcript_segment":
                segment = data.get("segment", "")
                is_final = data.get("is_final", data.get("isFinal", False))

                if not isinstance(segment, str) or not isinstance(is_final, bool):
                    await websocket.send(json.dumps({"type": "error", "message": "Invalid transcript segment."}))
                    continue

                segment = segment[:MAX_SYNC_FIELD_CHARS]
                is_discussion = bool(data.get("is_discussion", data.get("isDiscussion", False)))
                if is_discussion:
                    # Do not pollute the encounter transcript with "discussion" microphone input.
                    if segment.strip():
                        session.add_discussion_entry("physician", segment.strip()[:MAX_SYNC_HISTORY_ITEM_CHARS])
                    continue

                session.add_transcript_segment(segment, is_final)
                current_word_count = len(session.full_transcript.split())
                suggestion_trigger_threshold = 20
                if is_final and current_word_count > session.last_suggestion_word_count + suggestion_trigger_threshold:
                    ai_allowed, _ = ai_rate_limiter.allow(client_key)
                    if not ai_allowed:
                        logger.debug("Skipping realtime suggestions due to AI rate limit for %s", client_key)
                        continue
                    session.last_suggestion_word_count = current_word_count
                    session.generation += 1  # Invalidate superseded suggestion context before awaiting.
                    await cancel_suggestions()
                    task = asyncio.create_task(
                        trigger_realtime_suggestions(
                            websocket, current_session_id_to_use, data.get("modelName")
                        )
                    )
                    suggestion_tasks.add(task)
                    task.add_done_callback(suggestion_tasks.discard)

            elif message_type == "stop_finalize_recording":
                logger.info(f"Finalizing recording for session {current_session_id_to_use}")
                provided_transcript = data.get("transcript")
                if isinstance(provided_transcript, str) and provided_transcript.strip():
                    session.full_transcript = provided_transcript.strip()[:MAX_SYNC_TRANSCRIPT_CHARS]
                session.stop_timer()
                await websocket.send(json.dumps({"type": "status", "message": "Finalizing note and analysis..."}))
                service = await ensure_gemini_service(websocket)
                if not service:
                    continue

                prompt = INITIAL_GENERATION_PROMPT_TEMPLATE(session.full_transcript)
                model_pref = resolve_model_override(data.get("modelName"))
                session.note_seq += 1
                cancel_note_generations_nonblocking()
                generation = session.generation
                note_seq = session.note_seq

                async def _run_finalize(gen=generation, nseq=note_seq, prompt_arg=prompt, model_arg=model_pref):
                    try:
                        response_text = await service.call_gemini_api(prompt_arg, model_name=model_arg)
                        if (
                            session_manager.get_session(current_session_id_to_use) is not session
                            or session.generation != gen
                            or session.note_seq != nseq
                        ):
                            return
                        note_text, analysis_text = service.parse_initial_generation(response_text)
                        session.update_draft_note(note_text)
                        session.update_ai_analysis(analysis_text)
                        await websocket.send(json.dumps({
                            "type": "initial_generation_complete",
                            "noteSeq": nseq,
                            "draftNote": note_text,
                            "aiAnalysis": analysis_text
                        }))
                    except asyncio.CancelledError:
                        return
                    except websockets.exceptions.ConnectionClosed:
                        return
                    except Exception as e:
                        if (
                            session_manager.get_session(current_session_id_to_use) is not session
                            or session.generation != gen
                            or session.note_seq != nseq
                        ):
                            return
                        logger.error("Request failed (%s)", type(e).__name__)
                        try:
                            await websocket.send(json.dumps({"type": "error", "message": "AI operation failed; no new result was saved. Please retry."}))
                        except websockets.exceptions.ConnectionClosed:
                            return

                spawn_note_generation_task(_run_finalize())

            elif message_type == "sync_session_state":
                # Restore encounter state after a transparent reconnect / JWT renewal if the
                # newly created server session has not already diverged with encounter data.
                transcript = data.get("transcript")
                draft_note = data.get("draftNote")
                ai_analysis = data.get("aiAnalysis")
                history = data.get("discussionHistory")

                if isinstance(transcript, str) and len(transcript) > MAX_SYNC_TRANSCRIPT_CHARS:
                    await websocket.send(json.dumps({"type": "error", "message": "Synced transcript exceeds maximum length."}))
                    continue
                if isinstance(draft_note, str) and len(draft_note) > MAX_SYNC_FIELD_CHARS:
                    await websocket.send(json.dumps({"type": "error", "message": "Synced draft note exceeds maximum length."}))
                    continue
                if isinstance(ai_analysis, str) and len(ai_analysis) > MAX_SYNC_FIELD_CHARS:
                    await websocket.send(json.dumps({"type": "error", "message": "Synced AI analysis exceeds maximum length."}))
                    continue

                if not session.full_transcript and isinstance(transcript, str) and transcript.strip():
                    session.full_transcript = transcript.strip()
                if not session.current_draft_note and isinstance(draft_note, str) and draft_note.strip():
                    session.update_draft_note(draft_note.strip())
                if not session.current_ai_analysis and isinstance(ai_analysis, str) and ai_analysis.strip():
                    session.update_ai_analysis(ai_analysis.strip())
                if not session.discussion_history and isinstance(history, list):
                    for item in history[-20:]:
                        if not isinstance(item, dict):
                            continue
                        role = item.get("role") or item.get("speaker")
                        # Only restore physician-authored turns; never allow client payloads to forge AI turns.
                        if role not in ("user", "physician"):
                            continue
                        content = item.get("content") if "content" in item else item.get("text")
                        if isinstance(content, str) and content.strip():
                            session.add_discussion_entry("physician", content.strip()[:MAX_SYNC_HISTORY_ITEM_CHARS])

                await websocket.send(json.dumps({
                    "type": "status",
                    "event": "session_synced",
                    "sessionId": current_session_id_to_use,
                }))

            elif message_type == "stream_generate":
                # Streaming generation - sends chunks as they arrive.
                # Supported stream types (explicit server-template allowlist only):
                # - note: generates initial note + analysis (server updates session on completion)
                # - chat: streams a conversational response (server updates discussion history)
                logger.info(f"Streaming generation for session {current_session_id_to_use}")
                stream_type = data.get("streamType", "note")
                if stream_type not in {"note", "chat"}:
                    await websocket.send(json.dumps({
                        "type": "error",
                        "area": "stream",
                        "streamType": stream_type if isinstance(stream_type, str) else "unknown",
                        "message": "Invalid stream type.",
                    }))
                    continue

                model_name_pref = resolve_model_override(data.get("modelName"))

                transcript_override = data.get("transcript")
                if isinstance(transcript_override, str) and transcript_override.strip():
                    session.full_transcript = transcript_override.strip()[:MAX_SYNC_TRANSCRIPT_CHARS]

                service = await ensure_gemini_service(websocket)
                if not service:
                    continue

                if stream_type == "note":
                    prompt = INITIAL_GENERATION_PROMPT_TEMPLATE(session.full_transcript)
                    session.note_seq += 1
                    cancel_note_generations_nonblocking()
                    note_seq = session.note_seq
                else:
                    raw_input = data.get("text", "")
                    physician_input = raw_input.strip()[:MAX_DISCUSSION_TEXT_CHARS] if isinstance(raw_input, str) else ""
                    discussion_history_text = "\n".join(
                        f"{entry.get('speaker', 'unknown')}: {entry.get('text', '')}"
                        for entry in session.discussion_history[-20:]
                    )
                    if physician_input:
                        session.add_discussion_entry("physician", physician_input[:MAX_SYNC_HISTORY_ITEM_CHARS])
                    prompt = CONVERSATIONAL_CASE_DISCUSSION_PROMPT_TEMPLATE(
                        session.full_transcript,
                        session.current_draft_note,
                        session.current_ai_analysis,
                        physician_input,
                        discussion_history_text
                    )
                    note_seq = None

                generation = session.generation

                async def _run_stream(gen=generation, nseq=note_seq, stype=stream_type, prompt_arg=prompt, model_arg=model_name_pref):
                    try:
                        full_response = ""
                        async for chunk_text, is_done in service.stream_gemini_api(prompt_arg, model_name=model_arg):
                            if session_manager.get_session(current_session_id_to_use) is not session or session.generation != gen:
                                return
                            if stype == "note" and session.note_seq != nseq:
                                return
                            if chunk_text:
                                full_response += chunk_text
                                chunk_payload = {
                                    "type": "stream_chunk",
                                    "text": chunk_text,
                                    "done": bool(is_done),
                                    "streamType": stype
                                }
                                if nseq is not None:
                                    chunk_payload["noteSeq"] = nseq
                                await websocket.send(json.dumps(chunk_payload))

                            if is_done:
                                complete_payload = {
                                    "type": "stream_complete",
                                    "fullText": full_response,
                                    "streamType": stype
                                }
                                if nseq is not None:
                                    complete_payload["noteSeq"] = nseq

                                if stype == "note":
                                    note_text, analysis_text = service.parse_initial_generation(full_response)
                                    session.update_draft_note(note_text)
                                    session.update_ai_analysis(analysis_text)
                                    complete_payload["noteText"] = note_text
                                    complete_payload["analysisText"] = analysis_text
                                elif stype == "chat":
                                    session.add_discussion_entry("ai", full_response)

                                await websocket.send(json.dumps(complete_payload))
                                break
                    except asyncio.CancelledError:
                        return
                    except websockets.exceptions.ConnectionClosed:
                        return
                    except Exception as e:
                        if session_manager.get_session(current_session_id_to_use) is not session or session.generation != gen:
                            return
                        if stype == "note" and session.note_seq != nseq:
                            return
                        logger.error("Request failed (%s)", type(e).__name__)
                        try:
                            await websocket.send(json.dumps({"type": "error", "area": "stream", "streamType": stype, "message": "Generation failed; provisional output was not saved. Please retry."}))
                        except websockets.exceptions.ConnectionClosed:
                            return

                if stream_type == "note":
                    spawn_note_generation_task(_run_stream())
                else:
                    spawn_generation_task(_run_stream())

            elif message_type == "analyze_image":
                image_base64 = data.get("imageBase64")
                image_mime_type = data.get("imageMimeType")
                model_name = resolve_model_override(data.get("modelName"), config.GEMINI_VISION_MODEL)
                
                if not image_base64 or not image_mime_type:
                    await websocket.send(json.dumps({"type": "error", "message": "Image data missing for analysis."}))
                    continue

                await websocket.send(json.dumps({"type": "status", "message": "Analyzing image..."}))
                service = await ensure_gemini_service(websocket)
                if not service:
                    continue

                prompt_text = IMAGE_ANALYSIS_PROMPT_TEMPLATE
                user_message = data.get("userMessage")
                if isinstance(user_message, str) and user_message.strip():
                    prompt_text = (
                        f"{IMAGE_ANALYSIS_PROMPT_TEMPLATE}\n\n"
                        f"Physician's accompanying question (describe visual findings relevant to this question without diagnosing): "
                        f"{user_message.strip()[:500]}"
                    )
                generation = session.generation

                async def _run_image(gen=generation, ptext=prompt_text, mname=model_name, img=image_base64, mime=image_mime_type):
                    try:
                        description = await service.call_gemini_api(ptext, model_name=mname, image_base64=img, image_mime_type=mime)
                        if session_manager.get_session(current_session_id_to_use) is not session or session.generation != gen:
                            return
                        await websocket.send(json.dumps({
                            "type": "image_analysis_result",
                            "description": description
                        }))
                    except asyncio.CancelledError:
                        return
                    except websockets.exceptions.ConnectionClosed:
                        return
                    except Exception as e:
                        if session_manager.get_session(current_session_id_to_use) is not session or session.generation != gen:
                            return
                        logger.error("Request failed (%s)", type(e).__name__)
                        try:
                            await websocket.send(json.dumps({"type": "error", "message": "AI operation failed; no new result was saved. Please retry."}))
                        except websockets.exceptions.ConnectionClosed:
                            return

                spawn_generation_task(_run_image())

            elif message_type == "integrate_image_description":
                raw_description = data.get("description", "")
                description = raw_description.strip()[:MAX_SYNC_FIELD_CHARS] if isinstance(raw_description, str) else ""
                if description:
                    session.add_image_description_to_transcript(description)
                    logger.info(f"Image description integrated for session {current_session_id_to_use}. Triggering regeneration.")
                    await websocket.send(json.dumps({"type": "status", "message": "Regenerating note and analysis with image info..."}))
                    service = await ensure_gemini_service(websocket)
                    if not service:
                        continue

                    prompt = INITIAL_GENERATION_PROMPT_TEMPLATE(session.full_transcript)
                    model_pref = resolve_model_override(data.get("modelName"))
                    session.note_seq += 1
                    cancel_note_generations_nonblocking()
                    generation = session.generation
                    note_seq = session.note_seq

                    async def _run_integrate(gen=generation, nseq=note_seq, prompt_arg=prompt, model_arg=model_pref):
                        try:
                            response_text = await service.call_gemini_api(prompt_arg, model_name=model_arg)
                            if (
                                session_manager.get_session(current_session_id_to_use) is not session
                                or session.generation != gen
                                or session.note_seq != nseq
                            ):
                                return
                            note_text, analysis_text = service.parse_initial_generation(response_text)
                            session.update_draft_note(note_text)
                            session.update_ai_analysis(analysis_text)
                            await websocket.send(json.dumps({
                                "type": "initial_generation_complete",
                                "noteSeq": nseq,
                                "draftNote": note_text,
                                "aiAnalysis": analysis_text,
                                "message": "Note and analysis updated with image findings."
                            }))
                        except asyncio.CancelledError:
                            return
                        except websockets.exceptions.ConnectionClosed:
                            return
                        except Exception as e:
                            if (
                                session_manager.get_session(current_session_id_to_use) is not session
                                or session.generation != gen
                                or session.note_seq != nseq
                            ):
                                return
                            logger.error("Request failed (%s)", type(e).__name__)
                            try:
                                await websocket.send(json.dumps({"type": "error", "message": "AI operation failed; no new result was saved. Please retry."}))
                            except websockets.exceptions.ConnectionClosed:
                                return

                    spawn_note_generation_task(_run_integrate())

            elif message_type == "discussion_input":
                raw_input = data.get("text", "")
                physician_input = raw_input.strip()[:MAX_DISCUSSION_TEXT_CHARS] if isinstance(raw_input, str) else ""
                model_name_pref = resolve_model_override(data.get("modelName"))
                transcript_override = data.get("transcript")
                intent = data.get("intent")
                request_id = data.get("requestId")

                if isinstance(transcript_override, str) and transcript_override.strip():
                    session.full_transcript = transcript_override.strip()[:MAX_SYNC_TRANSCRIPT_CHARS]

                discussion_history_text = "\n".join(
                    f"{entry.get('speaker', 'unknown')}: {entry.get('text', '')}"
                    for entry in session.discussion_history[-20:]
                )

                if physician_input:
                    session.add_discussion_entry("physician", physician_input[:MAX_SYNC_HISTORY_ITEM_CHARS])

                await websocket.send(json.dumps({"type": "status", "message": "AI is processing your input..."}))

                service = await ensure_gemini_service(websocket)
                if not service:
                    continue

                conv_prompt = CONVERSATIONAL_CASE_DISCUSSION_PROMPT_TEMPLATE(
                    session.full_transcript,
                    session.current_draft_note,
                    session.current_ai_analysis,
                    physician_input,
                    discussion_history_text
                )
                generation = session.generation
                note_seq_at_start = session.note_seq

                async def _run_discussion(
                    gen=generation,
                    nseq_start=note_seq_at_start,
                    prompt_arg=conv_prompt,
                    model_arg=model_name_pref,
                    p_input=physician_input,
                    intent_arg=intent,
                    req_id=request_id,
                ):
                    try:
                        ai_response_text = await service.call_gemini_api(prompt_arg, model_name=model_arg)
                        if session_manager.get_session(current_session_id_to_use) is not session or session.generation != gen:
                            return
                        session.add_discussion_entry("ai", ai_response_text)
                        response_payload = {
                            "type": "discussion_response",
                            "text": ai_response_text,
                        }
                        if isinstance(req_id, str) and req_id:
                            response_payload["requestId"] = req_id
                        if isinstance(intent_arg, str) and intent_arg:
                            response_payload["intent"] = intent_arg
                        await websocket.send(json.dumps(response_payload))

                        if intent_arg in ("management_plan", "general_question"):
                            return

                        lower_ai_response = ai_response_text.lower()
                        new_info_keywords_in_ai_response = [
                            "will update the note and analysis",
                            "updating the note and analysis",
                            "regenerating with new information",
                            "i've updated the note and analysis",
                            "i will update both",
                        ]
                        note_update_keywords_in_ai_response = [
                            "will update the clinical note",
                            "updating the clinical note",
                            "i've updated the clinical note",
                        ]
                        physician_new_info_keywords = [
                            "patient also reports",
                            "new finding:",
                            "update on symptoms:",
                            "i forgot to mention:",
                            "add to history:",
                            "observed that:",
                            "test result shows",
                            "labs are back",
                            "correction to symptoms",
                            "additional detail is",
                            "the image shows",
                        ]

                        should_regenerate_all = any(k in lower_ai_response for k in new_info_keywords_in_ai_response) or (
                            isinstance(p_input, str) and any(k in p_input.lower() for k in physician_new_info_keywords)
                        )
                        should_update_note_only = any(k in lower_ai_response for k in note_update_keywords_in_ai_response) and not should_regenerate_all

                        if should_regenerate_all or should_update_note_only:
                            # If a newer explicit note operation (e.g. image integration) superseded this
                            # discussion turn while it was waiting on Gemini, do not overwrite the newer note.
                            if session.note_seq != nseq_start:
                                return
                            session.note_seq += 1
                            cancel_note_generations_nonblocking()
                            active_note_seq = session.note_seq

                        if should_regenerate_all:
                            logger.info(f"Discussion triggered full regeneration for session {current_session_id_to_use}")
                            session.add_transcript_segment(
                                f"\n\n--- PHYSICIAN INPUT (DISCUSSION LEADING TO REGEN) ---\n{p_input}\n--- END PHYSICIAN INPUT ---\n",
                                True
                            )
                            regen_prompt = INITIAL_GENERATION_PROMPT_TEMPLATE(session.full_transcript)
                            regen_response_text = await service.call_gemini_api(regen_prompt, model_name=model_arg)
                            if (
                                session_manager.get_session(current_session_id_to_use) is not session
                                or session.generation != gen
                                or session.note_seq != active_note_seq
                            ):
                                return
                            new_note, new_analysis = service.parse_initial_generation(regen_response_text)
                            session.update_draft_note(new_note)
                            session.update_ai_analysis(new_analysis)
                            await websocket.send(json.dumps({
                                "type": "initial_generation_complete",
                                "noteSeq": active_note_seq,
                                "draftNote": new_note,
                                "aiAnalysis": new_analysis,
                                "updateSource": "discussion_input_regen_all"
                            }))
                        elif should_update_note_only:
                            logger.info(f"Discussion triggered note refinement for session {current_session_id_to_use}")
                            ref_prompt = NOTE_REFINEMENT_PROMPT_TEMPLATE(session.full_transcript, session.current_draft_note, p_input)
                            refined_note = await service.call_gemini_api(ref_prompt, model_name=model_arg)
                            if (
                                session_manager.get_session(current_session_id_to_use) is not session
                                or session.generation != gen
                                or session.note_seq != active_note_seq
                            ):
                                return
                            session.update_draft_note(refined_note)
                            await websocket.send(json.dumps({
                                "type": "note_updated",
                                "noteSeq": active_note_seq,
                                "draftNote": refined_note
                            }))
                    except asyncio.CancelledError:
                        return
                    except websockets.exceptions.ConnectionClosed:
                        return
                    except Exception as e:
                        if session_manager.get_session(current_session_id_to_use) is not session or session.generation != gen:
                            return
                        logger.error("Request failed (%s)", type(e).__name__)
                        err_payload = {"type": "error", "area": "discussion", "message": "AI operation failed; no new result was saved. Please retry."}
                        if isinstance(req_id, str) and req_id:
                            err_payload["requestId"] = req_id
                        try:
                            await websocket.send(json.dumps(err_payload))
                        except websockets.exceptions.ConnectionClosed:
                            return

                spawn_generation_task(_run_discussion())
            
            elif message_type == "request_session_data_for_save":
                logger.info(f"Client {current_session_id_to_use} requested session data for saving.")
                patient_id = data.get("patientId", "UnknownPatient") 
                visit_date = data.get("visitDate", "UnknownDate")   
                
                await websocket.send(json.dumps({
                    "type": "session_data_response",
                    "patientId": patient_id,
                    "visitDate": visit_date, 
                    "duration": session.get_formatted_duration(),
                    "transcript": session.full_transcript,
                    "aiClinicalNote": session.current_draft_note,
                    "aiAnalysis": session.current_ai_analysis
                }))

            else:
                logger.warning("Unknown message type received")
                await websocket.send(json.dumps({"type": "error", "message": "Unknown message type."}))
                continue

            duration_ms = int((time.perf_counter() - message_start) * 1000)
            log_event(
                "message_processed",
                session_id=session_id,
                client=client_key,
                message_type=message_type,
                latency_ms=duration_ms,
                rate_limit=rate_limiter.snapshot().get(client_key, {})
            )

        if generation_tasks:
            if _is_websocket_closed(websocket):
                await cancel_generations()
            else:
                await asyncio.gather(*tuple(generation_tasks), return_exceptions=True)

    except websockets.exceptions.ConnectionClosedOK:
        logger.info(f"Client disconnected: {websocket.remote_address}, Session ID: {session_id}")
    except websockets.exceptions.ConnectionClosedError as e:
        logger.error("Request failed (%s)", type(e).__name__)
    except Exception as e:
        logger.error("Request failed (%s)", type(e).__name__)
        try:
            await websocket.send(json.dumps({"type": "error", "message": "An unexpected server error occurred."}))
        except websockets.exceptions.ConnectionClosed:
            logger.warning("Connection already closed.")
    finally:
        if connection_counted and client_ip:
            remaining = active_connections_by_ip.get(client_ip, 0) - 1
            if remaining > 0:
                active_connections_by_ip[client_ip] = remaining
            else:
                active_connections_by_ip.pop(client_ip, None)
        if session_id:
            session_manager.remove_session(session_id)
        await cancel_suggestions()
        await cancel_generations()
        rate_limiter.prune()
        ai_rate_limiter.prune()
        if session_id:
            log_event("session_cleanup", session_id=session_id, client=client_key, rate_limit=rate_limiter.snapshot().get(client_key, {}))

async def trigger_realtime_suggestions(websocket, session_id, client_model_pref=None):
    session = session_manager.get_session(session_id)
    if not session or not session.full_transcript.strip():
        return

    generation = session.generation
    recent_context_chars = 1000 
    transcript_segment = session.full_transcript[-recent_context_chars:]

    if not transcript_segment.strip():
        return

    service = get_gemini_service()
    if service is None:
        await websocket.send(json.dumps({
            "type": "error",
            "area": "suggestions",
            "message": "Gemini API key is not configured on the server. Suggestions unavailable."
        }))
        return

    logger.info(f"Triggering real-time suggestion for session {session_id}")
    await websocket.send(json.dumps({"type": "status", "area": "suggestions", "message": "AI thinking of suggestions..."}))
    
    prompt = REALTIME_SUGGESTION_PROMPT_TEMPLATE(transcript_segment, list(session.shown_suggestion_texts))
    try:
        suggestion_model = resolve_model_override(client_model_pref, config.GEMINI_SUGGESTION_MODEL)
        suggestions_text = await service.call_gemini_api(prompt, model_name=suggestion_model)
        if session_manager.get_session(session_id) is not session or session.generation != generation:
            return
        
        if suggestions_text and suggestions_text.strip().lower() != "no specific suggestions at this moment.":
            new_suggestions = [s.strip() for s in suggestions_text.split('\n') if s.strip()]
            unique_new_suggestions = []
            for sug_text in new_suggestions:
                clean_sug = sug_text.removeprefix("Suggestion:").strip().removeprefix("- ").strip()
                if clean_sug and clean_sug not in session.shown_suggestion_texts:
                    unique_new_suggestions.append(clean_sug)
                    session.shown_suggestion_texts.add(clean_sug) 
            
            if unique_new_suggestions:
                await websocket.send(json.dumps({
                    "type": "realtime_suggestions",
                    "suggestions": unique_new_suggestions
                }))
        else:
             await websocket.send(json.dumps({
                    "type": "realtime_suggestions",
                    "suggestions": [],
                    "message": "No specific suggestions at this moment."
                }))
    except Exception as e:
        if session_manager.get_session(session_id) is not session or session.generation != generation:
            return
        logger.error("Request failed (%s)", type(e).__name__)
        await websocket.send(json.dumps({"type": "error", "area": "suggestions", "message": "Error fetching suggestions."}))

def select_subprotocol(connection, offered_subprotocols):
    """
    Select a non-secret subprotocol to acknowledge browser clients without echoing
    the `ramie-auth.<base64url(token)>` credential in HTTP 101 response headers.
    """
    offered = list(offered_subprotocols or [])
    if "ramie.v1" in offered:
        return "ramie.v1"
    for proto in offered:
        if isinstance(proto, str) and proto.startswith("ramie-auth."):
            return proto
    return None


async def main():
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8765)) 
    
    logger.info(f"Starting WebSocket server on {host}:{port}")
    async with websockets.serve(
        handler,
        host,
        port,
        max_size=10 * 1024 * 1024,  # Increased max_size for image data
        process_request=process_http_request,
        select_subprotocol=select_subprotocol,
    ):
        await asyncio.Future()

if __name__ == "__main__":
    if not config.GEMINI_API_KEY:
        logger.warning("GEMINI_API_KEY not found; AI functionality will be disabled until it is provided.")

    os.environ['PYTHONUNBUFFERED'] = '1'
    asyncio.run(main())
