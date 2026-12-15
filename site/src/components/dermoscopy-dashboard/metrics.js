// Exact label matches come from the raw confusion matrix. The benchmark separately
// scores a prespecified exception, so the diagonal is not the scored numerator.
export function diagnosisCounts(data, selectedModels) {
  const selected = new Set(selectedModels);
  const totals = new Map(data.diagnoses.map((diagnosis) => [diagnosis, { diagnosis, n: 0, scored: 0, exact: 0 }]));
  for (const row of data.modelDiagCounts) {
    if (!selected.has(row.model)) continue;
    const tally = totals.get(row.diagnosis);
    tally.n += row.n_trials;
    tally.scored += row.correct;
  }
  for (const row of data.confusionByModel) {
    if (selected.has(row.model) && row.gt_parent === row.pred_parent) totals.get(row.gt_parent).exact += row.count;
  }
  return [...totals.values()];
}

export function binaryCounts(data, selectedModels) {
  const selected = new Set(selectedModels);
  const malignant = new Set(data.diagnosisSummary.filter((row) => row.is_malignant).map((row) => row.diagnosis));
  let positive = 0, negative = 0, missed = 0, other = 0, malignantOther = 0, falseAlarms = 0;
  for (const row of data.confusionByModel) {
    if (!selected.has(row.model)) continue;
    const unknown = row.pred_parent === 'other';
    if (unknown) other += row.count;
    if (malignant.has(row.gt_parent)) {
      positive += row.count;
      if (unknown) malignantOther += row.count;
      else if (!malignant.has(row.pred_parent)) missed += row.count;
    } else {
      negative += row.count;
      if (malignant.has(row.pred_parent)) falseAlarms += row.count;
    }
  }
  const fn = missed + malignantOther;
  return { positive, negative, missed, other, malignantOther, falseAlarms, fn, tp: positive - fn };
}

// A filtered row only exposes fields available for that denominator.
export function comparisonRows(data, selectedModels, { arm = 'all', diagnosis = 'all' } = {}) {
  const selected = new Set(selectedModels);
  return data.modelSummary.filter((m) => selected.has(m.model)).map((m) => {
    const identity = { model: m.model, provider: m.provider };
    if (arm !== 'all') {
      const row = data.modelArmTradeoffs.find((x) => x.model === m.model && Number(x.arm) === Number(arm));
      return { ...identity, ...row, exact: row.strict_correct ?? null };
    }
    const diagnoses = diagnosisCounts(data, [m.model]);
    if (diagnosis !== 'all') {
      const row = data.modelDiagCounts.find((x) => x.model === m.model && x.key === diagnosis);
      return { ...identity, ...row, exact: diagnoses.find((x) => x.diagnosis === row.diagnosis).exact };
    }
    return { ...m, exact: diagnoses.reduce((sum, x) => sum + x.exact, 0) };
  });
}
