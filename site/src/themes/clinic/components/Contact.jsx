import React, { useRef, useState } from 'react';
import profile from '../../../data/profile.json';
import { Icon, Out, Kicker, CopyButton } from './Shared.jsx';

const { contact } = profile;
const email = contact.email.replace(/^mailto:/, '');
const TOPICS = ['Clinical AI', 'Dermatology Education', 'Research', 'Speaking'];

export function mailtoFor(form) {
  const text = (key) => String(form.get(key) || '').trim();
  const from = [text('name'), text('email')].filter(Boolean).join(' · ');
  const body = [text('message'), from].filter(Boolean).join('\r\n\r\n');
  return (
    contact.email +
    '?subject=' +
    encodeURIComponent(text('subject') || 'Website inquiry') +
    '&body=' +
    encodeURIComponent(body)
  );
}

export default function Contact() {
  const [subject, setSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const manualSubject = useRef(false);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const messageRef = useRef(null);

  function pickTopic(topic) {
    setDraft(null);
    if (selectedTopic === topic) {
      setSelectedTopic('');
      if (!manualSubject.current) setSubject('');
    } else {
      setSelectedTopic(topic);
      if (!manualSubject.current) {
        setSubject(`${topic} inquiry`);
      }
    }
  }

  function compose(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const msg = String(formData.get('message') || '').trim();
    if (!msg) {
      setError('Please enter a message before composing your email.');
      setDraft(null);
      messageRef.current?.focus();
      return;
    }
    setError('');
    const link = mailtoFor(formData);
    const subj = String(formData.get('subject') || '').trim() || 'Website inquiry';
    const from = [String(formData.get('name') || '').trim(), String(formData.get('email') || '').trim()]
      .filter(Boolean)
      .join(' · ');
    const plainText = [`To: ${email}`, `Subject: ${subj}`, '', msg, from].filter((x, i) => i < 4 || x).join('\n');
    setDraft({ link, plainText });
    window.location.assign(link);
  }

  return (
    <div className="wrap block">
      <div className="contact">
        <section>
          <Kicker>Contact</Kicker>
          <h1>
            Get in <em>touch</em>
          </h1>
          <p>
            For collaborations, speaking invitations, and research projects across dermatology and
            clinical AI.
          </p>
          <div className="tags" role="group" aria-label="Select a topic to prefill subject">
            {TOPICS.map((topic) => (
              <button
                type="button"
                key={topic}
                aria-pressed={selectedTopic === topic}
                onClick={() => pickTopic(topic)}
              >
                {topic}
              </button>
            ))}
          </div>
          <div className="direct">
            <div>
              <a href={contact.email}>{email}</a>
              <CopyButton text={email} label="Copy email" success="Email copied" />
            </div>
            {[
              ['LinkedIn', 'linkedin'],
              ['Google Scholar', 'scholar'],
              ['ResearchGate', 'researchgate'],
            ].map(([label, key]) => (
              <Out href={contact[key]} key={key}>
                {label}
                <Icon name="external" />
              </Out>
            ))}
          </div>
        </section>
        <form
          onSubmit={compose}
          onChange={() => {
            if (draft) setDraft(null);
            if (error) setError('');
          }}
          action={contact.email}
          method="post"
          encType="text/plain"
        >
          <h2>Send a note</h2>
          <p>Opens a draft in your email app. Nothing is sent from this site.</p>
          <div className="from">
            <label>
              Name
              <input name="name" autoComplete="name" type="text" maxLength={100} />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" maxLength={254} />
            </label>
          </div>
          <label>
            Subject
            <input
              name="subject"
              maxLength={160}
              value={subject}
              onChange={(e) => {
                manualSubject.current = Boolean(e.target.value.trim());
                setSubject(e.target.value);
                if (selectedTopic && e.target.value !== `${selectedTopic} inquiry`) {
                  setSelectedTopic('');
                }
              }}
            />
          </label>
          <label>
            Message <span>(required)</span>
            <textarea
              ref={messageRef}
              name="message"
              required
              rows={5}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? 'contact-msg-error' : undefined}
            />
          </label>
          {error && (
            <p id="contact-msg-error" className="field-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn">
            Compose email <Icon name="mail" />
          </button>
          <div role="status">
            {draft && (
              <div className="draft-status">
                <p>
                  Draft prepared. If your email app didn’t open,{' '}
                  <a href={draft.link}>open the draft</a> or email {email}.
                </p>
                <CopyButton text={draft.plainText} label="Copy full draft" success="Draft copied" />
              </div>
            )}
          </div>
        </form>
      </div>
      <aside className="advice">
        <Icon name="info" />
        <p>
          This site is not for medical advice. For patient questions, please contact your clinician
          or local emergency services.
        </p>
      </aside>
    </div>
  );
}
