import { expect, it } from 'vitest';
import batch from '../data/oa-ques/candidate-placement-reports-batch-12.json';
import registry from '../research/oa-batch-12.json';

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
type Row = { id: string; title: string; statement: string | null; verificationStatus: string };
const files = import.meta.glob('../data/oa-ques/**/*.json', { eager: true, import: 'default' }) as Record<string, { records: Row[] }>;
const records = Object.values(files).flatMap(file => file.records);

it('pins the independent OA batches and registry decisions', () => {
  // Other PRs can be reviewed and merged in any order.
  for (const [number, size] of Object.entries({ '08': 4, '09': 2, '10': 5, '11': 0, '12': 1 })) {
    const file = files[`../data/oa-ques/candidate-placement-reports-batch-${number}.json`];
    if (file) expect(file.records).toHaveLength(size);
  }
  expect(batch.records.map(row => row.id)).toEqual(['OA-CRX-AMAZON-PREFIX-ZEROS']);
  expect(registry.candidates.filter(item => item.decision === 'pending_review')).toHaveLength(4);
  expect(registry.candidates.filter(item => item.decision === 'excluded')).toHaveLength(2);
});

it('keeps research-only tasks out of the catalogue', () => {
  const held = registry.candidates.filter(item => item.decision !== 'verified');
  expect(held.filter(item => item.id).map(item => item.id).sort()).toEqual([
    'OA-CRX-AMAZON-GRID-COVERAGE',
    'OA-CRX-UBER-DYNAMIC-DIFFERENCE'
  ]);
  for (const item of held) {
    expect(records.some(row => (item.id && row.id === item.id) ||
      row.statement?.includes(item.question))).toBe(false);
  }
});

it('publishes exactly the verified registry rows with distinct titles and statements', () => {
  const approved = registry.candidates.filter(item => item.decision === 'verified');
  expect(approved.map(item => item.id)).toEqual(batch.records.map(row => row.id));
  for (const row of batch.records) {
    expect(row.id).toMatch(/^OA-CRX-[A-Z0-9-]+$/);
    expect(row.verificationStatus).toBe('verified');
    expect(row.sourceType).toBe('candidate_reported_actual_oa');
    expect(row.sourceUrl).toMatch(/^https:\/\//);
    expect(row.assessmentType).toMatch(/online/i);
    expect(['Easy', 'Medium', 'Hard']).toContain(row.difficulty);
    expect(row.durationMinutes === null || row.durationMinutes > 0).toBe(true);
    const item = approved.find(entry => entry.id === row.id)!;
    expect(item.company).toBe(row.company);
    expect(item.sourceUrl).toBe(row.sourceUrl);
    expect(row.statement).toContain(item.question);
    expect(row.evidenceNote).toContain(item.missing);
    expect(row.evidenceNote).toContain(item.evidence);
    expect(records.filter(other => normalize(other.title) === normalize(row.title))).toHaveLength(1);
    expect(records.filter(other => normalize(other.statement ?? '') === normalize(row.statement))).toHaveLength(1);
  }
});
