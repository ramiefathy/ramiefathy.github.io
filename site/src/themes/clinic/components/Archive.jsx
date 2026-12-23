import React from 'react';
import legacy from '../../../data/legacy.json';
import { Kicker, art, AppLink, Icon, TextLink, pageUrl } from './Shared.jsx';

export function Legacy() {
  return (
    <div className="wrap library">
      <div className="archive-head">
        <div>
          <Kicker>Earlier work</Kicker>
          <h1>Legacy archive</h1>
          <p>
            Original reports, prototypes and documentation. For current projects, see the{' '}
            <a href={pageUrl('/apps')}>app catalog</a>.
          </p>
        </div>
        <img src={art.book} alt="" />
      </div>
      {legacy.sections.map((s) => (
        <section className="archived ruled" key={s.title}>
          <h2>{s.title}</h2>
          <div>
            {s.items.map((item) => {
              const external = !item.href.startsWith('/');
              return (
                <AppLink key={item.href} className="entry" href={item.href}>
                  <span className="label">{item.year}</span>
                  <div>
                    <h3>{item.name}</h3>
                    {item.note && <p>{item.note}</p>}
                  </div>
                  <Icon name={external ? 'external' : 'arrow'} />
                </AppLink>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export function Missing() {
  return (
    <section className="wrap missing">
      <div>
        <Kicker>Error 404</Kicker>
        <h1>Page not found</h1>
        <p>
          This address may have changed. Search for a project or publication, or return to the home
          page.
        </p>
        <div className="actions">
          <a className="btn" href={pageUrl('/')}>
            <Icon name="back" />
            Go home
          </a>
          <button
            type="button"
            className="btn outline"
            onClick={() => window.dispatchEvent(new Event('atlas-search'))}
          >
            <Icon name="search" />
            Search site
          </button>
        </div>
        <div className="actions">
          <TextLink to="/apps">Apps</TextLink>
          <TextLink to="/research">Research</TextLink>
          <TextLink to="/legacy">Legacy archive</TextLink>
        </div>
      </div>
      <img src={art.lens} alt="" />
    </section>
  );
}
