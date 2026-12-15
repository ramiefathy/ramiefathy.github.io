import type { MindMapDataset } from './types';

// One table supplies the stage groups used throughout the MF/SS module.
// Keep the imported JSON immutable even if the loader cache is cleared.
export function withCtclStageDetails(source: MindMapDataset): MindMapDataset {
  const dataset = structuredClone(source);
  const { diagrams, comparisons } = dataset.manifest;
  const matrix = diagrams?.find(d => d.id === 'mf-ss-tnmb');
  const treatment = diagrams?.find(d => d.id === 'ctcl-treatment-swimlane');
  const nodes = comparisons?.find(c => c.id === 'mf-vs-ss-vs-cd30-cmp')
    ?.features.find(f => f.id === 'adenopathy');
  const atlas = dataset.tabs.staging;
  if (matrix?.type !== 'swimlane' || treatment?.type !== 'swimlane' || !nodes || !atlas?.tooltip) {
    throw new Error('Incomplete MF/SS staging references');
  }

  const definitions = new Map(atlas.children?.flatMap(section =>
    (section.children ?? []).map(node => [node.id.toUpperCase(), node.tooltip?.markdown] as const)
  ));
  const { lanes, rows } = matrix.data;
  const summaries = new Map(rows.map(row => {
    const categories = lanes.map(({ id }) => {
      const cell = row.cells[id];
      cell.detail = cell.text.split(', ').map(code => {
        const definition = definitions.get(code);
        if (!definition || !code.startsWith(id)) throw new Error(`Missing MF/SS definition for ${id} ${code}`);
        return `<p><strong>${code}</strong> ${definition}</p>`;
      }).join('');
      return cell.text.replaceAll(', ', '/');
    });
    return [row.id, `${row.name} · ${categories.join(' ')}`] as const;
  }));

  atlas.tooltip.markdown += '\n\n' + [...summaries.values()].join('\n\n');
  const n3 = rows.filter(row => row.cells.N.text.split(', ').includes('N3'));
  nodes.values.mf += ' With N3, ' + n3.map(row =>
    `${row.cells.M.text} corresponds to ${row.name}`).join(' and ') + '.';

  // Skin-directed therapy for early MF includes IIA. Keep it separate
  // from the IIB tumor-stage pathway, even though both begin with II.
  const groups: Record<string, string[]> = {
    'early-mf': ['IA', 'IB', 'IIA'],
    'stage-iib': ['IIB'],
    'stage-iii': ['IIIA', 'IIIB'],
    'stage-iv': ['IVA1', 'IVA2', 'IVB'],
  };
  for (const row of treatment.data.rows) {
    if (row.id === 'monitoring') continue;
    const matching = groups[row.id]?.map(id => summaries.get(id));
    if (!matching?.length || matching.some(s => !s)) throw new Error(`Missing stage group for ${row.id}`);
    for (const cell of Object.values(row.cells)) {
      cell.detail = `<p>${matching.join('<br>')}</p>` + (cell.detail ?? cell.text);
    }
  }
  return dataset;
}
