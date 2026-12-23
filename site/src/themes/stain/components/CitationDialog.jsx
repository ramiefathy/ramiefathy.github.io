import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { FORMATS, citeKey } from '../lib/citations.js';
import { copyText, downloadText } from '../lib/clipboard.js';
import { lockScroll, unlockScroll } from '../../../lib/scrollLock.js';

/** Export one record or many as BibTeX, RIS or EndNote. */
const CitationDialog = ({ entries, onClose }) => {
  const dialog = useRef(null);
  const [format, setFormat] = useState(FORMATS[0]);
  const [said, setSaid] = useState('');
  const open = Boolean(entries?.length);

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const el = dialog.current;
    el.showModal();
    lockScroll();
    setSaid('');
    return () => { unlockScroll(); if (el.open) el.close(); opener?.focus?.({ preventScroll: true }); };
  }, [open]);
  useEffect(() => { setSaid(''); }, [format]);

  if (!open) return <dialog ref={dialog} className="citebox" aria-label="Cite" />;
  const text = entries.map(format.make).join('\n\n');
  const name = `${entries.length === 1 ? citeKey(entries[0]) : 'fathy-publications'}.${format.ext}`;

  return (
    <dialog ref={dialog} className="citebox" aria-labelledby="cite-title" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
      <div className="citebox__in">
        <header>
          <div>
            <h2 id="cite-title">{entries.length === 1 ? 'Cite this paper' : `Cite ${entries.length} papers`}</h2>
            {entries.length === 1 && <p className="quiet small">{entries[0].title}</p>}
          </div>
          <button type="button" className="iconbtn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </header>
        <div className="switch" role="group" aria-label="Format" style={{ justifySelf: 'start' }}>
          {FORMATS.map((f) => <button key={f.id} type="button" aria-pressed={f.id === format.id} onClick={() => setFormat(f)}>{f.label}</button>)}
        </div>
        <pre tabIndex={0} aria-label={`${format.label} record`}>{text}</pre>
        <footer>
          <button type="button" className="btn btn--main" onClick={async () => setSaid((await copyText(text)) ? `${format.label} copied` : 'Copy was blocked. Select the text above instead.')}><Icon name={said.endsWith('copied') ? 'check' : 'copy'} />Copy {format.label}</button>
          <button type="button" className="btn" onClick={() => { downloadText(name, `${text}\n`); setSaid(`Saved as ${name}`); }}><Icon name="download" />Download .{format.ext}</button>
          <output>{said}</output>
        </footer>
      </div>
    </dialog>
  );
};

export default CitationDialog;
