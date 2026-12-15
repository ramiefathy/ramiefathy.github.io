// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Dashboard from '../components/DermoscopyLLMEvaluationDashboard.jsx';
import { binaryCounts, comparisonRows, diagnosisCounts } from '../components/dermoscopy-dashboard/metrics.js';
import { validateEvidence } from '../components/dermoscopy-dashboard/evidence-contract.js';

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }) => children,
  useReducedMotion: () => true,
  motion: { div: ({ children, role, id }) => <div role={role} id={id}>{children}</div> }
}));

const data = JSON.parse(readFileSync(resolve('public/data/dermoscopy-llm-eval.json'), 'utf8'));
const models = data.modelSummary.map((row) => row.model);
const change = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const show = (name) => fireEvent.click(screen.getByRole('tab', { name }));
const table = () => within(screen.getAllByRole('table')[0]);
async function mount() {
  vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => data }));
  render(<Dashboard />);
  await screen.findByRole('tab', { name: 'Overview' });
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('compares each prompting strategy using its own denominator, accuracy and latency', () => {
  for (const { arm } of data.armSummary) {
    const rows = comparisonRows(data, models, { arm: String(arm) });
    expect(rows).toHaveLength(models.length);
    for (const row of rows) {
      expect(row).toMatchObject(data.modelArmTradeoffs.find((x) => x.model === row.model && x.arm === arm));
      expect(row).not.toHaveProperty('sensitivity');
      expect(row).not.toHaveProperty('specificity');
    }
  }
  expect(comparisonRows(data, ['gpt-5'])[0]).toMatchObject({ correct: 453, n_trials: 600, accuracy: 0.755 });
});

it('switches sorting, columns and denominators as the leaderboard scope changes', async () => {
  await mount();
  expect(screen.getByLabelText('Scoring rule')).toHaveTextContent('600/1,020 (58.8%) adjusted and 581/1,020 (57.0%) exact');
  show('Leaderboard');
  fireEvent.click(table().getByRole('button', { name: 'Sensitivity' }));
  change('Rank by', 'arm');
  change('Arm', '5');
  expect(table().queryByText('Sensitivity')).toBeNull();
  expect(table().queryByText('Specificity')).toBeNull();
  expect(table().getByText('GPT-5').closest('tr')).toHaveTextContent('62/100 (62.0%)37.5s');
  fireEvent.click(table().getByRole('button', { name: 'Latency' }));
  const largest = Math.max(...data.modelArmTradeoffs.filter((x) => x.arm === 5).map((x) => x.mean_latency));
  expect(table().getAllByRole('row')[1]).toHaveTextContent(largest.toFixed(1) + 's');
  change('Rank by', 'diagnosis');
  change('Diagnosis', 'squamous_cell_carcinoma');
  expect(table().queryByText('Latency')).toBeNull();
  expect(table().getByText('GPT-4o').closest('tr')).toHaveTextContent('22/60 (36.7%)20/60 (33.3%)');
  change('Rank by', 'overall');
  expect(table().getByText('GPT-5').closest('tr')).toHaveTextContent('453/600 (75.5%)');
  expect(table().getByText('Sensitivity')).toBeVisible();
  expect(table().getByText('Specificity')).toBeVisible();
});

it('selects and labels the top six models for the head-to-head arm', async () => {
  await mount();
  show('Head-to-head');
  change('Head-to-head arm', '5');
  const rows = table().getAllByRole('row').slice(1);
  expect(rows).toHaveLength(6);
  expect(rows.map((row) => row.querySelector('.llm-dashboard__h2h-rowmeta').textContent.match(/(\d+)\/100/)[1])).toEqual(['71', '69', '65', '65', '62', '62']);
});

it('separates raw and adjusted labels and reconciles every binary outcome to the selected model', async () => {
  for (const model of data.modelSummary) {
    const x = binaryCounts(data, [model.model]);
    expect(x.missed + x.malignantOther).toBe(model.mal_fn);
    expect(x.tp / x.positive).toBeCloseTo(model.sensitivity, 6);
    expect(x.falseAlarms).toBe(model.mal_fp);
  }
  const tallies = diagnosisCounts(data, models);
  expect(tallies.reduce((n, row) => n + row.exact, 0)).toBe(7195);
  expect(tallies.reduce((n, row) => n + row.scored, 0)).toBe(7214);
  await mount();
  show('Error analysis');
  const outcomes = screen.getByText('Binary classification outcomes').parentElement;
  expect(outcomes).toHaveTextContent('6,444/7,548');
  expect(outcomes).toHaveTextContent('1,104/7,548');
  expect(outcomes).toHaveTextContent('904 benign predictions and 200 “other” responses');
  expect(outcomes).toHaveTextContent('315/10,200');
  expect(outcomes).toHaveTextContent('296/10,200');
});

it.each([
  ['binary outcomes', (copy) => { copy.modelSummary[0].mal_fn++; }],
  ['diagnosis heatmap', (copy) => { copy.modelDiagMatrix[0].melanoma = -1; }],
  ['incomplete exact arm data', (copy) => { copy.modelArmTradeoffs[0].strict_correct = 10; }]
])('rejects inconsistent %s', (_, changeData) => {
  const copy = structuredClone(data);
  changeData(copy);
  expect(() => validateEvidence(copy)).toThrow();
});
