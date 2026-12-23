import { isSelf, parseAuthors } from '../lib/citations.js';

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];

/** Where Ramie sits in the author list, one nucleus per listed author. */
const AuthorStrip = ({ authors }) => {
  const { names, truncated } = parseAuthors(authors);
  const at = names.findIndex(isSelf);
  const label = `${ORDINAL[at] || `Number ${at + 1}`} of ${names.length}${truncated ? ' or more' : ''} authors`;
  return (
    <span className="authors" role="img" aria-label={label[0].toUpperCase() + label.slice(1)} title={label[0].toUpperCase() + label.slice(1)}>
      {names.map((name, i) => <i key={name} className={i === at ? 'me' : undefined} />)}
      {truncated ? <i className="etal" /> : null}
    </span>
  );
};

/** Author line with Ramie in bold, and any selected co-author marked. */
export const Byline = ({ authors, mark }) => {
  const parts = authors.split(', ');
  return (
    <p className="byline">
      {parts.map((name, i) => (
        <span key={name}>
          {isSelf(name) ? <b>{name}</b> : name === mark ? <b className="on">{name}</b> : name}
          {i < parts.length - 1 ? ', ' : ''}
        </span>
      ))}
    </p>
  );
};

export default AuthorStrip;
