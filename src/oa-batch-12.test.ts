import { expect, it } from 'vitest';
import batch from '../data/oa-ques/candidate-placement-reports-batch-12.json';
import registry from '../research/oa-batch-12.json';

type Row = { id: string; title: string; statement: string | null; verificationStatus: string };
const files = import.meta.glob('../data/oa-ques/**/*.json', { eager: true, import: 'default' }) as Record<string, { records: Row[] }>;
const records = Object.values(files).flatMap(file => file.records);

it('pins the independent OA batches and registry decisions', () => {
  // Other PRs can be reviewed and merged in any order.
  for (const [number, size] of Object.entries({ '08': 4, '09': 2, '10': 5, '11': 0, '12': 0 })) {
    const file = files[`../data/oa-ques/candidate-placement-reports-batch-${number}.json`];
    if (file) expect(file.records).toHaveLength(size);
  }
  expect(batch.records).toEqual([]);
  expect(registry.candidates.filter(item => item.decision === 'pending_review')).toHaveLength(0);
  expect(registry.candidates.filter(item => item.decision === 'excluded')).toHaveLength(7);
});

it('keeps every pending or excluded task out of the catalogue', () => {
  const held = registry.candidates.filter(item => item.decision !== 'verified');
  expect(held.filter(item => item.id).map(item => item.id).sort()).toEqual([
    'OA-CRX-AMAZON-GRID-COVERAGE',
    'OA-CRX-AMAZON-PREFIX-ZEROS',
    'OA-CRX-UBER-DYNAMIC-DIFFERENCE'
  ]);
  for (const item of held) {
    expect(records.some(row => (item.id && row.id === item.id) ||
      row.statement?.includes(item.question))).toBe(false);
  }
});

it('publishes no questions from Batch 12', () => {
  expect(registry.candidates.filter(item => item.decision === 'verified')).toEqual([]);
  expect(batch.records).toEqual([]);
});
