// Expose a settled result to React even if the request finishes before the
// JSX is compiled. An unavailable reference must never look like a small one.
window.dermReference = import('../dermatopathology-differentials-data.js')
    .then(({ dermDifferentialData }) => dermDifferentialData)
    .catch(() => []);
