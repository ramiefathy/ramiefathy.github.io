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

  // Secondary dataset slices rendered across tabs must also be present and structurally consistent.
  if (!Array.isArray(payload.diagnoses) || !payload.diagnoses.length ||
      payload.diagnoses.some((diag) => typeof diag !== 'string' || !diag.trim())) {
    throw new Error('Invalid diagnosis inventory.');
  }
  const diagnoses = new Set(payload.diagnoses);
  if (!Array.isArray(payload.diagnosisSummary) || payload.diagnosisSummary.length !== diagnoses.size) {
    throw new Error('Incomplete diagnosis summary.');
  }
  const seenDiagnoses = new Set();
  for (const row of payload.diagnosisSummary) {
    if (!row || !diagnoses.has(row.diagnosis) || seenDiagnoses.has(row.diagnosis) ||
        !Number.isSafeInteger(row.n_samples) || row.n_samples < 1 ||
        typeof row.accuracy !== 'number' || !Number.isFinite(row.accuracy) || row.accuracy < 0 || row.accuracy > 1) {
      throw new Error('Invalid diagnosis summary row.');
    }
    seenDiagnoses.add(row.diagnosis);
  }

  if (!Array.isArray(payload.modelDiagCounts)) throw new Error('Incomplete model-diagnosis counts.');
  const diagPairSeen = new Set();
  const diagTotalsByModel = new Map(modelIds.map((model) => [model, { correct: 0, trials: 0 }]));
  for (const row of payload.modelDiagCounts) {
    if (!row || !models.has(row.model) || !diagnoses.has(row.diagnosis)) {
      throw new Error('Invalid model-diagnosis row.');
    }
    const pairKey = JSON.stringify([row.model, row.diagnosis]);
    if (diagPairSeen.has(pairKey) || !Number.isSafeInteger(row.n_trials) || row.n_trials < 1 ||
        !Number.isSafeInteger(row.correct) || row.correct < 0 || row.correct > row.n_trials ||
        typeof row.accuracy !== 'number' || !Number.isFinite(row.accuracy) ||
        Math.abs(row.accuracy - row.correct / row.n_trials) > 0.0001) {
      throw new Error('Invalid model-diagnosis counts.');
    }
    diagPairSeen.add(pairKey);
    const sums = diagTotalsByModel.get(row.model);
    sums.trials += row.n_trials;
    sums.correct += row.correct;
  }
  if (diagPairSeen.size !== models.size * diagnoses.size) {
    throw new Error('Incomplete model-diagnosis coverage.');
  }
  for (const row of payload.modelSummary) {
    const sums = diagTotalsByModel.get(row.model);
    if (sums.trials !== row.n_trials || sums.correct !== row.correct) {
      throw new Error('Model-diagnosis counts disagree with model summary.');
    }
  }

  for (const [fieldName, label] of [['modelArmMatrix', 'model-arm matrix'], ['modelDiagMatrix', 'model-diagnosis matrix'], ['costPerformance', 'cost performance'], ['latencyData', 'latency data']]) {
    const arr = payload[fieldName];
    if (!Array.isArray(arr) || arr.length !== models.size) {
      throw new Error(`Incomplete ${label}.`);
    }
    const seenModels = new Set();
    for (const row of arr) {
      if (!row || !models.has(row.model) || seenModels.has(row.model)) {
        throw new Error(`Invalid ${label} row.`);
      }
      seenModels.add(row.model);
      if (fieldName === 'costPerformance' && (typeof row.cost !== 'number' || !Number.isFinite(row.cost) || row.cost < 0 ||
          typeof row.accuracy !== 'number' || !Number.isFinite(row.accuracy))) {
        throw new Error('Invalid cost performance metrics.');
      }
      if (fieldName === 'latencyData' && (typeof row.mean !== 'number' || !Number.isFinite(row.mean) || row.mean < 0 ||
          typeof row.median !== 'number' || !Number.isFinite(row.median) || row.median < 0)) {
        throw new Error('Invalid latency metrics.');
      }
    }
  }

  for (const [fieldName, label] of [['errorByModel', 'error breakdown'], ['confusionByModel', 'confusion counts']]) {
    const arr = payload[fieldName];
    if (!Array.isArray(arr) || !arr.length) throw new Error(`Incomplete ${label}.`);
    const countsByModel = new Map(modelIds.map((model) => [model, 0]));
    for (const row of arr) {
      if (!row || !models.has(row.model) || !Number.isSafeInteger(row.count) || row.count < 0) {
        throw new Error(`Invalid ${label} row.`);
      }
      countsByModel.set(row.model, countsByModel.get(row.model) + row.count);
    }
    for (const row of payload.modelSummary) {
      if (countsByModel.get(row.model) !== row.n_trials) {
        throw new Error(`Model ${label} disagrees with trial counts.`);
      }
    }
  }

  if (!Array.isArray(payload.errorByModelDiagnosis) || !payload.errorByModelDiagnosis.length) {
    throw new Error('Incomplete per-diagnosis error breakdown.');
  }
  for (const row of payload.errorByModelDiagnosis) {
    if (!row || !models.has(row.model) || !diagnoses.has(row.gt_parent) ||
        !Number.isSafeInteger(row.count) || row.count < 0) {
      throw new Error('Invalid per-diagnosis error row.');
    }
  }

  return true;
}
