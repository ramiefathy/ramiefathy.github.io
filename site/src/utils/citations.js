/**
 * Citation records parsed from the strings in publications.js.
 * Author strings are "Surname AB, Surname C, et al."; venue strings are
 * "Journal. 2022;87(3):678-680."
 */
export const SELF = 'Fathy RA';

export const isSelf = (name) => /^Fathy RA?$/.test(name);
export const surname = (name) => name.replace(/\s+[A-Z]+$/, '');

export const OMISSION_RE = /^(?:et al\.?|…|\.\.\.)$/i;

/** @returns {{ names: string[], parts: string[], truncated: boolean, elidedBeforeSelf: boolean }} */
export function parseAuthors(authors = '') {
  const parts = authors.split(/,\s*/).map((s) => s.trim()).filter(Boolean);
  const truncated = parts.some((s) => OMISSION_RE.test(s));
  const names = parts.filter((s) => !OMISSION_RE.test(s));
  const selfPartIdx = parts.findIndex(isSelf);
  const elidedBeforeSelf = selfPartIdx > 0 && parts.slice(0, selfPartIdx).some((s) => OMISSION_RE.test(s));
  return { names, parts, truncated, elidedBeforeSelf };
}

export function parseVenue(entry) {
  const v = entry.venue || '';
  const earlierPreprint = /earlier preprint/i.test(v);
  const arxiv = v.match(/arXiv:\s*(\d{4}\.\d{4,5}(?:v\d+)?)/i)?.[1] || '';
  // A prior version belongs in the note, not the current record's identifiers.
  const url = earlierPreprint && /^https?:\/\/(?:www\.)?arxiv\.org\//i.test(entry.url) ? '' : entry.url;
  const journal = v.split(/\.\s/)[0].replace(/\.$/, '');
  const m = v.match(/;\s*(\d+)?(?:\(([^)]+)\))?:([\w-]+)/);
  const [first, last] = (m?.[3] || '').split('-');
  return {
    journal,
    preprint: entry.type === 'Preprint' || /\bpreprint\b/i.test(v),
    earlierPreprint,
    earlierArxiv: earlierPreprint ? arxiv : '',
    arxiv: earlierPreprint ? '' : arxiv,
    url,
    doi: entry.url?.match(/^https?:\/\/(?:dx\.)?doi\.org\/(.+)$/i)?.[1] || '',
    underReview: /under review/i.test(v),
    volume: m?.[1] || '',
    issue: m?.[2] || '',
    pages: m?.[3] || '',
    first: first || '',
    last: last || '',
    inPress: /in press/i.test(v)
  };
}

export const venueName = (entry) => parseVenue(entry).journal;

/** "Tadros AR" -> "Tadros, A. R." */
function inverted(name) {
  const m = name.match(/^(.*)\s+([A-Z]+)$/);
  if (!m) return name;
  return `${m[1]}, ${m[2].split('').map((c) => `${c}.`).join(' ')}`;
}

const STOP = new Set(['a', 'an', 'the', 'of', 'in', 'on', 'and', 'to', 'for', 'from']);
export function citeKey(entry) {
  const first = parseAuthors(entry.authors).names[0]?.replace(/\s+[A-Z]+$/, '') || 'anon';
  const word = entry.title.split(/[^A-Za-z0-9]+/).find((w) => w && !STOP.has(w.toLowerCase())) || '';
  return `${first}${entry.year}${word}`.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
}

function recordNote(v, truncated, elidedBeforeSelf = false) {
  const preprintNote = v.preprint
    ? (v.earlierPreprint
      ? `Manuscript under review${v.earlierArxiv ? ` (earlier preprint: arXiv:${v.earlierArxiv})` : ''}.`
      : `Preprint${v.underReview ? ' (under review)' : ''}${v.arxiv ? `, arXiv:${v.arxiv}` : ''}.`)
    : '';
  const authorNote = truncated
    ? (elidedBeforeSelf
      ? 'Author list abbreviated ("et al." / "…") in source record; intervening consortium authors omitted.'
      : 'Author list abbreviated ("et al.") in source record.')
    : '';
  return [
    preprintNote,
    v.inPress ? 'In press.' : '',
    authorNote
  ].filter(Boolean).join(' ');
}

export function toBibTeX(entry) {
  const { names, truncated, elidedBeforeSelf } = parseAuthors(entry.authors);
  const v = parseVenue(entry);
  const note = recordNote(v, truncated, elidedBeforeSelf);
  const rows = [
    ['title', `{${entry.title}}`],
    ['author', [...names.map(inverted), ...(truncated ? ['others'] : [])].join(' and ')],
    ['journal', v.preprint ? '' : v.journal],
    ['archivePrefix', v.arxiv ? 'arXiv' : ''],
    ['eprint', v.arxiv],
    ['doi', v.doi],
    ['year', String(entry.year)],
    ['volume', v.volume],
    ['number', v.issue],
    ['pages', v.pages.replace('-', '--')],
    ['note', note],
    ['url', v.url]
  ].filter(([, value]) => value);
  return `@${v.preprint ? 'misc' : 'article'}{${citeKey(entry)},\n${rows.map(([k, value]) => `  ${k.padEnd(7)} = {${String(value).replace(/([&%#_])/g, '\\$1')}}`).join(',\n')}\n}`;
}

export function toRIS(entry) {
  const { names, truncated, elidedBeforeSelf } = parseAuthors(entry.authors);
  const v = parseVenue(entry);
  const note = recordNote(v, truncated, elidedBeforeSelf);
  return [
    ['TY', v.preprint ? 'UNPB' : 'JOUR'],
    ['TI', entry.title],
    ...names.map((n) => ['AU', inverted(n)]),
    ['JO', v.preprint ? '' : v.journal],
    ['DB', v.arxiv ? 'arXiv' : ''],
    ['AN', v.arxiv],
    ['DO', v.doi],
    ['PY', entry.year],
    ['VL', v.volume],
    ['IS', v.issue],
    ['SP', v.first],
    ['EP', v.last],
    ['N1', note],
    ['UR', v.url],
    ['ER', null]
  ].filter(([, value]) => value !== '' && value !== undefined).map(([k, value]) => `${k}  - ${value ?? ''}`).join('\n');
}

export function toEndNote(entry) {
  const { names, truncated, elidedBeforeSelf } = parseAuthors(entry.authors);
  const v = parseVenue(entry);
  const note = recordNote(v, truncated, elidedBeforeSelf);
  return [
    ['%0', v.preprint ? 'Unpublished Work' : 'Journal Article'],
    ['%T', entry.title],
    ...names.map((n) => ['%A', inverted(n)]),
    ['%J', v.preprint ? '' : v.journal],
    ['%M', v.arxiv],
    ['%R', v.doi],
    ['%D', entry.year],
    ['%V', v.volume],
    ['%N', v.issue],
    ['%P', v.pages],
    ['%Z', note],
    ['%U', v.url]
  ].filter(([, value]) => value).map(([k, value]) => `${k} ${value}`).join('\n');
}

export const FORMATS = [
  { id: 'bibtex', label: 'BibTeX', ext: 'bib', make: toBibTeX },
  { id: 'ris', label: 'RIS', ext: 'ris', make: toRIS },
  { id: 'endnote', label: 'EndNote', ext: 'enw', make: toEndNote }
];

export const authors = (entry) => parseAuthors(entry.authors).names;
export const collaborators = (entry) => authors(entry).filter((name) => !isSelf(name));
export const formats = Object.fromEntries(FORMATS.map(({ label, ext }) => [label, ext]));
export function serialize(records, format) {
  const writer = FORMATS.find((item) => item.label === format || item.id === format);
  if (!writer) throw new RangeError('Unsupported citation format');
  return records.map(writer.make).join('\n\n') + '\n';
}
