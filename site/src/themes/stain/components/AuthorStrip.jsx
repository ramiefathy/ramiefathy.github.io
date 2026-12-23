import { isSelf, OMISSION_RE, parseAuthors } from '../lib/citations.js';

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];

/** Where Ramie sits in the author list, one nucleus per listed author. */
const AuthorStrip = ({ authors }) => {
  const { names, parts, truncated, elidedBeforeSelf } = parseAuthors(authors);
  const at = names.findIndex(isSelf);
  const label = at === -1
    ? `${names.length}${truncated ? ' or more' : ''} authors`
    : elidedBeforeSelf
      ? `Contributing author among ${names.length} or more authors (abbreviated list)`
      : `${ORDINAL[at] || `Number ${at + 1}`} of ${names.length}${truncated ? ' or more' : ''} authors`;
  return (
    <span className="authors" role="img" aria-label={label[0].toUpperCase() + label.slice(1)} title={label[0].toUpperCase() + label.slice(1)}>
      {parts.map((part, i) => (
        OMISSION_RE.test(part)
          ? <i key={`omission-${i}`} className="etal" />
          : <i key={`${part}-${i}`} className={isSelf(part) ? 'me' : undefined} />
      ))}
    </span>
  );
};

/** Author line with Ramie in bold, and any selected co-author marked. */
export const Byline = ({ authors, mark }) => {
  const parts = authors.split(', ');
  return (
    <p className="byline">
      {parts.map((name, i) => (
        <span key={`${name}-${i}`}>
          {isSelf(name) ? <b>{name}</b> : name === mark ? <b className="on">{name}</b> : name}
          {i < parts.length - 1 ? ', ' : ''}
        </span>
      ))}
    </p>
  );
};

export default AuthorStrip;
