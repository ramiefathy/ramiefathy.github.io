import React, { useState, useRef } from 'react';
import profile from '../../../data/profile.json';
import { publications } from '../../../data/publications.js';
import {
  Icon,
  Round,
  Out,
  AppLink,
  TextLink,
  Modal,
  pageUrl,
  ordinal,
  nbHyphen,
  art,
  portrait,
} from './Shared.jsx';

const plates = [
  [
    'skin',
    'Skin cross-section',
    'An engraved cutaway of skin with follicles, vessels and layers of fatty tissue.',
  ],
  ['hair', 'Hair follicle', 'Longitudinal view of a hair follicle and sebaceous gland.'],
  ['cell', 'Melanocyte', 'A stylized pigment cell with branching processes.'],
];

function Atlas() {
  const [index, select] = useState(0);
  const [expanded, expand] = useState(false);
  const [zoom, magnify] = useState(false);
  const touch = useRef(null);
  const [image, title, alt] = plates[index];

  function turn(dir) {
    select((i) => (i + dir + plates.length) % plates.length);
    magnify(false);
  }

  const controls = (
    <div className="plate-controls">
      <Round label="Previous illustration" name="back" onClick={() => turn(-1)} />
      <div aria-live="polite" aria-atomic="true">
        <span>Fig. {ordinal(index + 1)}</span> {title}
      </div>
      <Round label="Next illustration" name="arrow" onClick={() => turn(1)} />
    </div>
  );

  function move(e) {
    const el = e.currentTarget;
    const b = el.getBoundingClientRect();
    const x = e.clientX - b.x;
    const y = e.clientY - b.y;
    if (!e.clientX && !e.clientY) return;
    el.style.setProperty('--x', `${(x / b.width) * 100}%`);
    el.style.setProperty('--y', `${(y / b.height) * 100}%`);
    if (!el.classList.contains('plate') || e.pointerType === 'touch') return;
    const img = el.firstElementChild;
    const radius = b.width * 0.13;
    const inside =
      x > radius &&
      x < Math.min(img.offsetLeft + img.offsetWidth, b.width - radius) &&
      y > radius &&
      y < b.height - radius;
    el.classList.toggle('inspecting', inside);
    if (inside) {
      el.style.setProperty('--ox', `${x - img.offsetLeft}px`);
      el.style.setProperty('--oy', `${y - img.offsetTop}px`);
    }
  }

  return (
    <figure className="atlas" aria-label="Illustrated plates">
      <div
        className="stage"
        onTouchStart={(e) => {
          touch.current = e.touches[0];
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.clientX;
          if (
            Math.abs(dx) > 50 &&
            Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - touch.current.clientY)
          )
            turn(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <button
          type="button"
          key={image}
          className={'plate ' + image}
          aria-label={'Enlarge illustration: ' + title}
          aria-describedby={index === 0 ? 'skin-labels' : undefined}
          onPointerMove={move}
          onClick={() => expand(true)}
        >
          <img src={art[image]} alt={alt} fetchpriority="high" draggable="false" />
          <span className="enlarge" aria-hidden="true">
            <Icon name="zoom" size={18} />
          </span>
          <span className="inspection" aria-hidden="true">
            <img src={art[image]} alt="" draggable="false" />
          </span>
        </button>
        {index === 0 && (
          <svg className="leaders" viewBox="0 0 560 412" aria-hidden="true">
            {[
              [350, 133, 103, 'Epidermis'],
              [360, 222, 222, 'Dermis'],
              [357, 345, 345, 'Hypodermis'],
            ].map(([x, y, end, name]) => (
              <g key={name}>
                <path
                  d={`M${x} ${y}H400L434 ${end}H459`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="3.4"
                  fill="currentColor"
                  stroke="var(--paper)"
                  strokeWidth="1.4"
                />
                <text x="469" y={end + 5} fill="currentColor">
                  {name}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>
      <figcaption>
        {index === 0 && <span className="sr" id="skin-labels">Labeled layers: epidermis, dermis and hypodermis.</span>}
        {controls}
        <p className="plate-note">Illustrative anatomical engraving&#160;· Not for clinical reference</p>
      </figcaption>
      {expanded && (
        <Modal
          className="plate-modal"
          label={title + ' illustration'}
          close={() => {
            expand(false);
            magnify(false);
          }}
        >
          <div className="modal-head">
            <span className="label">Illustrative plate · {ordinal(index + 1)} / 03</span>
            <Round
              label="Close illustration"
              name="close"
              onClick={() => {
                expand(false);
                magnify(false);
              }}
            />
          </div>
          <button
            type="button"
            className={'lightbox' + (zoom ? ' zoom' : '')}
            aria-label={zoom ? 'Zoom out' : 'Zoom in'}
            aria-pressed={zoom}
            onPointerMove={move}
            onClick={(e) => {
              move(e);
              magnify(!zoom);
            }}
          >
            <img src={art[image]} alt={alt} />
          </button>
          {controls}
          <small>Illustrative anatomical engraving · Not for clinical reference</small>
        </Modal>
      )}
    </figure>
  );
}

const covers = {
  diloti: ['cards', 'sage'],
  skinoculars: ['hair', 'apricot'],
  'dermpath-kodachromes': ['scope', 'blue'],
  'dermatopathology-navigator': ['book', 'oat'],
  mindmaps: ['nerve', 'sage'],
  'rheum-derm-immune-atlas': ['immune', 'blue'],
  'rheum-derm-clinical-trials': ['scale', 'apricot'],
  'rheum-derm-medication-dashboard': ['bottle', 'oat'],
};

function Featured({ apps: projects }) {
  const [start, set] = useState(0);
  const swipe = useRef(null);
  const move = (by) => set((i) => (i + by + projects.length) % projects.length);
  const visible = [...projects.slice(start), ...projects.slice(0, start)].slice(0, 3);

  return (
    <section className="wrap shelf ruled" aria-labelledby="featured-software-heading">
      <div className="section-heading">
        <h2 id="featured-software-heading">Featured software</h2>
        <div className="shelf-actions">
          <span className="shelf-status" role="status" aria-live="polite">
            {ordinal(start + 1)} / {ordinal(projects.length)}
          </span>
          <TextLink to="/apps">View all apps</TextLink>
          <div className="pairs">
            <Round name="back" label="Previous project" onClick={() => move(-1)} />
            <Round name="arrow" label="Next project" onClick={() => move(1)} />
          </div>
        </div>
      </div>
      <div
        className="covers"
        onTouchStart={(e) => (swipe.current = e.touches[0])}
        onTouchEnd={(e) => {
          const t = swipe.current;
          if (!t) return;
          const dx = e.changedTouches[0].clientX - t.clientX;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - t.clientY))
            move(dx < 0 ? 1 : -1);
          swipe.current = null;
        }}
      >
        {visible.map((app) => {
          const [img, tint] = covers[app.slug] || ['book', 'oat'];
          const external = !app.href.startsWith('/');
          return (
            <AppLink href={app.href} className="cover" key={app.slug}>
              <div className={'print ' + tint}>
                <img src={art[img]} alt="" />
                <span className="corner" aria-hidden="true">
                  <Icon name={external ? 'external' : 'arrow'} size={18} />
                </span>
              </div>
              <div className="cover-meta">
                <span className="label">{app.category}</span>
                <span>{app.access}</span>
              </div>
              <h3>{nbHyphen(app.name)}</h3>
              <p>{app.description.split('. ')[0].replace(/\.?$/, '.')}</p>
            </AppLink>
          );
        })}
      </div>
      <div className="shelf-dots" role="group" aria-label="Jump to featured software">
        {projects.map((app, i) => (
          <button
            type="button"
            key={app.slug}
            aria-label={`Show ${app.name} (${i + 1} of ${projects.length})`}
            aria-current={i === start ? 'true' : undefined}
            title={app.name}
            onClick={() => set(i)}
          />
        ))}
      </div>
      <div className="shelf-mobile">
        <TextLink to="/apps">View all apps</TextLink>
        <span className="label">
          {ordinal(start + 1)} / {ordinal(projects.length)}
        </span>
      </div>
    </section>
  );
}

const selectedPublications = publications
  .filter((p) => p.featured)
  .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));

export default function Home({ apps }) {
  return (
    <>
      <section className="wrap hero">
        <div className="intro">
          <div className="eyebrow">
            <span />
            Dermatology <b>·</b> Clinical AI <b>·</b> Writing
          </div>
          <h1>
            Ramie Fathy, <em>MD</em>
          </h1>
          <p>{profile.summary}</p>
          <div className="actions">
            {profile.callToActions.map(({ label, href }, i) => (
              <a key={href} href={pageUrl(href)} className={i ? 'btn outline' : 'btn'}>
                {label}
                <Icon />
              </a>
            ))}
          </div>
        </div>
        <Atlas />
      </section>
      <Featured apps={apps} />
      <section className="wrap block ruled selected">
        <div className="section-heading">
          <h2>Selected publications</h2>
          <TextLink to="/research">All research</TextLink>
        </div>
        {selectedPublications.map((p) => (
          <Out className="entry" key={p.url} href={p.url}>
            <span className="label">{p.year}</span>
            <div>
              <h3>{nbHyphen(p.title)}</h3>
              <p>{p.venue}</p>
            </div>
            <Icon name="external" />
          </Out>
        ))}
      </section>
      <section className="snapshot">
        <div className="wrap">
          <div className="snapshot-head">
            <img src={portrait} width="92" height="115" alt="Ramie Fathy" loading="lazy" />
            <div>
              <h2>About Ramie</h2>
              <TextLink to="/about">Full biography</TextLink>
            </div>
          </div>
          <dl>
            {profile.facts.map((f) => (
              <div key={f.key}>
                <dt className="label">{f.key}</dt>
                <dd>
                  <strong>{f.lead}</strong>
                  {f.rest}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
