import React from 'react';
import profile from '../../../data/profile.json';
import skills from '../../../data/skills.json';
import { art, portrait, Kicker, Icon, TextLink, AppLink, Out, pageUrl } from './Shared.jsx';

const companions = [
  [
    '/music/',
    'Spotify all-time top 100',
    'A close reading of my Spotify all-time top 100 — Pareto distributions, era cartography, a genre map, and a weighted carousel of every album cover.',
  ],
  [
    '/music/listening-history/',
    'Revealed Preference',
    'What gets played, when, and the gap between the library I curate and the music I actually reach for.',
  ],
  [
    '/games/',
    'A ludic self-portrait',
    'My all-time favorite games — genre concentration, a two-axis era map of when each game was made versus when I played it, and the same honest look at what I keep returning to.',
  ],
];

function Register({ title, rows }) {
  return (
    <section className="register ruled">
      <h2>{title}</h2>
      <ol>
        {rows.map((m) => (
          <li key={`${m.y}-${m.what}`}>
            <span className="label">{m.y}</span>
            <div>
              <h3>{m.what}</h3>
              <strong>{m.role}</strong>
              {m.detail && <p>{m.detail}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function About() {
  const { intro, paragraphs = [], clinicalTraining = [], leadership = [], honors = [], languages = [] } =
    profile.about;

  return (
    <>
      <div className="wrap">
        <section className="bio">
          <div className="bio-copy">
            <div className="bio-title">
              <Kicker>About</Kicker>
              <h1>
                Ramie Fathy, <em>MD</em>
              </h1>
            </div>
            <p className="lede">{intro}</p>
            {paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
            <div className="actions">
              <a href={pageUrl('/contact')} className="btn">
                Get in touch <Icon />
              </a>
              <TextLink to="/research">Read the research</TextLink>
            </div>
          </div>
          <figure>
            <img src={portrait} alt="Portrait of Ramie Fathy" width="1000" height="1250" />
            <figcaption className="pin">
              <Icon name="pin" size={15} />
              {profile.location}
            </figcaption>
          </figure>
        </section>
        <Register title="Clinical training" rows={clinicalTraining} />
        <Register title="Leadership & service" rows={leadership} />
        {(honors.length > 0 || languages.length > 0) && (
          <section className="register ruled">
            <h2>Honors &amp; board certification</h2>
            <div>
              <ul className="honors-list">
                {honors.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {languages.length > 0 && (
                <p className="lang-line">
                  <strong>Languages:</strong> {languages.join(' · ')}
                </p>
              )}
            </div>
          </section>
        )}
        <section className="domains block ruled">
          <h2>
            Three <em>overlapping</em> domains
          </h2>
          <p className="domains-lede">
            The interesting projects sit in the intersections:{' '}
            <AppLink href="/apps/dermatology-scribe/index.html">RAMIE</AppLink> in clinical and
            technical work, the{' '}
            <Out href="https://doi.org/10.1016/j.jaad.2025.08.032">JAAD vision-model study</Out> in
            scholarly and clinical work, and the{' '}
            <AppLink href="/research/dermoscopy-llm-dashboard/">dermoscopy dashboard</AppLink> in
            technical and scholarly work.
          </p>
          <div className="columns">
            {Object.entries(skills).map(([key, domain], i) => (
              <div key={key}>
                <div className="domain-art">
                  <img loading="lazy" src={art[['scope', 'nerve', 'book'][i]]} alt="" />
                  <h3>{key === 'research' ? 'Scholarly' : domain.title}</h3>
                </div>
                <dl>
                  {domain.skills.map((s) => (
                    <div key={s.name}>
                      <dt>{s.name}</dt>
                      <dd>{s.description}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="postscript block">
        <div className="wrap">
          <Kicker>Postscript</Kicker>
          <h2>Self-portraits in data</h2>
          <div className="columns">
            {companions.map(([url, title, desc]) => (
              <AppLink href={url} key={url}>
                <h3>
                  {title} <Icon name="arrow" size={18} />
                </h3>
                <p>{desc}</p>
              </AppLink>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
