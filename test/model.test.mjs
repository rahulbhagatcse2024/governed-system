import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectTree, checkpoints, lockedBy } from '../src/model.js';
test('review outcomes link to the original change and keep pending requests separate', async () => {
  const { reviewHistory } = await import('../src/model.js');
  const events = [
    { seq: 1, request: 'a', code: 'APPROVAL_REQUIRED', diff: 'before', reason: 'Price' },
    { seq: 2, request: 'a', code: 'APPROVED' },
    { seq: 3, request: 'a', code: 'ACCEPTED' },
    { seq: 4, request: 'b', code: 'APPROVAL_REQUIRED' },
    { seq: 5, request: 'b', code: 'DECLINED' },
    { seq: 6, request: 'c', code: 'APPROVAL_REQUIRED' },
  ];
  const rows = reviewHistory({ events, reviews: [events[5]] });
  assert.deepEqual(
    rows.map((r) => r.outcome),
    ['Declined', 'Accepted'],
  );
  assert.equal(rows[1].diff, 'before');
});
test('lock inheritance respects whole folders and policy', () => {
  const rows = projectTree(
    [
      { path: 'gad/src/code.py', access: 'review' },
      { path: 'gad/src1/types.json', access: 'immutable' },
    ],
    [{ path: 'gad/src', kind: 'folder' }],
  );
  assert.equal(rows[0].access, 'mixed');
  assert.equal(rows[2].lock.path, 'gad/src');
  assert.equal(rows[4].lock, undefined);
  assert.equal(lockedBy('gad/src/a', [{ path: 'gad/src', kind: 'file' }]), undefined);
});
test('Git commits are distinguished from accepted and saved checkpoints', () => {
  const list = checkpoints({
    events: [{ code: 'BASELINE', checkpoint: 'a', at: '2026-12-01' }],
    saved: [{ checkpoint: 'a', at: '2026-12-02' }],
    timeline: [{ stage: 'baseline', oid: 'a' }],
    commits: [{ oid: 'b', at: '2026-11-01' }],
  });
  assert.deepEqual(
    list.map((x) => x.type),
    ['Saved', 'Verified', 'Commit'],
  );
});
