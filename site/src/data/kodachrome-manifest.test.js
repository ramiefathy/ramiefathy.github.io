import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve('public/apps/dermpath-kodachromes');
const load = (file) => readFileSync(resolve(root, file), 'utf8');
const { assets } = JSON.parse(load('asset-manifest.json'));
const records = Object.values(assets);

describe('Kodachrome image provenance', () => {
  it('maps every file to its actual served bytes and a searchable attribution', () => {
    const ledger = load('ATTRIBUTION.md');
    const deck = load('index.html');
    const paths = readdirSync(resolve(root, 'assets'), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => resolve(entry.parentPath, entry.name)).sort();
    expect(records.map((row) => resolve(root, row.file)).sort()).toEqual(paths);
    expect(records).toHaveLength(423);
    for (const row of records) {
      const digest = createHash('sha256').update(readFileSync(resolve(root, row.file))).digest('hex');
      expect(row.servedSha256, row.file).toBe(digest);
      expect(ledger.includes(row.servedSha256), row.file).toBe(true);
      expect(ledger.includes(row.recordedSha256), row.id).toBe(true);
      expect(row.inDeck, row.id).toBe(deck.includes(row.file));
      if (row.originalStatus === 'unavailable') expect(row.originalSha256).toBeNull();
      else expect(row.originalSha256).toMatch(/^[0-9a-f]{64}$/);
    }
  }, 15000);

  it('separates review topics from source diagnoses and flags matching images in both directions', () => {
    const review = records.filter((row) => row.set === 'review');
    expect(review).toHaveLength(67);
    expect(review.every((row) => ['pending', 'mismatch'].includes(row.reviewStatus))).toBe(true);
    expect(assets['mcq-sec01-01']).toMatchObject({
      reviewStatus: 'mismatch', doi: '10.3390/dermatopathology9030032', figure: '2',
      sourceDiagnosis: 'Genital folliculosebaceous cystic hamartoma'
    });
    for (const [a, b] of [['app-plate-098', 'mcq-sec01-02'], ['mcq-final-18', 'mcq-sec14-02']]) {
      expect(assets[a].reuse).toContainEqual(expect.objectContaining({ id: b, kind: 'near-duplicate' }));
      expect(assets[a].servedSha256).not.toBe(assets[b].servedSha256);
    }
    for (const row of records) {
      for (const link of row.reuse) {
        expect(assets[link.id].reuse).toContainEqual({ ...link, id: row.id });
        if (link.kind === 'near-duplicate') expect(link.correlation).toBeGreaterThanOrEqual(0.97);
      }
    }
  });
});
