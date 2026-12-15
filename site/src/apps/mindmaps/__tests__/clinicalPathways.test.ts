import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getMindMapDataset } from '../dataLoader';

const ctcl = getMindMapDataset('ctcl')!;
const diagrams = ctcl.manifest.diagrams!;
const matrix = diagrams.find(d => d.id === 'mf-ss-tnmb');
if (matrix?.type !== 'swimlane') throw new Error('Missing MF/SS matrix');
const { rows } = matrix.data;

function matchingRows(T: string, N: string, M: string, B: string) {
  return rows.filter(row => Object.entries({ T, N, M, B }).every(([key, code]) =>
    row.cells[key].text.split(', ').includes(code)
  )).map(row => row.id);
}

// Independent test oracle for Table 6, doi:10.1002/hem3.70505.
function expectedGroup(T: string, N: string, M: string, B: string) {
  if (M === 'M1') return 'IVB';
  if (N === 'N3') return 'IVA2';
  if (B === 'B2') return 'IVA1';
  if (T === 'T4') return B === 'B1' ? 'IIIB' : 'IIIA';
  if (T === 'T3') return 'IIB';
  if (N !== 'N0') return 'IIA';
  return T === 'T1' ? 'IA' : 'IB';
}

describe('MF/SS reference', () => {
  it('maps every fully specified combination to exactly one correct group', () => {
    let checked = 0;
    for (const T of ['T1', 'T2', 'T3', 'T4']) {
      for (const N of ['N0', 'N1', 'N2', 'N3']) {
        for (const M of ['M0', 'M1']) {
          for (const B of ['B0', 'B1', 'B2']) {
            expect(matchingRows(T, N, M, B), [T, N, M, B].join(' ')).toEqual([expectedGroup(T, N, M, B)]);
            checked++;
          }
        }
      }
    }
    expect(checked).toBe(96);
  });

  it('keeps the legacy page linked to the same staging table and definitions', () => {
    const dir = 'public/apps/MindMaps/CTCL/';
    const html = readFileSync(dir + 'CTCLMindMaps.html', 'utf8');
    const js = readFileSync(dir + 'js/data.js', 'utf8');
    expect(html).toContain('/apps/mindmaps/ctcl/#staging:staging-root');
    const legacy = new Function(js + '\nreturn mindMapData;')();
    const definitions = ctcl.tabs.staging.children!.flatMap(section => section.children ?? []);
    for (const id of ['t3', 'b0', 'b1', 'b2']) {
      const text = definitions.find(node => node.id === id)!.tooltip!.markdown;
      expect(JSON.stringify(legacy.staging)).toContain(text);
    }
    expect(js).not.toMatch(/FDA-approved first-line|Stage III \(Erythroderma\) & Sézary/);
  });

  it('does not silently fill in unassessed categories', () => {
    expect(matchingRows('Tx', 'N0', 'M0', 'B0')).toEqual([]);
    expect(matchingRows('T3', 'Nx', 'M0', 'B0')).toEqual([]);
    expect(matchingRows('T3', 'N2', 'Mx', 'B0')).toEqual([]);
    expect(matchingRows('T4', 'N3', 'M1', 'Bx')).toEqual([]);
    expect(matrix.subtitle).toContain('unknown');
  });

  it('shares definitions and stage groups across views without equating B2 with Sézary syndrome', () => {
    expect(rows.find(r => r.id === 'IIB')!.cells.T.detail).toContain('≥1 cm in diameter');
    expect(rows.find(r => r.id === 'IVA1')!.cells.B.detail).toContain('B2 alone does not establish');
    const atlas = ctcl.tabs.staging.tooltip!.markdown;
    const treatment = diagrams.find(d => d.id === 'ctcl-treatment-swimlane');
    if (treatment?.type !== 'swimlane') throw new Error('Missing treatment reference');
    for (const { name } of rows) {
      expect(atlas).toContain(name + ' · ');
      expect(treatment.data.rows.filter(r => Object.values(r.cells)
        .every(cell => cell.detail?.includes(name + ' · ')))).toHaveLength(1);
    }
    const nodes = ctcl.manifest.comparisons!.flatMap(c => c.features).find(f => f.id === 'adenopathy');
    expect(nodes!.values.mf).toContain('M0 corresponds to Stage IVA2 and M1 corresponds to Stage IVB');
  });
});

function pathway(topic: string, id: string) {
  const diagram = getMindMapDataset(topic)?.manifest.diagrams?.find(d => d.id === id);
  if (diagram?.type !== 'decision-tree') throw new Error('Missing decision tree');
  return { start: diagram.data.start, steps: Object.fromEntries(diagram.data.steps.map(step => [step.id, step])) };
}

it('screens for pregnancy before severity, including severe or uncertain presentations', () => {
  const { start, steps } = pathway('acne', 'acne-treatment-dt');
  expect(steps[start].prompt).toMatch(/pregnant/i);
  const yes = steps[start].branches!.find(branch => branch.label.includes('uncertain'))!;
  const terminals = steps[yes.nextStepId].branches!.map(branch => steps[branch.nextStepId]);
  expect(terminals.map(step => step.id)).toEqual(['preg-referral', 'preg-safe']);
  expect(terminals.every(step => step.type === 'terminal' && step.detail?.includes('Avoid retinoids'))).toBe(true);
  expect(steps.isotretinoin.detail).toContain('contraindicated in pregnancy');
});

it('distinguishes histology from DIF lesion selection and evaluates systemic findings', () => {
  const { steps } = pathway('vasculitis-purpura', 'cutaneous-vasculitis-purpura-dt');
  expect(steps.vasculitis.prompt).toContain('two biopsies');
  const samples = steps.vasculitis.branches!.map(branch => steps[branch.nextStepId]);
  expect(samples[0].prompt).toMatch(/H&E.*papule.*24–48/);
  expect(samples[1].prompt).toMatch(/DIF.*partially blanchable macule.*8–24/);
  expect(samples.every(step => step.branches![0].nextStepId === 'screen')).toBe(true);
});
