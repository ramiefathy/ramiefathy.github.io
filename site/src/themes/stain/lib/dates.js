/** Dates in blog.json are plain days. Read them as UTC so none slips a day. */
const fmt = (options) => {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options });
  return (iso) => f.format(new Date(`${iso}T00:00:00Z`));
};
export const longDate = fmt({ year: 'numeric', month: 'long', day: 'numeric' });
export const dayMonth = fmt({ month: 'short', day: 'numeric' });
