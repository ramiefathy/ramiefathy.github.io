import { useEffect, useRef } from 'react';
import { mountTissue, lensOrigin } from '../lib/tissueView.js';
import { otherStain, setStain } from '../lib/stain.js';
import { link } from '../lib/routes.js';

/**
 * The name sits on clear glass, directly above the skin. The lens shows the
 * same section in the other stain; the button opens that stain over the site.
 */
const FieldHero = ({ profile }) => {
  const tissue = useRef(null);
  useEffect(() => mountTissue(tissue.current), []);

  const [first, ...rest] = profile.name.split(' ');
  const [primary, secondary] = profile.callToActions;

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__copy wrap">
        <h1 id="hero-title"><span>{first}</span> <span>{rest.join(' ')}</span></h1>
        <p className="lead hero__sum">{profile.summary}</p>
        <div className="hero__go">
          <a className="btn btn--main" href={link(primary.href)}>{primary.label}</a>
          <a className="btn" href={link(secondary.href)}>{secondary.label}</a>
        </div>
      </div>
      <div className="tissue" ref={tissue} aria-hidden="true" data-lens="roam" data-site="trunk" data-seed="7" data-surface="104">
        <canvas className="tissue__he" />
        <canvas className="tissue__if" />
        <span className="lens" />
      </div>
      <div className="wrap hero__legend">
        <p>
          Schematic skin section drawn in code (not a patient specimen); lens contrasts
          {' '}<span className="when-he">brightfield H&amp;E and schematic dark-field fluorescence</span>
          <span className="when-if">schematic dark-field fluorescence and brightfield H&amp;E</span>.
        </p>
        <button type="button" className="textbtn" onClick={() => setStain(otherStain(), lensOrigin(tissue.current))}>
          Stain the whole site this way
        </button>
      </div>
    </section>
  );
};

export default FieldHero;
