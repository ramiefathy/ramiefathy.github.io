import json
import os
import selectors
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

PORT = int(os.getenv("PORT", "4325"))
BASE = f"http://127.0.0.1:{PORT}"
HERE = Path(__file__).resolve().parent
SHOT_DIR = Path(os.getenv("SHOT_DIR", HERE / "screenshots"))
SHOT_DIR.mkdir(parents=True, exist_ok=True)
SERVER_SCRIPT = HERE / "local_worker_server.mjs"

THEMES = ["console", "clinic", "stain"]
ROUTES = ["/", "/about", "/apps", "/research", "/blog", "/contact", "/legacy"]
VIEWPORTS = [
    ("desktop", 1440, 900),
    ("tablet768", 768, 1024),
    ("tablet820", 820, 1000),
    ("mobile", 390, 844),
]

failures = []


def check(cond, msg):
    if not cond:
        failures.append(msg)
        print(f"  [FAIL] {msg}")
    else:
        print(f"  [PASS] {msg}")


def start_server():
    proc = subprocess.Popen(
        ["node", str(SERVER_SCRIPT)],
        env={**os.environ, "PORT": str(PORT)},
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    sel = selectors.DefaultSelector()
    sel.register(proc.stdout, selectors.EVENT_READ)
    deadline = time.monotonic() + 15.0
    buf = ""
    output = []
    timed_out = False
    try:
        while True:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                timed_out = True
                break
            events = sel.select(timeout=min(remaining, 0.25))
            if events:
                chunk = os.read(proc.stdout.fileno(), 4096)
                if not chunk:
                    if buf:
                        output.append(buf)
                        if "LOCAL_WORKER_READY" in buf:
                            return proc
                    break
                buf += chunk.decode("utf-8", errors="replace")
                while "\n" in buf:
                    line, buf = buf.split("\n", 1)
                    output.append(line)
                    if "LOCAL_WORKER_READY" in line:
                        return proc
            elif proc.poll() is not None:
                break
    finally:
        sel.close()

    log = "\n".join(output)
    if not timed_out and proc.poll() is not None:
        raise RuntimeError(f"Server exited early ({proc.returncode}): {log}")
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait()
    raise RuntimeError(f"Server startup timed out. Output: {log}")


def main():
    proc = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"), headless=True)

            print("=== 1. Cloudflare Worker Routing, Session Persistence & Hard-Reload Re-Roll ===")
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            page = ctx.new_page()
            console_errors = []
            page.on("pageerror", lambda e: console_errors.append(f"PAGEERROR({page.url}): {e}"))
            page.on("console", lambda m: console_errors.append(f"CONSOLE({page.url}): {m.text}") if m.type == "error" else None)

            res = page.goto(BASE + "/", wait_until="networkidle")
            first_theme = page.locator("html").get_attribute("data-site-theme")
            check(first_theme in THEMES, f"Initial random visit assigned valid theme: {first_theme}")
            check(res.headers.get("x-site-theme") == first_theme, f"X-Site-Theme header matches HTML ({first_theme})")
            check("no-store" in (res.headers.get("cache-control") or ""), "Cache-Control includes no-store")
            cookies = ctx.cookies()
            rf_cookie = next((c for c in cookies if c["name"] == "rf_theme"), None)
            check(rf_cookie is not None and rf_cookie["value"] == first_theme, f"rf_theme cookie set to {first_theme}")
            check(rf_cookie is not None and rf_cookie["expires"] == -1, "rf_theme is a session cookie (expires == -1)")

            # Navigate across site -> must preserve theme
            for route in ["/about", "/apps", "/research", "/contact"]:
                page.goto(BASE + route, wait_until="networkidle")
                t = page.locator("html").get_attribute("data-site-theme")
                check(t == first_theme, f"Navigating to {route} preserved active theme ({t})")

            # Normal reload -> must preserve theme
            page.reload(wait_until="networkidle")
            check(page.locator("html").get_attribute("data-site-theme") == first_theme, "Normal reload preserved active theme")

            # Hard reload via CDP Page.reload(ignoreCache=True) -> MUST re-roll to a DIFFERENT theme!
            cdp = ctx.new_cdp_session(page)
            prev = first_theme
            for i in range(3):
                with page.expect_navigation(wait_until="networkidle"):
                    cdp.send("Page.reload", {"ignoreCache": True})
                nxt = page.locator("html").get_attribute("data-site-theme")
                check(nxt in THEMES and nxt != prev, f"Hard reload #{i+1} re-rolled theme: {prev} -> {nxt}")
                prev = nxt

            # ThemeSwitcher manual selection & zero model names
            trigger = page.locator(".rf-ts__trigger")
            check(trigger.is_visible(), "Bottom-right ThemeSwitcher trigger is visible")
            trigger.click()
            panel = page.locator(".rf-ts__panel")
            check(panel.is_visible(), "ThemeSwitcher popover opens on click")
            panel_text = panel.inner_text()
            for forbidden in ["astra", "opus", "gpt", "claude"]:
                check(forbidden not in panel_text.lower(), f"ThemeSwitcher contains no model name '{forbidden}'")
            check("Field Console" in panel_text and "Illustrated Clinic" in panel_text and "Histologic Stain" in panel_text,
                  "ThemeSwitcher lists all 3 theme names")

            # Switch manually to each theme and confirm canonical URL (no ?theme= left behind)
            for label, slug in [("Field Console", "console"), ("Illustrated Clinic", "clinic"), ("Histologic Stain", "stain")]:
                if not panel.is_visible():
                    page.locator(".rf-ts__trigger").click()
                cur = page.locator("html").get_attribute("data-site-theme")
                if cur != slug:
                    with page.expect_navigation(wait_until="networkidle"):
                        page.locator(".rf-ts__option", has_text=label).click()
                check(page.locator("html").get_attribute("data-site-theme") == slug, f"ThemeSwitcher manually switched to {slug}")
                check("?theme=" not in page.url, f"Clean canonical URL after switching to {slug}: {page.url}")

            # Verify zero console errors before intentional 404 test
            check(len(console_errors) == 0, f"Zero console/page/ViewTransition errors during routing & switching ({console_errors})")

            # 404 page rendered in active theme
            r404 = page.goto(BASE + "/this-does-not-exist-xyz", wait_until="networkidle")
            check(r404.status == 404, f"Missing route returns HTTP 404 (got {r404.status})")
            check(page.locator("html").get_attribute("data-site-theme") == "stain", "404 rendered in active theme (stain)")

            # Out-of-scope routes untouched & single header
            oos_errors = []
            page.on("pageerror", lambda e: oos_errors.append(str(e)))
            for oos in ["/research/dermoscopy-llm-dashboard/", "/apps/mindmaps/alopecia/"]:
                r = page.goto(BASE + oos, wait_until="networkidle")
                check(r.status == 200, f"Out-of-scope {oos} returns 200")
                headers_count = page.locator("header.header-shell").count()
                check(headers_count == 1, f"Out-of-scope {oos} has clean header structure (count={headers_count})")
                if "dermoscopy-llm-dashboard" in oos:
                    check(page.locator(".llm-dashboard__loading--error").count() == 0 and
                          page.locator(".llm-dashboard [role=tab]").count() > 0,
                          "Dashboard dataset loaded and tabs rendered (not just HTTP 200)")
                check(page.locator(".rf-ts").count() == 0, f"Out-of-scope {oos} hides ThemeSwitcher")

            check(len(oos_errors) == 0, f"Zero page errors on out-of-scope routes ({oos_errors})")
            ctx.close()

            print("\n=== 2. Illustrated Clinic P0/P1 Regression Verification ===")
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            # Mock clock to Jan 1, 2027 to prove ZERO hydration error on static Footer!

            ctx.add_cookies([{"name": "rf_theme", "value": "clinic", "url": BASE}])
            page = ctx.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)

            page.clock.set_fixed_time("2027-01-01T12:00:00Z")
            page.goto(BASE + "/", wait_until="networkidle")
            # Hover hero plate to activate 2.15x loupe inspection and check overflow!
            plate = page.locator(".plate").first
            box = plate.bounding_box()
            page.mouse.move(box["x"] + box["width"] * 0.55, box["y"] + box["height"] * 0.5)
            page.wait_for_timeout(150)
            ov_hover = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            check(ov_hover <= 0, f"Clinic desktop hover loupe overflow == 0px (got {ov_hover}px)")
            check(page.locator(".plate-note").is_visible(), "Clinic visible engraving disclosure caption shown on home")
            check(page.locator(".shelf-dots button").count() == 8, "Clinic featured software shows 8 jump dots")
            check(page.locator(".covers").get_attribute("aria-live") is None, "Clinic .covers no longer has aria-live='polite'")

            # Open Command Palette -> verify lazy /search-index.json fetch works
            page.locator("header .find").click()
            page.wait_for_selector(".palette input")
            page.fill(".palette input", "RAMIE")
            page.wait_for_timeout(200)
            hits = page.locator(".palette [role='option']").count()
            check(hits >= 1, f"Clinic CommandPalette lazily loads /search-index.json (RAMIE hits={hits})")
            page.keyboard.press("Escape")

            # Screenshot desktop Clinic home + ThemeSwitcher open
            page.locator(".rf-ts__trigger").click()
            page.screenshot(path=str(SHOT_DIR / "clinic_desktop_home_switcher.png"), full_page=False)
            page.keyboard.press("Escape")

            # Clinic /apps WCAG Label-in-Name & internal target
            page.goto(BASE + "/apps", wait_until="networkidle")
            open_labels = page.evaluate("Array.from(document.querySelectorAll('.project-aside a.text-link')).map(a => a.getAttribute('aria-label'))")
            check(len(open_labels) == 15 and all(l and l.startswith("Open app:") for l in open_labels), "Clinic /apps 'Open app' links satisfy WCAG 2.5.3 Label-in-Name")
            internal_blank = page.evaluate("Array.from(document.querySelectorAll('.project-aside a.text-link')).filter(a => (a.getAttribute('href')||'').startsWith('/') && a.getAttribute('target') === '_blank').length")
            check(internal_blank == 0, "Clinic /apps internal links do not force target='_blank'")

            # Clinic /research co-authors expanded by default
            page.goto(BASE + "/research", wait_until="networkidle")
            check(page.locator("#network").is_visible(), "Clinic /research co-authors & topics panel visible by default")
            page.screenshot(path=str(SHOT_DIR / "clinic_desktop_research.png"), full_page=False)

            # Clinic /contact whitespace validation & topic pills
            page.goto(BASE + "/contact", wait_until="networkidle")
            page.locator(".contact .tags button", has_text="Clinical AI").click()
            subj_val = page.locator("input[name='subject']").input_value()
            check(subj_val == "Clinical AI inquiry", f"Clinic /contact topic pill sets subject ({subj_val})")
            page.fill("textarea[name='message']", "   ")
            page.locator("form button[type='submit']").click()
            check(page.locator(".field-error").is_visible(), "Clinic /contact rejects whitespace-only message")
            check(page.locator("textarea[name='message']").get_attribute("aria-invalid") == "true", "Clinic /contact sets aria-invalid='true'")

            # Clinic /about CV check
            page.goto(BASE + "/about", wait_until="networkidle")
            about_txt = page.inner_text("main")
            check("2012—2016" in about_txt or "2012–2016" in about_txt, "Clinic /about shows updated Princeton 2012–2016")
            check("Rodman Lab" in about_txt and "AAD Video Series" in about_txt, "Clinic /about includes Rodman Lab & AAD Video Series")
            check("House Staff Council" not in about_txt, "Clinic /about removed stale House Staff Council entry")

            # Clinic mobile 390px overflow check
            page.set_viewport_size({"width": 390, "height": 844})
            for route in ROUTES:
                page.goto(BASE + route, wait_until="networkidle")
                ov = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                check(ov <= 0, f"Clinic mobile 390px {route} overflow == 0px (got {ov}px)")
            page.goto(BASE + "/", wait_until="networkidle")
            page.screenshot(path=str(SHOT_DIR / "clinic_mobile_home.png"), full_page=False)

            check(len(errs) == 0, f"Zero console/hydration errors in Clinic (including Jan 1 2027 clock) ({errs})")
            ctx.close()

            print("\n=== 3. Histologic Stain (H&E + IF) P0/P1 Regression Verification ===")
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            ctx.add_cookies([{"name": "rf_theme", "value": "stain", "url": BASE}])
            page = ctx.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)

            page.goto(BASE + "/", wait_until="networkidle")
            page.screenshot(path=str(SHOT_DIR / "stain_desktop_home_he.png"), full_page=False)
            hero_legend = page.locator(".hero__legend").inner_text()
            check("Schematic skin section" in hero_legend, "Stain hero caption clarifies schematic dark-field fluorescence")
            # Confirm bottom-right ThemeSwitcher does NOT overlap "Stain the whole site this way"
            stain_overlap = page.evaluate("""() => {
                const a = document.querySelector('.hero__legend button').getBoundingClientRect();
                const b = document.querySelector('.rf-ts__trigger').getBoundingClientRect();
                return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
            }""")
            check(not stain_overlap, "Stain hero action button does not overlap bottom-right ThemeSwitcher")

            # Test dark-mode pre-paint theme-color sync
            page.evaluate("localStorage.setItem('stain', 'if')")
            page.reload(wait_until="networkidle")
            tc = page.locator("meta[name='theme-color']").get_attribute("content")
            check(tc == "#080c1d", f"Stain IF dark mode pre-paint theme-color synced to #080c1d (got {tc})")
            page.screenshot(path=str(SHOT_DIR / "stain_desktop_home_if.png"), full_page=False)
            page.evaluate("localStorage.setItem('stain', 'he')")

            # Test Stain /about tablet 768px and 820px CV width (no 0px/28px collapse!)
            for w, h in [(768, 1024), (820, 1000)]:
                page.set_viewport_size({"width": w, "height": h})
                page.goto(BASE + "/about", wait_until="networkidle")
                min_cv_w = page.evaluate("Math.min(...Array.from(document.querySelectorAll('.cv__what')).map(el => el.getBoundingClientRect().width))")
                check(min_cv_w >= 450, f"Stain /about tablet {w}px .cv__what width >= 450px (got {min_cv_w:.1f}px)")
                if w == 768:
                    page.screenshot(path=str(SHOT_DIR / "stain_tablet768_about.png"), full_page=False)
                # Also check Slide label strip at tablet width
                page.goto(BASE + "/apps", wait_until="networkidle")
                slide_ov = page.evaluate("""() => {
                    const labels = Array.from(document.querySelectorAll('.glass-slide__label'));
                    return Math.max(...labels.map(el => el.scrollWidth - el.clientWidth));
                }""")
                check(slide_ov <= 2, f"Stain /apps tablet {w}px slide label has zero horizontal bleed (got {slide_ov}px)")

            # Test Stain /research desktop CoauthorDial (inner paper buttons + no overlap) and citation modal
            page.set_viewport_size({"width": 1440, "height": 900})
            page.goto(BASE + "/research", wait_until="networkidle")
            inner_btns = page.locator(".dial__svg .p-btn[role='button']").count()
            check(inner_btns == 18, f"Stain CoauthorDial inner paper ring has 18 keyboard-accessible buttons (got {inner_btns})")
            # Check bounding box clearance between outer SVG labels and dial top/say
            dial_overlap = page.evaluate("""() => {
                const top = document.querySelector('.dial__top').getBoundingClientRect();
                const say = document.querySelector('.dial__say').getBoundingClientRect();
                const texts = Array.from(document.querySelectorAll('.dial__svg .n-text')).map(t => t.getBoundingClientRect());
                const hitTop = texts.filter(r => r.top < top.bottom - 2).length;
                const hitSay = texts.filter(r => r.bottom > say.top + 2).length;
                return { hitTop, hitSay };
            }""")
            check(dial_overlap["hitTop"] == 0 and dial_overlap["hitSay"] == 0, f"Stain CoauthorDial desktop labels clear toggle & caption ({dial_overlap})")
            page.screenshot(path=str(SHOT_DIR / "stain_desktop_research.png"), full_page=False)

            # Open citation modal on an et al. paper -> check RIS and EndNote notes
            page.locator("button[aria-label*='NOHARM']").click()
            page.wait_for_selector(".citebox[open]")
            page.locator(".citebox .switch button", has_text="RIS").click()
            ris_txt = page.locator(".citebox pre").inner_text()
            check("et al." in ris_txt and "N1  -" in ris_txt, "Stain RIS export includes N1 et al. abbreviation note")
            page.locator(".citebox .switch button", has_text="EndNote").click()
            enw_txt = page.locator(".citebox pre").inner_text()
            check("et al." in enw_txt and "%Z " in enw_txt, "Stain EndNote export includes %Z et al. abbreviation note")
            page.keyboard.press("Escape")

            # Test Stain /research mobile 390px -> SVG hidden, accessible bar list shown!
            page.set_viewport_size({"width": 390, "height": 844})
            page.goto(BASE + "/research", wait_until="networkidle")
            check(not page.locator(".dial__svg").is_visible(), "Stain /research mobile 390px hides crowded SVG dial")
            check(page.locator(".dial__list").is_visible(), "Stain /research mobile 390px shows accessible .dial__list")
            first_bar_h = page.locator(".dial__bar").first.bounding_box()["height"]
            check(first_bar_h >= 44, f"Stain mobile dial bar tap target >= 44px (got {first_bar_h:.1f}px)")
            page.screenshot(path=str(SHOT_DIR / "stain_mobile_research.png"), full_page=False)

            # Test Stain /contact P0 non-GET + submit handling + no URL leak
            page.set_viewport_size({"width": 1440, "height": 900})
            page.goto(BASE + "/contact", wait_until="networkidle")
            form = page.locator("form[data-compose]")
            check(form.get_attribute("method") == "post", "Stain /contact form uses method='post'")
            check((form.get_attribute("action") or "").startswith("mailto:"), "Stain /contact form action is mailto:")
            # Confirm JS validates bad emails too (even with custom inline validation active)
            page.fill("input[name='email']", "not-an-email")
            page.fill("textarea[name='message']", "Hello world")
            page.locator("form[data-compose] button[type='submit']").click()
            page.wait_for_timeout(100)
            check(page.locator("[data-compose-status]").inner_text() == "", "Stain /contact blocks invalid email address before compose")
            page.fill("input[name='email']", "")
            page.fill("textarea[name='message']", "")
            page.fill("input[name='name']", "Test User")
            page.locator("input[name='name']").press("Enter")
            page.wait_for_timeout(150)
            check("?" not in page.url, f"Stain /contact Enter-key submit never leaks query string into URL ({page.url})")
            check(page.locator("#message-error").is_visible(), "Stain /contact Enter-key submit triggers message validation error")

            # Test Stain mobile 390px overflow across all routes
            page.set_viewport_size({"width": 390, "height": 844})
            for route in ROUTES:
                page.goto(BASE + route, wait_until="networkidle")
                ov = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                check(ov <= 0, f"Stain mobile 390px {route} overflow == 0px (got {ov}px)")

            check(len(errs) == 0, f"Zero console/page errors in Stain ({errs})")
            ctx.close()

            print("\n=== 4. Field Console Verification Across Routes & Viewports ===")
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            ctx.add_cookies([{"name": "rf_theme", "value": "console", "url": BASE}])
            page = ctx.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)

            page.goto(BASE + "/", wait_until="networkidle")
            page.screenshot(path=str(SHOT_DIR / "console_desktop_home.png"), full_page=False)
            console_overlap = page.evaluate("""() => {
                const a = document.querySelector('.field-hero__hint').getBoundingClientRect();
                const b = document.querySelector('.rf-ts__trigger').getBoundingClientRect();
                return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
            }""")
            check(not console_overlap, "Field Console hero hint does not overlap bottom-right ThemeSwitcher")
            page.goto(BASE + "/about", wait_until="networkidle")
            about_txt = page.inner_text("main")
            check("Rodman Lab" in about_txt and "ABD Board-Certified" in about_txt, "Field Console /about shows updated CV facts")
            for vp_name, w, h in [("desktop", 1440, 900), ("mobile", 390, 844)]:
                page.set_viewport_size({"width": w, "height": h})
                for route in ROUTES:
                    page.goto(BASE + route, wait_until="networkidle")
                    ov = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                    check(ov <= 0, f"Field Console {vp_name} {route} overflow == 0px (got {ov}px)")
            check(len(errs) == 0, f"Zero console/page errors in Field Console ({errs})")
            ctx.close()

            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()

    print(f"\n=== SUMMARY: {len(failures)} failures ===")
    if failures:
        for f in failures:
            print(" -", f)
        sys.exit(1)


if __name__ == "__main__":
    main()
