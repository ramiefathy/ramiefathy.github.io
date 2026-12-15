// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { transform } from '@babel/standalone';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { dermDifferentialData } from '../../public/apps/dermatopathology-differentials-data.js';
import { SpacedRepetitionSystem } from '../../public/apps/spacedRepetition.js';

const read = file => readFileSync('public/apps/' + file, 'utf8');

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  document.onkeydown = null;
  window.history.replaceState(null, '', '/');
  window.localStorage.clear();
  delete window.dermReference;
});

// Exercise the scripts shipped to the static pages without downloading vendor
// code or starting a browser. Substitute only the loader's module request.
const loader = read('dermatopathology-modern/data-loader.js')
  .replace("import('../dermatopathology-differentials-data.js')", 'load()');
const requestReference = new Function('window', 'load', loader);
const jsx = read('dermatopathology-modern/index-fixed.html')
  .split('<script type="text/babel">')[1].split('ReactDOM.createRoot')[0];
const Boot = new Function('React', transform(jsx, { presets: ['react'] }).code + '\nreturn Boot;')(React);

describe('Dermatopathology Navigator', () => {
  it('reports an unavailable reference and offers retry even when the import fails before mount', async () => {
    requestReference(window, () => Promise.reject(new Error('Reference missing')));
    await window.dermReference;
    render(<Boot />);
    expect((await screen.findByRole('alert')).textContent).toContain('could not be loaded');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
    expect(document.querySelector('[data-view]')).toBeNull();
  });

  it('loads the complete reference and shows details only for the revealed card', async () => {
    window.history.replaceState(null, '', '#f=Regular%20acanthosis%20(Ko)&dx=Psoriasis');
    requestReference(window, () => Promise.resolve({ dermDifferentialData }));
    render(<Boot />);
    await screen.findByText('684');
    expect(screen.getByText('89', { selector: 'dd' })).toBeTruthy();
    fireEvent.click(document.querySelector('[data-view="flashcards"]'));
    expect(document.querySelector('.dpn-card h3').textContent).toBe('Psoriasis');
    expect(screen.queryByTestId('dx-detail')).toBeNull();
    fireEvent.click(screen.getByText('Reveal answer'));
    expect(screen.getByTestId('dx-detail').textContent).toContain('Psoriasis');
    fireEvent.click(screen.getByLabelText('Previous card'));
    expect(document.querySelector('.dpn-card h3').textContent).toBe('Clear cell acanthoma');
    expect(screen.queryByTestId('dx-detail')).toBeNull();
    fireEvent.click(screen.getByText('Reveal answer'));
    expect(screen.getByTestId('dx-detail').textContent).toContain('Clear cell acanthoma');
    expect(window.location.hash).toContain('dx=Clear%20cell%20acanthoma');
  });
});

function mountOriginal(finding, data = dermDifferentialData) {
  const html = read('dermatopathology-differentials.html');
  const functions = [
    'processData', 'formatSources', 'renderListView', 'renderTableView', 'renderFlashcardsView',
    'setupFlashcardEventListeners', 'handleExportPDF',
    'handleFlashcardKeyPress', 'flipFlashcard', 'navigateFlashcard', 'handleSRSReview', 'shuffleFlashcards',
  ].map(name => html.match(new RegExp('        (?:async )?function ' + name + '\\([^]*?\\n        }'))[0]);
  const state = {
    selectedFinding: finding, activeTab: 'flashcards', dataMap: new Map(), favorites: {}, notes: {},
    flashcard: { reviewMode: 'srs', deck: [], currentIndex: 0, srsSystem: new SpacedRepetitionSystem() },
  };
  const resultsContent = document.createElement('div');
  document.body.appendChild(resultsContent);
  const script = functions.join('\n') + `
    function render() { renderFlashcardsView(state.dataMap.get(state.selectedFinding).diagnoses); }
    processData();
    render();
    return { renderListView, renderTableView, handleExportPDF };`;
  // Capture the table handed to jsPDF without downloading files.
  const pdfSources = [];
  class Pdf { setFontSize() {} text() {} save() {} }
  const loadPdfLib = async () => [
    { jsPDF: Pdf }, { default: (_doc, opts) => pdfSources.push(...opts.body.map(row => row[2])) },
  ];
  const mount = new Function('dermDifferentialData', 'state', 'dom', 'trackEvent', 'loadPdfLib', script);
  const views = mount(data, state, { resultsContent }, () => {}, loadPdfLib);
  return { state, ...views, pdfSources };
}

describe('Original Dermatopathology Differentials', () => {
  it('includes the correct inherited sources in lists, tables, flashcards and PDF input', async () => {
    const app = mountOriginal('Regular acanthosis (Ko)');
    expect(document.querySelector('.flashcard-back').textContent).toContain('Finding reference — Ko Ch 1');
    const expected = dermDifferentialData.flatMap(row =>
      row.diagnoses.map(() => 'Finding reference — ' + row.sources.join(', ')));
    expect(expected).toHaveLength(684);
    const entries = [...app.state.dataMap.values()].flatMap(row => row.diagnoses);
    app.renderListView(entries);
    const sources = selector => [...document.querySelectorAll(selector)].map(el => el.textContent);
    expect(sources('.diagnosis-card p.font-mono')).toEqual(expected.map(text => 'Source: ' + text));
    app.renderTableView(entries);
    expect(sources('tbody td:last-child')).toEqual(expected);
    for (const finding of app.state.dataMap.keys()) {
      app.state.selectedFinding = finding;
      await app.handleExportPDF();
    }
    expect(app.pdfSources).toEqual(expected);
  }, 15000);

  it('uses a diagnosis-specific citation in preference to a parent reference', () => {
    mountOriginal('Example', [{
      finding: 'Example', sources: ['Parent'], diagnoses: [{ name: 'One', sources: ['Specific'] }],
    }]);
    expect(document.querySelector('.flashcard-back').textContent).toContain('Source: Specific');
  });

  it('keeps a unique deck through navigation, avoids regrading and returns to missed cards', () => {
    const { flashcard } = mountOriginal('Regular acanthosis (Ko)').state;
    const ids = flashcard.deck.map(card => card.srsData.id);
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(3);
    const click = id => document.getElementById(id).click();
    const rate = () => { click('flashcard-flip'); fireEvent.keyDown(document, { key: '3' }); };
    click('flashcard-next');
    document.querySelector('.srs-mode-btn.active').click();
    expect(document.querySelector('.flashcard-progress').textContent).toBe('2 / 3');
    rate();
    expect(flashcard.currentIndex).toBe(2);
    click('flashcard-prev');
    rate();
    expect(flashcard.deck[1].srsData.reviewHistory).toHaveLength(1);
    click('flashcard-next');
    rate();
    expect(flashcard.currentIndex).toBe(0);
    rate();
    expect(document.body.textContent).toContain('Review complete');
    expect(flashcard.deck.every(card => card.srsData.reviewHistory.length === 1)).toBe(true);
  });

  it('limits new cards to five while including previously reviewed cards due now', () => {
    const row = dermDifferentialData.find(item => item.diagnoses.length === 31);
    const srs = new SpacedRepetitionSystem();
    const session = () => srs.startSession(row.finding, row.diagnoses);
    const first = session();
    expect(first).toHaveLength(5);
    expect(srs.getDueCards(row.finding)).toHaveLength(0);
    const reviewed = srs.reviewCard(first[0].srsData.id, 4);
    reviewed.nextReviewDate = new Date(0);
    const next = session();
    expect(next).toHaveLength(6);
    expect(next.filter(card => card.srsData === reviewed)).toHaveLength(1);
    expect(srs.getStatistics(row.finding).dueCards).toBe(1);
  });
});
