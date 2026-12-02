import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import DOMPurify from 'isomorphic-dompurify';
import type { DiagramCitation } from '../types';

export interface SideDrawerContent {
  title: string;
  markdown: string;                    // raw HTML string from authored JSON; sanitized at render
  citations?: DiagramCitation[];
  meta?: string;                       // optional Space Mono caption shown above title
}

export interface SideDrawerProps {
  content: SideDrawerContent | null;
  onClose: () => void;
}

function isSafeHttpUrl(url?: string): url is string {
  return typeof url === 'string' && /^https?:\/\//i.test(url.trim());
}

export function SideDrawer({ content, onClose }: SideDrawerProps) {
  const safeBody = useMemo(
    () => (content ? DOMPurify.sanitize(content.markdown ?? '') : ''),
    [content],
  );
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const handleClose = useCallback(() => {
    const opener = openerRef.current;
    onClose();
    if (opener && opener.isConnected && typeof opener.focus === 'function') {
      requestAnimationFrame(() => opener.focus());
    }
  }, [onClose]);

  useEffect(() => {
    const isOpen = Boolean(content);
    if (isOpen && !wasOpenRef.current) {
      openerRef.current = document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement
        ? (document.activeElement as HTMLElement)
        : null;
      closeButtonRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [content]);

  useEffect(() => {
    if (!content) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [content, handleClose]);

  if (!content) return null;
  return (
    <aside className="side-drawer" role="complementary" aria-label="Concept detail">
      <button
        ref={closeButtonRef}
        type="button"
        className="side-drawer__close"
        onClick={handleClose}
        aria-label="Close detail"
      >
        ×
      </button>
      {content.meta && <p className="side-drawer__meta">{content.meta}</p>}
      <h3 className="side-drawer__title">{content.title}</h3>
      <div
        className="side-drawer__body"
        dangerouslySetInnerHTML={{ __html: safeBody }}
      />
      {content.citations && content.citations.length > 0 && (
        <div className="side-drawer__citations">
          <h4>Citations</h4>
          <ul>
            {content.citations.map((c, i) => (
              <li key={i}>
                {c.quote && <span>{c.quote}</span>}
                {c.pmid && <a href={`https://pubmed.ncbi.nlm.nih.gov/${c.pmid}/`} target="_blank" rel="noreferrer">PMID {c.pmid}</a>}
                {c.doi && <a href={`https://doi.org/${c.doi}`} target="_blank" rel="noreferrer">DOI {c.doi}</a>}
                {isSafeHttpUrl(c.url) && <a href={c.url} target="_blank" rel="noreferrer">Source</a>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
