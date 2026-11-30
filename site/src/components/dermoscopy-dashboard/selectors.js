import { DIAG_LABELS } from './constants.js';
import { getProviderPalette, safeDivide, shortModelName, wilsonInterval } from './formatters.js';

/** Map heatmap accuracy [0, 1] directly to the fixed <50% / 50–70% / >70% legend bands. */
export function getHeatmapCellColor(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return 'rgba(148,163,184,0.12)';
  if (value < 0.5) return 'rgba(239,68,68,0.78)';
  if (value <= 0.7) return 'rgba(245,158,11,0.8)';
  return 'rgba(34,197,94,0.8)';
}

/** Generate clean, evenly spaced rounded ticks inside [min, max] without floating-point label drift. */
export function computeNiceTicks(min, max, targetCount = 5) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { ticks: [0, 1], step: 1, decimals: 0 };
  if (max <= min) return { ticks: [min], step: 1, decimals: 0 };

  const span = max - min;
  const rawStep = span / Math.max(1, targetCount - 1);
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / magnitude;
  let niceFactor = 1;
  if (residual >= 7.5) niceFactor = 10;
  else if (residual >= 3.5) niceFactor = 5;
  else if (residual >= 1.5) niceFactor = 2;

  const step = niceFactor * magnitude;
  const start = Math.ceil((min - step * 1e-9) / step) * step;
  const end = Math.floor((max + step * 1e-9) / step) * step;

  const ticks = [];
  for (let val = start; val <= end + step * 1e-6; val += step) {
    const rounded = Math.abs(val) < 1e-12 ? 0 : Number(val.toPrecision(12));
    ticks.push(rounded);
  }
  if (ticks.length < 2) {
    return {
      ticks: [Number(min.toPrecision(4)), Number(max.toPrecision(4))],
      step: span,
      decimals: span >= 1 ? 0 : Math.min(4, Math.max(1, -Math.floor(Math.log10(span) + 1e-9) + 1))
    };
  }
  const decimals = step >= 1 ? 0 : Math.min(4, Math.max(0, -Math.floor(Math.log10(step) + 1e-9)));
  return { ticks, step, decimals };
}

/** Aggregate Overview KPIs using exact total_tokens and mean_cost * n_trials to avoid rounding drift. */
export function computeOverviewSummary(modelSummary, selectedModels) {
  const selected = (modelSummary || []).filter((entry) => selectedModels.includes(entry.model));
  const totalTrials = selected.reduce((sum, entry) => sum + (entry.n_trials || 0), 0);
  const totalCorrect = selected.reduce((sum, entry) => sum + (entry.correct || 0), 0);
  const accuracy = safeDivide(totalCorrect, totalTrials);

  const malTp = selected.reduce((sum, entry) => sum + (entry.mal_tp || 0), 0);
  const malFn = selected.reduce((sum, entry) => sum + (entry.mal_fn || 0), 0);
  const malTn = selected.reduce((sum, entry) => sum + (entry.mal_tn || 0), 0);
  const malFp = selected.reduce((sum, entry) => sum + (entry.mal_fp || 0), 0);
  const malignantSensitivity = safeDivide(malTp, malTp + malFn);
  const benignSpecificity = safeDivide(malTn, malTn + malFp);

  const melTp = selected.reduce((sum, entry) => sum + (entry.mel_tp || 0), 0);
  const melFn = selected.reduce((sum, entry) => sum + (entry.mel_fn || 0), 0);
  const melTn = selected.reduce((sum, entry) => sum + (entry.mel_tn || 0), 0);
  const melFp = selected.reduce((sum, entry) => sum + (entry.mel_fp || 0), 0);
  const melanomaSensitivity = safeDivide(melTp, melTp + melFn);
  const melanomaSpecificity = safeDivide(melTn, melTn + melFp);

  const weightedLatency = selected.reduce((sum, entry) => sum + (entry.mean_latency || 0) * (entry.n_trials || 0), 0);
  const totalTokens = selected.reduce(
    (sum, entry) => sum + (typeof entry.total_tokens === 'number' ? entry.total_tokens : (entry.mean_tokens || 0) * (entry.n_trials || 0)),
    0
  );
  const totalCost = selected.reduce(
    (sum, entry) => sum + (typeof entry.mean_cost === 'number' ? entry.mean_cost * (entry.n_trials || 0) : (entry.total_cost || 0)),
    0
  );
  const meanLatency = safeDivide(weightedLatency, totalTrials);
  const meanTokens = safeDivide(totalTokens, totalTrials);
  const meanCostCents = safeDivide(totalCost, totalTrials) * 100;

  return {
    totalTrials,
    totalCorrect,
    accuracy,
    malignantSensitivity,
    benignSpecificity,
    melanomaSensitivity,
    melanomaSpecificity,
    totalCost,
    meanLatency,
    meanTokens,
    meanCostCents
  };
}

/** Aggregate Overview diagnosis accuracy from modelDiagCounts so AK-rule SCC scoring matches Leaderboard and Heatmaps. */
export function computeOverviewDiagnoses(data, selectedModels) {
  const diagnosisMeta = new Map();
  for (const entry of data.diagnosisSummary || []) {
    diagnosisMeta.set(entry.diagnosis, entry.is_malignant);
  }

  const byDiag = new Map();
  for (const entry of data.modelDiagCounts || []) {
    if (!selectedModels.includes(entry.model)) continue;
    const current = byDiag.get(entry.diagnosis) || { total: 0, correct: 0 };
    current.total += entry.n_trials || 0;
    current.correct += entry.correct || 0;
    byDiag.set(entry.diagnosis, current);
  }

  return (data.diagnoses || []).map((diag) => {
    const agg = byDiag.get(diag) || { total: 0, correct: 0 };
    const acc = safeDivide(agg.correct, agg.total);
    const isMalignant = diagnosisMeta.get(diag);
    return {
      diagnosis: diag,
      label: DIAG_LABELS[diag] || diag,
      value: acc,
      color: isMalignant ? 'rgba(220,38,38,0.9)' : 'rgba(22,163,74,0.9)',
      total: agg.total,
      correct: agg.correct
    };
  });
}

/** Rank leaderboard rows while keeping Accuracy, N, and arm Latency synchronized to active filters. */
export function rankLeaderboardRows(data, selectedModels, { rankBy = 'overall', diagFilter = 'all', armFilter = 'all', sortKey = 'accuracy', sortDir = 'desc' } = {}) {
  let rows = (data.modelSummary || [])
    .filter((model) => selectedModels.includes(model.model))
    .map((model) => {
      let displayAccuracy = model.accuracy;
      let displayCiLow = null;
      let displayCiHigh = null;
      let displayN = model.n_trials;
      let displayLatency = model.mean_latency;

      if (rankBy === 'diagnosis' && diagFilter !== 'all') {
        const byDiag = (data.modelDiagCounts || []).find((entry) => entry.model === model.model && entry.key === diagFilter);
        displayAccuracy = byDiag ? byDiag.accuracy || 0 : 0;
        displayN = byDiag ? byDiag.n_trials : 0;
      }
      if (rankBy === 'arm' && armFilter !== 'all') {
        const byArm = (data.modelArmTradeoffs || []).find((entry) => entry.model === model.model && Number(entry.arm) === Number(armFilter));
        displayAccuracy = byArm ? byArm.accuracy || 0 : 0;
        displayN = byArm ? byArm.n_trials : 0;
        if (typeof byArm?.mean_latency === 'number') {
          displayLatency = byArm.mean_latency;
        }
        const [low, high] = wilsonInterval(byArm?.correct || 0, byArm?.n_trials || 0);
        displayCiLow = low;
        displayCiHigh = high;
      }
      return { ...model, displayAccuracy, displayCiLow, displayCiHigh, displayN, displayLatency };
    });

  const resolvedSortKey = sortKey === 'accuracy' ? 'displayAccuracy' : sortKey === 'mean_latency' ? 'displayLatency' : sortKey;
  rows.sort((a, b) => {
    const aValue = a[resolvedSortKey] ?? 0;
    const bValue = b[resolvedSortKey] ?? 0;
    return sortDir === 'desc' ? bValue - aValue : aValue - bValue;
  });

  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}

/** Compute per-model non-diagnostic error rate (pred_other / n_trials) consistent with Error analysis totals. */
export function computeNonDiagnosticRates(data, selectedModels) {
  const predOtherByModel = new Map();
  for (const entry of data.errorByModel || []) {
    if (entry.type !== 'pred_other') continue;
    predOtherByModel.set(entry.model, (predOtherByModel.get(entry.model) || 0) + (entry.count || 0));
  }

  return (data.modelSummary || [])
    .filter((entry) => selectedModels.includes(entry.model))
    .map((entry) => {
      const palette = getProviderPalette(entry.provider);
      const count = predOtherByModel.get(entry.model) ?? 0;
      const rate = safeDivide(count, entry.n_trials || 0);
      return {
        key: entry.model,
        label: shortModelName(entry.model),
        count,
        value: rate,
        color: palette.primary
      };
    })
    .sort((a, b) => b.value - a.value);
}

/** Compute selected-model AK-rule counts: raw predicted-other total, non-diagnostic error total, and SCC -> AK exclusions. */
export function computeAkRuleCounts(data, selectedModels) {
  const modelSet = new Set(selectedModels || []);
  let rawOtherCount = 0;
  for (const entry of data.modelSummary || []) {
    if (modelSet.has(entry.model)) {
      rawOtherCount += entry.other_count || 0;
    }
  }

  let predOtherErrorCount = 0;
  for (const entry of data.errorByModel || []) {
    if (modelSet.has(entry.model) && entry.type === 'pred_other') {
      predOtherErrorCount += entry.count || 0;
    }
  }

  let sccToOtherCount = 0;
  for (const entry of data.confusionByModel || []) {
    if (
      modelSet.has(entry.model) &&
      entry.gt_parent === 'squamous cell carcinoma' &&
      entry.pred_parent === 'other'
    ) {
      sccToOtherCount += entry.count || 0;
    }
  }

  return {
    rawOtherCount,
    predOtherErrorCount,
    akRuleCount: Math.max(0, rawOtherCount - predOtherErrorCount),
    sccToOtherCount
  };
}

/** Compute pairwise win-rate cell from binary correctness vectors; return winRate: null on 0-0 zero-diff ties. */
export function computeHeadToHeadCell(rowBits, colBits) {
  if (!rowBits || !colBits) {
    return { winRate: null, wins: 0, losses: 0, ties: 0, zeroDiff: false, background: 'rgba(148,163,184,0.08)' };
  }
  let wins = 0;
  let losses = 0;
  let ties = 0;
  const len = Math.min(rowBits.length, colBits.length);
  for (let i = 0; i < len; i += 1) {
    const a = rowBits[i] === '1';
    const b = colBits[i] === '1';
    if (a === b) ties += 1;
    else if (a && !b) wins += 1;
    else losses += 1;
  }
  const denom = wins + losses;
  if (denom === 0) {
    return { winRate: null, wins, losses, ties, zeroDiff: true, background: 'rgba(148,163,184,0.14)' };
  }
  const winRate = wins / denom;
  const diff = winRate - 0.5;
  const intensity = Math.min(1, Math.max(0, Math.abs(diff) / 0.25));
  const alpha = 0.08 + intensity * 0.58;
  const background = diff >= 0 ? `rgba(22,163,74,${alpha})` : `rgba(220,38,38,${alpha})`;
  return { winRate, wins, losses, ties, zeroDiff: false, background };
}
