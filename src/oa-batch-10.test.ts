import { expect, it } from 'vitest';
import batch from '../data/oa-ques/candidate-placement-reports-batch-10.json';

it('pins batch 10 to five distinct candidate reports', () => {
  expect(batch.records).toHaveLength(5);
  expect(batch.records.map(row => row.company).sort()).toEqual([
    'Arista Networks', 'Flipkart', 'Intuit', 'PayPal', 'Salesforce'
  ]);
  expect(new Set(batch.records.map(row => row.sourceUrl)).size).toBe(5);
  for (const row of batch.records) {
    expect(row.id).toMatch(/^OA-CRX-/);
    expect(row.sourceType).toBe('candidate_reported_actual_oa');
    expect(row.verificationStatus).toBe('verified');
    expect(row.sourceUrl).toMatch(/^https:\/\/www\.geeksforgeeks\.org\/interview-experiences\//);
    expect(['Easy', 'Medium', 'Hard']).toContain(row.difficulty);
    expect(row.statement).toContain('Reconstructed from the candidate report.');
    expect(row.evidenceNote).toBeTruthy();
  }
});
