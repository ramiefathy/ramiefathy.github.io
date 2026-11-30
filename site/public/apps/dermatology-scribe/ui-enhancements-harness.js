console.log('UI Enhancements Test Page Loaded');

if (window.LegacyGuidance?.maybeShow) {
  window.LegacyGuidance.maybeShow('dermatology-scribe-ui-demo', [
    'Try keyboard shortcuts listed on this page to validate command actions.',
    'Use the sample panel controls to verify focus, contrast, and interaction states.',
    'Use shell Theme and Reset for quick accessibility and state testing.'
  ]);
}

const transcriptionContainer = document.getElementById('transcriptionOutput');
if (window.LegacyStatus && transcriptionContainer) {
  window.LegacyStatus.showEmpty(
    transcriptionContainer,
    'No sample transcription yet. Use the Upload Sample Audio action to run a preflight-ready demo path.'
  );
}

const demoNotice = document.createElement('section');
demoNotice.className = 'legacy-status-panel';
demoNotice.style.maxWidth = '780px';
demoNotice.style.margin = '0 auto 1.5rem';
demoNotice.innerHTML = `
  <h3>Demo context</h3>
  <p>This is an internal UI test harness. Use <strong>Ctrl/Cmd + K</strong> to validate command palette behavior.</p>
`;
const main = document.querySelector('main');
if (main) {
  main.prepend(demoNotice);
}
