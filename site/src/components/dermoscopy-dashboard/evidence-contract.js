import { binaryCounts, diagnosisCounts } from './metrics.js';

/** Arms are small positive integers; only an integer or its exact canonical decimal string is accepted. */
function parseArm(value) {
  if (typeof value === 'number') return Number.isSafeInteger(value) ? value : NaN;
  if (typeof value === 'string' && /^[1-9]\d*$/.test(value)) return Number(value);
  return NaN; // Booleans, arrays, padded or zero-padded strings, and other aliases never resolve to an arm.
}
const closeTo = (value, expected) => typeof value === 'number' && Number.isFinite(value) && Math.abs(value - expected) <= 0.000001;

/** Validate the shipped image-level pairing contract, not generalizability to patients. */
export function validateEvidence(payload) {
  const count = payload?.overallStats?.uniqueImages;
  if (!Number.isSafeInteger(count) || count < 1 || payload?.cases?.count !== count) throw new Error('Invalid unique-image denominator.');
  if (!Array.isArray(payload.modelSummary) || !Array.isArray(payload.armSummary) || !Array.isArray(payload.modelArmTradeoffs) || !Array.isArray(payload.cases.correctByModelArm)) throw new Error('Incomplete evaluation data.');
  const modelIds = payload.modelSummary.map((row) => row?.model);
  const armIds = payload.armSummary.map((row) => parseArm(row?.arm));
  const models = new Set(modelIds);
  const arms = new Set(armIds);
  if (!models.size || !arms.size || models.size !== modelIds.length || arms.size !== armIds.length ||
      modelIds.some((model) => typeof model !== 'string' || !model.trim()) ||
      armIds.some((arm) => !Number.isSafeInteger(arm) || arm < 1) ||
      payload.overallStats.uniqueModels !== models.size || payload.overallStats.promptingArms !== arms.size) {
    throw new Error('Invalid model or arm inventory.');
  }
  // Canonical keys prevent numeric/string arm aliases from concealing duplicate pairs.
  const keyOf = (row) => JSON.stringify([row.model, parseArm(row.arm)]);
  const knownPair = (row) => row && models.has(row.model) && arms.has(parseArm(row.arm));
  const aggregates = new Map();
  for (const aggregate of payload.modelArmTradeoffs) {
    if (!knownPair(aggregate) || aggregates.has(keyOf(aggregate))) throw new Error('Duplicate or unpaired aggregate row.');
    aggregates.set(keyOf(aggregate), aggregate);
  }
  const seen = new Set();
  for (const row of payload.cases.correctByModelArm) {
    if (!knownPair(row) || seen.has(keyOf(row))) throw new Error('Duplicate or unpaired image results.');
    if (typeof row.correct_bits !== 'string' || row.correct_bits.length !== count) throw new Error('Invalid image-vector length.');
    if (!/^[01]+$/.test(row.correct_bits)) throw new Error('Non-binary image results.');
    const aggregate = aggregates.get(keyOf(row));
    const correct = [...row.correct_bits].filter((bit) => bit === '1').length;
    if (!aggregate || aggregate.n_trials !== count || aggregate.correct !== correct ||
        typeof aggregate.accuracy !== 'number' || !Number.isFinite(aggregate.accuracy) ||
        Math.abs(aggregate.accuracy - correct / count) > 0.000001) {
      throw new Error('Image results disagree with aggregate counts.');
    }
    seen.add(keyOf(row));
  }
  if (seen.size !== models.size * arms.size || aggregates.size !== seen.size ||
      payload.overallStats.totalTrials !== count * seen.size) throw new Error('Evaluation denominator mismatch.');
  // Per-model and per-arm summaries must be the sums of the reconciled per-pair aggregates.
  const byModel = new Map(modelIds.map((model) => [model, { correct: 0, trials: 0 }]));
  const byArm = new Map(armIds.map((arm) => [arm, { correct: 0, trials: 0 }]));
  for (const aggregate of aggregates.values()) {
    const model = byModel.get(aggregate.model);
    const arm = byArm.get(parseArm(aggregate.arm));
    model.correct += aggregate.correct; model.trials += aggregate.n_trials;
    arm.correct += aggregate.correct; arm.trials += aggregate.n_trials;
  }
  for (const row of payload.modelSummary) {
    const sums = byModel.get(row.model);
    if (row.n_trials !== sums.trials || row.correct !== sums.correct || !closeTo(row.accuracy, sums.correct / sums.trials) ||
        (row.total !== undefined && row.total !== sums.trials)) throw new Error('Model summary disagrees with per-arm counts.');
  }
  for (const row of payload.armSummary) {
    const sums = byArm.get(parseArm(row.arm));
    if (row.n_trials !== sums.trials || !closeTo(row.accuracy, sums.correct / sums.trials) ||
        (row.correct !== undefined && row.correct !== sums.correct)) throw new Error('Arm summary disagrees with per-model counts.');
  }
  // The raw matrix supplies exact matches and binary outcomes. Adjusted scores
  // have a separate numerator but must describe the same trials in every view.
  const hasStrict = payload.modelArmTradeoffs.some((row) => row.strict_correct !== undefined);
  for (const model of payload.modelSummary) {
    const summary = payload.modelDiagCounts.filter((row) => row.model === model.model);
    const raw = payload.confusionByModel.filter((row) => row.model === model.model);
    const diagnoses = diagnosisCounts(payload, [model.model]);
    const matrix = payload.modelDiagMatrix.find((entry) => entry.model === model.model);
    const armMatrix = payload.modelArmMatrix.find((entry) => entry.model === model.model);
    if (summary.length !== diagnoses.length || diagnoses.reduce((n, row) => n + row.scored, 0) !== model.correct) {
      throw new Error('Diagnosis scores disagree with model totals.');
    }
    for (const row of diagnoses) {
      const scored = summary.find((entry) => entry.diagnosis === row.diagnosis);
      const n = raw.filter((entry) => entry.gt_parent === row.diagnosis).reduce((sum, entry) => sum + entry.count, 0);
      if (!scored || !n || n !== row.n || !Number.isInteger(row.scored) || row.scored < row.exact || row.scored > n ||
          !closeTo(scored.accuracy, row.scored / n) || !closeTo(matrix?.[scored.key], row.scored / n)) {
        throw new Error('Diagnosis counts disagree with the confusion matrix or heatmap.');
      }
    }
    let exact = 0;
    for (const row of payload.modelArmTradeoffs.filter((entry) => entry.model === model.model)) {
      if (!closeTo(armMatrix?.['arm' + row.arm], row.accuracy)) throw new Error('Arm accuracy disagrees with heatmap.');
      if (!hasStrict) continue;
      if (!Number.isInteger(row.strict_correct) || row.strict_correct < 0 || row.strict_correct > row.correct) {
        throw new Error('Invalid exact-match count.');
      }
      exact += row.strict_correct;
    }
    if (hasStrict && exact !== diagnoses.reduce((n, row) => n + row.exact, 0)) {
      throw new Error('Exact matches disagree with the raw diagonal.');
    }
    const outcomes = binaryCounts(payload, [model.model]);
    if (outcomes.tp !== model.mal_tp || outcomes.fn !== model.mal_fn || outcomes.falseAlarms !== model.mal_fp ||
        outcomes.negative - outcomes.falseAlarms !== model.mal_tn || outcomes.other !== model.other_count ||
        !closeTo(model.sensitivity, outcomes.tp / outcomes.positive) ||
        !closeTo(model.specificity, model.mal_tn / outcomes.negative)) {
      throw new Error('Binary counts disagree with model outcomes.');
    }
  }
  return true;
}
