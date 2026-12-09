import { validateEvidence } from '../components/dermoscopy-dashboard/evidence-contract.js';
import {
  computeAkRuleCounts,
  computeHeadToHeadCell,
  computeNiceTicks,
  computeNonDiagnosticRates,
  computeOverviewDiagnoses,
  computeOverviewSummary,
  getHeatmapCellColor,
  rankLeaderboardRows
} from '../components/dermoscopy-dashboard/selectors.js';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = resolve(__dirname, '../../public/data/dermoscopy-llm-eval.json');

const loadData = () => JSON.parse(readFileSync(dataPath, 'utf8'));

describe('dermoscopy-llm-eval.json', () => {
  it('parses as valid JSON and includes expected top-level keys', () => {
    const data = loadData();
    const keys = Object.keys(data);
    const required = [
      'armSummary',
      'confusionMatrix',
      'costPerformance',
      'diagnoses',
      'diagnosisSummary',
      'errorDistribution',
      'latencyData',
      'modelArmMatrix',
      'modelDiagMatrix',
      'modelSummary',
      'overallStats'
    ];

    expect(keys).toEqual(expect.arrayContaining(required));
  });

  it('has internally consistent trial counts', () => {
    const data = loadData();
    const totalTrials = data.overallStats?.totalTrials;
    expect(typeof totalTrials).toBe('number');

    const errorTotal = data.errorDistribution.reduce((sum: number, row: { count: number }) => sum + row.count, 0);
    expect(errorTotal).toBe(totalTrials);

    const modelTotal = data.modelSummary.reduce((sum: number, row: { n_trials: number }) => sum + row.n_trials, 0);
    expect(modelTotal).toBe(totalTrials);

    const armTotal = data.armSummary.reduce((sum: number, row: { n_trials: number }) => sum + row.n_trials, 0);
    expect(armTotal).toBe(totalTrials);
  });

  it('matches summary counts for models and arms', () => {
    const data = loadData();
    expect(data.modelSummary.length).toBe(data.overallStats.uniqueModels);
    expect(data.armSummary.length).toBe(data.overallStats.promptingArms);
  });

  it('includes one latency + cost entry per model', () => {
    const data = loadData();
    const models = new Set(data.modelSummary.map((row: { model: string }) => row.model));

    const latencyModels = new Set(data.latencyData.map((row: { model: string }) => row.model));
    const costModels = new Set(data.costPerformance.map((row: { model: string }) => row.model));

    const sorted = (set: Set<string>) => Array.from(set).sort();
    expect(sorted(latencyModels)).toEqual(sorted(models));
    expect(sorted(costModels)).toEqual(sorted(models));
  });
});


describe('image-level evidence contract', () => {
  it('reconciles all paired image results to aggregate counts', () => { expect(validateEvidence(loadData())).toBe(true); });
  it.each([
    ['short', 'Invalid image-vector length.'],
    ['invalid', 'Non-binary image results.'],
    ['duplicate', 'Duplicate or unpaired image results.'],
    ['alias', 'Duplicate or unpaired image results.'],
    ['denominator', 'Invalid unique-image denominator.'],
    ['aggregate duplicate', 'Duplicate or unpaired aggregate row.'],
    ['aggregate orphan', 'Duplicate or unpaired aggregate row.'],
    ['aggregate missing', 'Image results disagree with aggregate counts.'],
    ['aggregate accuracy', 'Image results disagree with aggregate counts.'],
    ['model duplicate', 'Invalid model or arm inventory.'],
    ['arm duplicate', 'Invalid model or arm inventory.'],
    ['missing pair', 'Evaluation denominator mismatch.'],
    ['total', 'Evaluation denominator mismatch.'],
    ['model summary correct', 'Model summary disagrees with per-arm counts.'],
    ['model summary accuracy', 'Model summary disagrees with per-arm counts.'],
    ['model summary trials', 'Model summary disagrees with per-arm counts.'],
    ['arm summary accuracy', 'Arm summary disagrees with per-model counts.'],
    ['boolean arm', 'Duplicate or unpaired image results.'],
    ['array arm', 'Duplicate or unpaired image results.'],
    ['padded arm', 'Duplicate or unpaired image results.'],
    ['boolean inventory arm', 'Invalid model or arm inventory.'],
    ['padded inventory arm', 'Invalid model or arm inventory.']
  ])('fails closed on %s pairing with the intended error', (kind, message) => {
    const data = loadData();
    const rows = data.cases.correctByModelArm;
    if (kind === 'short') rows[0].correct_bits = rows[0].correct_bits.slice(1);
    if (kind === 'invalid') rows[0].correct_bits = 'x'.repeat(data.overallStats.uniqueImages);
    if (kind === 'duplicate') rows.push({ ...rows[0] });
    if (kind === 'alias') rows.push({ ...rows[0], arm: String(rows[0].arm).padStart(2, '0') });
    if (kind === 'denominator') data.overallStats.uniqueImages += 1;
    if (kind === 'aggregate duplicate') data.modelArmTradeoffs.push({ ...data.modelArmTradeoffs[0] });
    if (kind === 'aggregate orphan') data.modelArmTradeoffs.push({ ...data.modelArmTradeoffs[0], model: 'unknown' });
    if (kind === 'aggregate missing') data.modelArmTradeoffs.pop();
    if (kind === 'aggregate accuracy') data.modelArmTradeoffs[0].accuracy = -1;
    if (kind === 'model duplicate') data.modelSummary.push({ ...data.modelSummary[0] });
    if (kind === 'arm duplicate') data.armSummary.push({ ...data.armSummary[0] });
    if (kind === 'missing pair') rows.pop();
    if (kind === 'total') data.overallStats.totalTrials += 1;
    if (kind === 'model summary correct') data.modelSummary[0].correct += 1;
    if (kind === 'model summary accuracy') data.modelSummary[0].accuracy += 0.01;
    if (kind === 'model summary trials') data.modelSummary[0].n_trials -= 1;
    if (kind === 'arm summary accuracy') data.armSummary[0].accuracy += 0.01;
    if (kind === 'boolean arm') rows[0].arm = true;
    if (kind === 'array arm') rows[0].arm = [1];
    if (kind === 'padded arm') rows[0].arm = ' 1 ';
    if (kind === 'boolean inventory arm') data.armSummary[0].arm = true;
    if (kind === 'padded inventory arm') data.armSummary[0].arm = ' 1 ';
    expect(() => validateEvidence(data)).toThrow(message);
  });
});

describe('arm encodings', () => {
  it('accepts a canonical decimal string arm as the same arm as its integer', () => {
    const data = loadData();
    const rows = data.cases.correctByModelArm;
    rows[0].arm = String(rows[0].arm);
    expect(validateEvidence(data)).toBe(true);
  });
});

describe('secondary dataset slice validation', () => {
  it.each([
    ['missing diagnosisSummary', (d) => { d.diagnosisSummary.pop(); }, 'Incomplete diagnosis summary.'],
    ['corrupt modelDiagCounts', (d) => { d.modelDiagCounts[0].correct += 1; }, 'Invalid model-diagnosis counts.'],
    ['missing costPerformance', (d) => { d.costPerformance.pop(); }, 'Incomplete cost performance.'],
    ['negative latencyData', (d) => { d.latencyData[0].median = -1; }, 'Invalid latency metrics.'],
    ['mismatched errorByModel', (d) => { d.errorByModel[0].count += 1; }, 'Model error breakdown disagrees with trial counts.'],
    ['mismatched confusionByModel', (d) => { d.confusionByModel[0].count += 1; }, 'Model confusion counts disagrees with trial counts.']
  ])('fails closed on %s', (_, mutate, message) => {
    const data = loadData();
    mutate(data);
    expect(() => validateEvidence(data)).toThrow(message);
  });
});

describe('dashboard selectors & statistical reconciliation regressions', () => {
  it('reconciles Overview SCC accuracy with diagnosisSummary (AK-rule 600/1020) and exact totalCost', () => {
    const data = loadData();
    const allModels = data.modelSummary.map((row: { model: string }) => row.model);
    const diagnoses = computeOverviewDiagnoses(data, allModels);
    const scc = diagnoses.find((row) => row.diagnosis === 'squamous cell carcinoma');
    const sccSummary = data.diagnosisSummary.find((row: { diagnosis: string }) => row.diagnosis === 'squamous cell carcinoma');

    expect(scc?.correct).toBe(600);
    expect(scc?.total).toBe(1020);
    expect(scc?.value).toBeCloseTo(sccSummary.accuracy, 5);

    const summary = computeOverviewSummary(data.modelSummary, allModels);
    expect(summary.totalCost).toBeCloseTo(data.overallStats.totalCost, 2);
  });

  it('aligns heatmap cell colors with <50% / 50–70% / >70% legend bands', () => {
    const red = 'rgba(239,68,68,0.78)';
    const amber = 'rgba(245,158,11,0.8)';
    const green = 'rgba(34,197,94,0.8)';

    expect(getHeatmapCellColor(0.4)).toBe(red);
    expect(getHeatmapCellColor(0.481)).toBe(red);
    expect(getHeatmapCellColor(0.5)).toBe(amber);
    expect(getHeatmapCellColor(0.7)).toBe(amber);
    expect(getHeatmapCellColor(0.71)).toBe(green);
    expect(getHeatmapCellColor(0.72)).toBe(green);

    const data = loadData();
    for (const row of data.modelArmMatrix) {
      for (const arm of [1, 2, 3, 4, 5, 6]) {
        const val = row[`arm${arm}`];
        const expected = val < 0.5 ? red : val <= 0.7 ? amber : green;
        expect(getHeatmapCellColor(val)).toBe(expected);
      }
    }
    for (const row of data.modelDiagMatrix) {
      for (const key of Object.keys(row)) {
        if (key === 'model') continue;
        const val = row[key];
        const expected = val < 0.5 ? red : val <= 0.7 ? amber : green;
        expect(getHeatmapCellColor(val)).toBe(expected);
      }
    }
  });

  it('syncs leaderboard N and arm latency when subfiltered and reconciles 296 non-diagnostic errors', () => {
    const data = loadData();
    const allModels = data.modelSummary.map((row: { model: string }) => row.model);
    const arm1Rows = rankLeaderboardRows(data, allModels, { rankBy: 'arm', armFilter: '1', sortKey: 'mean_latency', sortDir: 'asc' });
    expect(arm1Rows[0].displayN).toBe(100);
    const expectedArm1 = data.modelArmTradeoffs.find((r: { model: string; arm: number }) => r.model === arm1Rows[0].model && r.arm === 1);
    expect(arm1Rows[0].displayLatency).toBeCloseTo(expectedArm1.mean_latency, 6);

    const nonDiag = computeNonDiagnosticRates(data, allModels);
    const totalPredOther = nonDiag.reduce((sum, item) => sum + item.count, 0);
    expect(totalPredOther).toBe(296);
  });

  it('computes nice scatter ticks without duplicate labels and marks 0-0 head-to-head as zero-diff', () => {
    const costTicks = computeNiceTicks(0.46, 4.48, 5);
    expect(costTicks.ticks.length).toBeGreaterThanOrEqual(3);
    const formatted = costTicks.ticks.map((t) => t.toFixed(costTicks.decimals));
    expect(new Set(formatted).size).toBe(formatted.length);

    const tie = computeHeadToHeadCell('1010', '1010');
    expect(tie.winRate).toBeNull();
    expect(tie.zeroDiff).toBe(true);

    const win = computeHeadToHeadCell('1100', '1000');
    expect(win.winRate).toBe(1);
    expect(win.zeroDiff).toBe(false);

    const zeroSpan = computeNiceTicks(5, 5, 5);
    expect(zeroSpan.ticks).toEqual([5]);
    expect(zeroSpan.ticks.every((t) => Number.isFinite(t))).toBe(true);

    const narrowSpan = computeNiceTicks(0.01, 0.05, 5);
    const narrowLabels = narrowSpan.ticks.map((t) => t.toFixed(narrowSpan.decimals));
    expect(narrowSpan.ticks.length).toBeGreaterThanOrEqual(3);
    expect(new Set(narrowLabels).size).toBe(narrowLabels.length);

    // Ensure [0.40, 1.00] and [0.70, 0.76] (and [0.70, 0.72]) use exact 1/2/5/10 steps and precision.
    for (const [lo, hi] of [
      [0.4, 1.0],
      [0.7, 0.76],
      [0.7, 0.72]
    ]) {
      const res = computeNiceTicks(lo, hi, 5);
      for (const t of res.ticks) {
        expect(Number(t.toFixed(res.decimals))).toBeCloseTo(t, 9);
        const pctDecimals = Math.max(0, res.decimals - 2);
        expect(Number(((t * 100).toFixed(pctDecimals)))).toBeCloseTo(t * 100, 6);
      }
      const resLabels = res.ticks.map((t) => t.toFixed(res.decimals));
      expect(new Set(resLabels).size).toBe(resLabels.length);
    }
  });

  it('reconciles dynamic AK-rule counts, subset non-diagnostic rates, and diagnosis-filtered leaderboard ranking', () => {
    const data = loadData();
    const allModels = data.modelSummary.map((row: { model: string }) => row.model);

    const fullAk = computeAkRuleCounts(data, allModels);
    expect(fullAk.predOtherErrorCount).toBe(296);
    expect(fullAk.rawOtherCount).toBe(315);
    expect(fullAk.akRuleCount).toBe(19);
    expect(fullAk.sccToOtherCount).toBe(53);

    const subsetModels = allModels.slice(0, 3);
    const subsetAk = computeAkRuleCounts(data, subsetModels);
    const subsetRates = computeNonDiagnosticRates(data, subsetModels);
    expect(subsetRates).toHaveLength(3);
    expect(subsetRates.reduce((sum, item) => sum + item.count, 0)).toBe(subsetAk.predOtherErrorCount);

    expect(computeAkRuleCounts(data, [])).toEqual({
      rawOtherCount: 0,
      predOtherErrorCount: 0,
      akRuleCount: 0,
      sccToOtherCount: 0
    });

    const diagEntry = data.modelDiagCounts.find((entry: { diagnosis: string }) => entry.diagnosis === 'squamous cell carcinoma');
    const diagRows = rankLeaderboardRows(data, allModels, {
      rankBy: 'diagnosis',
      diagFilter: diagEntry.key,
      sortKey: 'accuracy',
      sortDir: 'desc'
    });
    expect(diagRows).toHaveLength(allModels.length);
    for (let i = 1; i < diagRows.length; i += 1) {
      expect(diagRows[i - 1].displayAccuracy).toBeGreaterThanOrEqual(diagRows[i].displayAccuracy);
    }
    const topMatch = data.modelDiagCounts.find(
      (entry: { model: string; key: string }) => entry.model === diagRows[0].model && entry.key === diagEntry.key
    );
    expect(diagRows[0].displayN).toBe(topMatch.n_trials);
    expect(diagRows[0].displayAccuracy).toBeCloseTo(topMatch.accuracy, 6);
  });
});
