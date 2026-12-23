import React, { useEffect, useRef, useState } from 'react';
import { normalizeSearch } from '../../../utils/appCatalog.js';
import skin from '../images/skin.webp';
import cell from '../images/cell.webp';
import hair from '../images/hair.webp';
import cards from '../images/cards.webp';
import scope from '../images/scope.webp';
import book from '../images/book.webp';
import nerve from '../images/nerve.webp';
import immune from '../images/immune.webp';
import scale from '../images/scale.webp';
import bottle from '../images/bottle.webp';
import writing from '../images/writing.webp';
import lens from '../images/lens.webp';

// Astro emits ImageMetadata, the standalone preview emits local URL strings.
export const art = Object.fromEntries(
  Object.entries({
    skin,
    cell,
    hair,
    cards,
    scope,
    book,
    nerve,
    immune,
    scale,
    bottle,
    writing,
    lens,
  }).map(([key, asset]) => [key, asset.src || asset]),
);
const preview = import.meta.env.MODE === 'atlas-preview';
export const portrait = preview ? './portrait.jpg' : '/portrait.jpg';
export const pageUrl = (path) => (preview ? '#' + path : path);
export const resource = (path) =>
  preview && path.startsWith('/') ? 'https://ramiefathy.com' + path : path;
export const pages = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/apps', 'Apps'],
  ['/research', 'Research'],
  ['/blog', 'Writing'],
  ['/contact', 'Contact'],
  ['/legacy', 'Legacy archive'],
];
export const matches = (query, ...fields) => {
  const index = normalizeSearch(fields.flat().join(' '));
  return normalizeSearch(query)
    .split(' ')
    .every((word) => index.includes(word));
};
export const ordinal = (n) => String(n).padStart(2, '0');
const icons = {
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  back: 'M21 12H4m7-7-7 7 7 7',
  external: 'M5 19 19 5M6 5h13v13',
  search: 'M17 17l5 5M19 10.5a8.5 8.5 0 1 0-17 0 8.5 8.5 0 1 0 17 0',
  close: 'M5 5l14 14M19 5 5 19',
  menu: 'M2 7h20M2 16h20',
  down: 'M5 9l7 7 7-7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  check: 'M3 12l6 6L21 5',
  copy: 'M9 8h12v13H9zM5 16H3V3h12v2',
  download: 'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0m-5 0a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  stack: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  mail: 'M2 5h20v14H2zM2 6l10 8L22 6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M3 5h18M3 12h18M3 19h18',
  cite: 'M3 14V9q0-6 7-6v3Q6 6 6 11h4v8H3zm11 0V9q0-6 7-6v3q-4 0-4 5h4v8h-7z',
  enter: 'M21 5v10H4m6-6-6 6 6 6',
  zoom: 'M16 16l6 6M18 10a8 8 0 1 0-16 0 8 8 0 1 0 16 0M6 10h8M10 6v8',
  info: 'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 11v6m0-10v.5',
};
export function Icon({ name = 'arrow', size = 19 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
export function Round({ name, label, onClick, disabled = false }) {
  return (
    <button
      type="button"
      className="round"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon name={name} />
    </button>
  );
}
export const nbHyphen = (str) => String(str || '').replace(/\bGPT-4\b/g, 'GPT\u20114');
export function AppLink({ href, children, ...attrs }) {
  if (href.startsWith('/')) {
    return (
      <a href={resource(href)} {...attrs}>
        {children}
      </a>
    );
  }
  return (
    <a href={resource(href)} rel="noopener noreferrer" target="_blank" {...attrs}>
      {children}
    </a>
  );
}
export function Out({ href, children, ...attrs }) {
  return (
    <a href={resource(href)} rel="noopener noreferrer" target="_blank" {...attrs}>
      {children}
    </a>
  );
}
export function TextLink({ to, children }) {
  return (
    <a href={pageUrl(to)} className="text-link">
      {children}
      <Icon size={18} />
    </a>
  );
}
export function Kicker({ children }) {
  return <div className="kicker">{children}</div>;
}
export function Tags({ items }) {
  return (
    <div className="tags">
      {items.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
export function Filter({ label, value, onChange, options }) {
  return (
    <label className="select">
      <span className="sr">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option value={o[0]} key={o[0]}>
            {o[1]}
          </option>
        ))}
      </select>
      <Icon name="down" size={16} />
    </label>
  );
}
export function SearchBox({ value, onChange, placeholder, inputRef }) {
  const internalRef = useRef(null);
  const field = inputRef || internalRef;
  return (
    <div className="search-box">
      <Icon name="search" size={20} />
      <input
        ref={field}
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange('');
            field.current?.focus();
          }}
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}
export function Empty({ what, reset }) {
  return (
    <div className="empty">
      <Icon name="search" size={28} />
      <h3>No matching {what}</h3>
      <p>Try another search or remove a filter.</p>
      <button type="button" className="btn" onClick={reset}>
        Clear filters
      </button>
    </div>
  );
}
export function Modal({ label, children, close, className = '' }) {
  const dialog = useRef(null);
  const handler = useRef(close);
  handler.current = close;
  useEffect(() => {
    const el = dialog.current,
      prev = document.activeElement;
    el.showModal();
    document.documentElement.classList.add('locked');
    el.querySelector('[data-initial]')?.focus();
    return () => {
      el.close();
      document.documentElement.classList.remove('locked');
      if (prev?.isConnected) prev.focus({ preventScroll: true });
    };
  }, []);
  function trap(e) {
    if (e.key !== 'Tab') return;
    const list = Array.from(
      dialog.current.querySelectorAll(
        'input, button:not([disabled]), textarea, select, a[href], [tabindex="0"]',
      ),
    ).filter((el) => el.tabIndex >= 0);
    const first = list[0],
      last = list[list.length - 1];
    if (
      !list.includes(document.activeElement) ||
      (e.shiftKey ? document.activeElement === first : document.activeElement === last)
    ) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    }
  }
  return (
    <dialog
      className={className}
      ref={dialog}
      aria-label={label}
      onKeyDown={trap}
      onCancel={(e) => {
        e.preventDefault();
        handler.current();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handler.current();
      }}
    >
      <div className="modal-inner">{children}</div>
    </dialog>
  );
}
export function CopyButton({ text, label, success = 'Copied' }) {
  const [state, set] = useState('');
  useEffect(() => {
    set('');
  }, [text]);
  useEffect(() => {
    if (!state) return;
    const id = setTimeout(() => set(''), 3000);
    return () => clearTimeout(id);
  }, [state]);
  async function copy(e) {
    const button = e.currentTarget,
      root = button.closest('dialog') || document.body;
    const fallback = () => {
      const temp = document.createElement('textarea');
      temp.className = 'sr';
      temp.value = text;
      root.append(temp);
      temp.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {
      } finally {
        temp.remove();
        button.focus({ preventScroll: true });
      }
      return ok;
    };
    try {
      if (window.self !== window.top || !navigator.clipboard) {
        if (!fallback()) throw Error();
      } else await navigator.clipboard.writeText(text);
      set(success);
    } catch {
      set(fallback() ? success : 'Select text to copy');
    }
  }
  return (
    <button className="copy" type="button" onClick={copy}>
      <Icon name={state === success ? 'check' : 'copy'} size={17} />
      <span aria-live="polite">{state || label}</span>
    </button>
  );
}
