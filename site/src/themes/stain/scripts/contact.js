import { copyText } from '../lib/clipboard.js';

/** Copy-to-clipboard and the mailto composer. No network requests. */
export function initContact(root) {
  const box = root.querySelector('[data-contact]');
  if (!box) return;
  const email = box.dataset.email;

  const copy = box.querySelector('[data-copy]');
  const label = box.querySelector('[data-copy-label]');
  const status = box.querySelector('[data-copy-status]');
  let timer = 0;
  copy.addEventListener('click', async () => {
    const ok = await copyText(email);
    label.textContent = ok ? 'Copied' : 'Copy blocked';
    status.textContent = ok ? 'Email address copied to clipboard.' : `Copy failed. The address is ${email}.`;
    copy.toggleAttribute('data-done', ok);
    clearTimeout(timer);
    timer = setTimeout(() => { label.textContent = 'Copy address'; status.textContent = ''; copy.removeAttribute('data-done'); }, 2600);
  });

  const form = box.querySelector('[data-compose]');
  const say = box.querySelector('[data-compose-status]');
  const error = box.querySelector('[data-error]');
  const fallback = box.querySelector('[data-copy-draft]');
  const { subject, message, email: emailField } = form.elements;
  /* Enable custom inline validation once JS attaches (HTML retains native validation for no-JS). */
  form.noValidate = true;

  /* Topics write the subject line, unless the visitor has written their own. */
  const topics = [...form.querySelectorAll('[data-topic]')];
  let written = '';
  topics.forEach((t) => t.addEventListener('click', () => {
    t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
    const chosen = topics.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.dataset.topic).join(', ');
    if (!subject.value || subject.value === written) { subject.value = chosen; written = chosen; }
  }));

  message.addEventListener('input', () => { error.hidden = true; message.removeAttribute('aria-invalid'); });

  const draft = () => {
    const data = new FormData(form);
    const get = (k) => String(data.get(k) || '').trim();
    const sender = [get('name') && `Name: ${get('name')}`, get('email') && `Email: ${get('email')}`].filter(Boolean);
    const body = [...sender, ...(sender.length ? [''] : []), get('message')].join('\n');
    return { subject: get('subject') || 'Website inquiry', message: get('message'), body };
  };

  /* Bind directly to form submit so both button clicks and Enter-key submits work without URL leakage. */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (emailField && emailField.value.trim() && !emailField.checkValidity()) {
      emailField.reportValidity();
      emailField.focus();
      return;
    }
    const d = draft();
    if (!d.message) {
      error.hidden = false;
      message.setAttribute('aria-invalid', 'true');
      message.focus();
      return;
    }
    error.hidden = true;
    message.removeAttribute('aria-invalid');
    const a = document.createElement('a');
    a.href = `mailto:${email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
    a.click();
    say.textContent = 'Opening your mail app.';
    fallback.hidden = false;
  });

  /* For anyone whose browser has no mail app attached. */
  fallback.addEventListener('click', async () => {
    const d = draft();
    const ok = await copyText(`To: ${email}\nSubject: ${d.subject}\n\n${d.body}`);
    say.textContent = ok ? 'Message copied. Paste it into any mail service.' : `Copy failed. Write to ${email}.`;
  });
}
