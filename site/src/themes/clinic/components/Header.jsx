import React, { useEffect, useState } from 'react';
import profile from '../../../data/profile.json';
import { pages, pageUrl, Out, Round, Icon, Modal } from './Shared.jsx';
import CommandPalette from './CommandPalette.jsx';

function Brand() {
  return (
    <a className="brand" href={pageUrl('/')} aria-label="Ramie Fathy, MD — Home">
      <svg
        viewBox="0 0 50 50"
        width="42"
        height="42"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.38"
      >
        {Array.from({ length: 16 }, (_, i) => (
          <ellipse
            key={i}
            cx="25"
            cy="11"
            rx="4.5"
            ry="9.9"
            transform={`rotate(${i * 22.5} 25 25)`}
          />
        ))}
        <circle cx="25" cy="25" r="2.3" fill="currentColor" stroke="none" />
      </svg>
      <span>
        Ramie Fathy, <i>MD</i>
      </span>
    </a>
  );
}

export default function Header({ path = '/' }) {
  const [overlay, set] = useState('');
  const [isMac, setIsMac] = useState(true);
  const close = () => set('');
  const search = () => set('palette');

  useEffect(() => {
    const plat = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '').toLowerCase();
    setIsMac(/mac|iphone|ipad|ipod/.test(plat));
  }, []);

  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!document.querySelector('dialog[open]:not(.palette,.drawer)'))
          set((x) => (x === 'palette' ? '' : 'palette'));
      }
    }
    document.addEventListener('keydown', onKey);
    window.addEventListener('atlas-search', search);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('atlas-search', search);
    };
  }, []);

  const links = pages.map(([href, name]) => (
    <a
      key={href}
      href={pageUrl(href)}
      aria-current={href === path ? 'page' : undefined}
      onClick={close}
    >
      {name}
    </a>
  ));

  return (
    <>
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById('main-content');
          if (main) {
            main.focus();
            main.scrollIntoView();
          }
        }}
      >
        Skip to main content
      </a>
      <header className="mast">
        <div className="wrap mast-body">
          <Brand />
          <nav className="desktop" aria-label="Main">
            {links.slice(0, 6)}
          </nav>
          <div className="utilities">
            <button
              type="button"
              className="find"
              title="Search (⌘K / Ctrl+K)"
              aria-label="Search site"
              aria-haspopup="dialog"
              onClick={search}
            >
              <Icon name="search" size={18} />
              <span>Search</span>
              <kbd aria-hidden="true">
                {isMac ? (
                  <>
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="M8 8H5a3 3 0 1 1 3-3v14a3 3 0 1 1-3-3h14a3 3 0 1 1-3 3V5a3 3 0 1 1 3 3z" />
                    </svg>{' '}
                    K
                  </>
                ) : (
                  'Ctrl K'
                )}
              </kbd>
            </button>
            <button
              type="button"
              className="hamb"
              aria-label="Open navigation"
              aria-haspopup="dialog"
              aria-expanded={overlay === 'drawer'}
              onClick={() => set('drawer')}
            >
              <Icon name="menu" size={24} />
            </button>
          </div>
        </div>
      </header>
      {overlay === 'drawer' && (
        <Modal className="drawer" label="Navigation" close={close}>
          <div className="modal-head">
            <span className="label">Navigation</span>
            <Round label="Close navigation" name="close" onClick={close} />
          </div>
          <nav aria-label="Mobile">{links}</nav>
          <button type="button" className="btn" onClick={search}>
            <Icon name="search" size={18} />
            Search site
          </button>
        </Modal>
      )}
      {overlay === 'palette' && <CommandPalette close={close} />}
    </>
  );
}

export function Footer({ year = 2026 }) {
  return (
    <footer>
      <div className="wrap">
        <div className="endpaper">
          <div>
            <Brand />
            <p>{profile.title}</p>
            <p className="pin">
              <Icon name="pin" size={15} />
              {profile.location}
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="label">Pages</h2>
            {pages.slice(0, 6).map(([href, name]) => (
              <a key={href} href={pageUrl(href)}>
                {name}
              </a>
            ))}
          </nav>
          <div>
            <h2 className="label">Connect</h2>
            <a href={profile.contact.email}>
              Email <Icon name="mail" size={15} />
            </a>
            {[
              ['LinkedIn', 'linkedin'],
              ['Google Scholar', 'scholar'],
              ['ResearchGate', 'researchgate'],
            ].map(([name, key]) => (
              <Out key={key} href={profile.contact[key]}>
                {name}
                <Icon name="external" size={13} />
              </Out>
            ))}
          </div>
          <div>
            <h2 className="label">Colophon</h2>
            <Out href="https://github.com/ramiefathy/ramiefathy.github.io">
              Source on GitHub <Icon name="external" size={13} />
            </Out>
            <a href={pageUrl('/legacy')}>Legacy archive</a>
            <p>
              Set in Newsreader, IBM Plex Sans,{' '}
              <br />
              and Space Mono.
            </p>
          </div>
        </div>
        <div className="footline">
          <span>
            © {year} {profile.name}
          </span>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo(0, 0);
              document.querySelector('header .brand')?.focus({ preventScroll: true });
            }}
          >
            Back to top <Icon name="up" size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
