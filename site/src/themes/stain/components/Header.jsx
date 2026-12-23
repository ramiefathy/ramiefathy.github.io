import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CommandPalette from './CommandPalette.jsx';
import Icon, { Mark, StainIcon } from './Icon.jsx';
import { PAGES, currentPath, isActive, link, onNavigate } from '../lib/routes.js';
import { lockScroll, unlockScroll } from '../../../lib/scrollLock.js';
import { centreOf, getStain, setStain } from '../lib/stain.js';
import { copyText } from '../lib/clipboard.js';
import profile from '../../../data/profile.json';

const email = profile.contact.email.replace(/^mailto:/, '');
const NAV = PAGES.filter((p) => p.href !== '/');

const Header = ({ path = '' }) => {
  const [here, setHere] = useState(path);
  const [stain, setLocalStain] = useState('he');
  const [finding, setFinding] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mod, setMod] = useState('Ctrl K');
  const [said, setSaid] = useState('');
  const sheet = useRef(null);
  const stainBtn = useRef(null);

  useEffect(() => {
    const update = () => setHere(currentPath());
    update();
    setLocalStain(getStain());
    if (/Mac|iP(hone|ad|od)/.test(navigator.platform)) setMod('⌘ K');
    const onStain = (event) => setLocalStain(event.detail);
    window.addEventListener('stainchange', onStain);
    const off = onNavigate(update);
    return () => { off(); window.removeEventListener('stainchange', onStain); };
  }, []);

  useEffect(() => {
    if (!said) return undefined;
    const t = setTimeout(() => setSaid(''), 3200);
    return () => clearTimeout(t);
  }, [said]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key?.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
        event.preventDefault();
        setMenu(false);
        setFinding((v) => !v);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!menu) return undefined;
    const el = sheet.current;
    el.showModal();
    lockScroll();
    const wide = window.matchMedia('(min-width: 62.0625rem)');
    const onWide = () => setMenu(false);
    wide.addEventListener('change', onWide);
    return () => { wide.removeEventListener('change', onWide); unlockScroll(); if (el.open) el.close(); };
  }, [menu]);

  const flip = useCallback(() => {
    const btn = stainBtn.current;
    setStain(getStain() === 'if' ? 'he' : 'if', btn?.offsetParent ? centreOf(btn) : undefined);
  }, []);
  const closeFinder = useCallback(() => setFinding(false), []);

  const actions = useMemo(() => [
    { label: 'Copy email address', hint: email, keywords: 'copy email contact address', run: async () => setSaid((await copyText(email)) ? 'Email address copied' : `Copy failed. The address is ${email}`) },
    { label: stain === 'if' ? 'Use light theme' : 'Use dark theme', hint: stain === 'if' ? 'H&E' : 'Immunofluorescence', keywords: 'theme light dark mode stain h&e immunofluorescence', run: flip }
  ], [stain, flip]);

  const current = (href) => (isActive(here, href) ? 'page' : undefined);
  const stainLabel = stain === 'if' ? 'Use light theme (H&E)' : 'Use dark theme (immunofluorescence)';

  return (
    <header className="masthead">
      <div className="wrap masthead__in">
        <a className="wordmark" href={link('/')} aria-current={current('/')}><Mark />Ramie Fathy, MD</a>
        <nav aria-label="Main">
          <ul>{NAV.map((p) => <li key={p.href}><a href={link(p.href)} aria-current={current(p.href)}>{p.label}</a></li>)}</ul>
        </nav>
        <div className="masthead__tools">
          <button type="button" className="finder-key" onClick={() => setFinding(true)} aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K">
            <Icon name="search" />Search <kbd>{mod}</kbd>
          </button>
          <button type="button" className="iconbtn iconbtn--find" onClick={() => setFinding(true)} aria-haspopup="dialog" aria-label="Search"><Icon name="search" /></button>
          <button type="button" className="iconbtn" ref={stainBtn} onClick={flip} aria-label={stainLabel} title={stainLabel}><StainIcon /></button>
          <button type="button" className="iconbtn iconbtn--menu" onClick={() => setMenu(true)} aria-haspopup="dialog" aria-expanded={menu} aria-label="Menu"><Icon name="menu" /></button>
        </div>
      </div>

      <dialog className="sheet" ref={sheet} aria-label="Menu" onCancel={(event) => { event.preventDefault(); setMenu(false); }}>
        <div className="sheet__in">
          <div className="sheet__top">
            <span className="wordmark"><Mark />Ramie Fathy, MD</span>
            <button type="button" className="iconbtn" onClick={() => setMenu(false)} aria-label="Close menu"><Icon name="close" /></button>
          </div>
          <nav aria-label="Main, small screens">
            <ul>{PAGES.map((p, i) => <li key={p.href} style={{ '--i': i }}><a href={link(p.href)} aria-current={current(p.href)} onClick={() => setMenu(false)}>{p.label}</a></li>)}</ul>
          </nav>
          <div className="sheet__foot">
            <button type="button" className="btn" onClick={() => { setMenu(false); setFinding(true); }}><Icon name="search" />Search the site</button>
            <button type="button" className="btn" onClick={flip}><StainIcon />{stain === 'if' ? 'Use light theme' : 'Use dark theme'}</button>
          </div>
        </div>
      </dialog>

      <CommandPalette here={here} open={finding} onClose={closeFinder} actions={actions} />
      <div className={`toast${said ? ' is-open' : ''}`} role="status" aria-live="polite">
        {said}
      </div>
    </header>
  );
};

export default Header;
