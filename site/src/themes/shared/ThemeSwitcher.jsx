import React, { useEffect, useId, useRef, useState } from 'react';
import { portfolioLink, previewPrefix, switchUrl } from './routes.js';
import './themeSwitcher.css';

export const THEMES = [
  {
    id: 'console',
    label: 'Field Console',
    tagline: 'Dark editorial terminal',
    swatches: ['#0b0e13', '#f3efe6', '#d97757'],
  },
  {
    id: 'clinic',
    label: 'Illustrated Clinic',
    tagline: 'Warm anatomical plates',
    swatches: ['#faf8f1', '#17473e', '#9e4327'],
  },
  {
    id: 'stain',
    label: 'Histologic Stain',
    tagline: 'H&E & fluorescence slide',
    swatches: ['#f7f6fa', '#1f1a45', '#b8265a'],
  },
];

export default function ThemeSwitcher({ current = 'console' }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();
  const active = THEMES.find((t) => t.id === current) || THEMES[0];

  const currentIndex = THEMES.indexOf(active);
  const [cursor, setCursor] = useState(currentIndex);
  const [canShuffleOnReload, setCanShuffleOnReload] = useState(false);
  const options = useRef([]);

  useEffect(() => {
    if (!previewPrefix(window.location.pathname)) {
      setCanShuffleOnReload(true);
      return;
    }
    // Resolve the native href before activation, including new-tab and copy-link
    // gestures. Do not rewrite the server DOM while other islands hydrate.
    function prepareLink(event) {
      const anchor = event.target instanceof Element && event.target.closest('a[href]');
      if (!anchor || anchor.hasAttribute('download')) return;
      const href = anchor.getAttribute('href');
      const resolved = portfolioLink(href);
      if (resolved !== href) anchor.setAttribute('href', resolved);
    }
    const events = ['pointerdown', 'focusin', 'click', 'contextmenu'];
    events.forEach((type) => document.addEventListener(type, prepareLink, true));
    return () => events.forEach((type) => document.removeEventListener(type, prepareLink, true));
  }, []);

  function close() {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    setCursor(currentIndex);
    options.current[currentIndex]?.focus();
    const outside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open, currentIndex]);

  function move(event) {
    // Moving focus must not navigate away from a page (or a partially filled form).
    // Native buttons commit with Space or Enter.
    const n = THEMES.length;
    const next = { ArrowUp: (cursor + n - 1) % n, ArrowLeft: (cursor + n - 1) % n,
      ArrowDown: (cursor + 1) % n, ArrowRight: (cursor + 1) % n, Home: 0, End: n - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setCursor(next);
    options.current[next]?.focus();
  }

  function selectTheme(themeId) {
    close();
    if (themeId === current) return;
    // Only the edge can commit the canonical preference, never a preview.
    const optOut = document.createElement('style');
    optOut.textContent = '@view-transition { navigation: none; }';
    document.head.appendChild(optOut);
    window.location.assign(switchUrl(themeId, window.location));
  }

  function shuffleTheme() {
    const others = THEMES.filter((t) => t.id !== current);
    const chosen = others[Math.floor(Math.random() * others.length)];
    selectTheme(chosen.id);
  }

  return (
    <div className="rf-ts theme-switcher" ref={rootRef} onKeyDown={(event) => {
      if (open && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }}>
      {open && (
        <div
          id={menuId}
          className="rf-ts__panel"
          role="dialog"
          aria-label="Design theme switcher"
        >
          <div className="rf-ts__head">
            <span className="rf-ts__title">Edition</span>
            {canShuffleOnReload && <span className="rf-ts__hint">Hard-reload shuffles</span>}
          </div>
          <div className="rf-ts__list" onKeyDown={move} role="radiogroup" aria-label="Choose a site design theme">
            {THEMES.map((theme, i) => {
              const isCurrent = theme.id === current;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="radio"
                  ref={(el) => { options.current[i] = el; }}
                  tabIndex={cursor === i ? 0 : -1}
                  onFocus={() => setCursor(i)}
                  aria-checked={isCurrent}
                  className="rf-ts__option"
                  onClick={() => selectTheme(theme.id)}
                >
                  <span className="rf-ts__swatches" aria-hidden="true">
                    {theme.swatches.map((color) => (
                      <span key={color} style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <span className="rf-ts__meta">
                    <span className="rf-ts__name">{theme.label}</span>
                    <span className="rf-ts__desc">{theme.tagline}</span>
                  </span>
                  {isCurrent ? (
                    <svg className="rf-ts__check" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 10.5l4 4 8-8.5" />
                    </svg>
                  ) : (
                    <span className="rf-ts__check" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="rf-ts__foot">
            <button type="button" className="rf-ts__shuffle" onClick={shuffleTheme}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M16 3h5v5" />
                <path d="M4 20L21 3" />
                <path d="M21 16v5h-5" />
                <path d="M15 15l6 6" />
                <path d="M4 4l5 5" />
              </svg>
              Shuffle edition
            </button>
          </div>
        </div>
      )}
      <button
        ref={triggerRef}
        type="button"
        className="rf-ts__trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? menuId : undefined}
        aria-label={`Design theme: ${active.label}. Switch edition`}
        onClick={() => setOpen((v) => !v)}
      >
        <svg className="rf-ts__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 12l10 5 10-5" />
          <path d="M2 17l10 5 10-5" />
        </svg>
        <span>{active.label}</span>
        <svg className="rf-ts__chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l5-5 5 5" />
        </svg>
      </button>
    </div>
  );
}
