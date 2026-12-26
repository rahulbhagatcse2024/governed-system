export const states = ['Not started', 'In progress', 'Blocked', 'Done'];
export const dateTime = (value) =>
  new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
export const abbreviated = (hash) => hash?.slice(0, 8);
export const pretty = (word) =>
  word === 'json'
    ? 'JSON'
    : word
        ?.toLowerCase()
        .replaceAll('_', ' ')
        .replace(/^./, (letter) => letter.toUpperCase());
export const lockedBy = (path, locks) =>
  locks.find((lock) => lock.path === path) ||
  locks.find((lock) => lock.kind === 'folder' && path.startsWith(lock.path + '/'));
export function projectTree(files, locks) {
  const entries = new Map();
  for (const file of files) {
    const parts = file.path.split('/');
    for (let n = 1; n <= parts.length; n++) {
      const path = parts.slice(0, n).join('/');
      if (n === parts.length)
        entries.set(path, { ...file, name: parts.at(-1), kind: 'file', depth: n - 1 });
      else {
        if (!entries.has(path))
          entries.set(path, {
            path,
            name: parts[n - 1],
            kind: 'folder',
            depth: n - 1,
            total: 0,
            access: file.access,
          });
        const parent = entries.get(path);
        parent.total++;
        if (parent.access !== file.access) parent.access = 'mixed';
      }
    }
  }
  const rows = [...entries.values()];
  for (const row of rows) row.lock = lockedBy(row.path, locks);
  return rows;
}
export function checkpoints(v) {
  const saved = v.saved.map((x) => ({ ...x, type: 'Saved', oid: x.checkpoint }));
  const verified = v.timeline.map((row) => {
    const event = v.events.find(
      (e) => ['ACCEPTED', 'ADOPTED', 'BASELINE'].includes(e.code) && e.checkpoint === row.oid,
    );
    return {
      ...event,
      ...row,
      id: row.oid,
      type: 'Verified',
      title:
        row.stage === 'baseline' ? 'Verified starting point' : pretty(row.stage) + ' checkpoint',
    };
  });
  const git = v.commits.map((c) => ({ ...c, id: c.oid, type: 'Commit' }));
  return [...saved, ...verified, ...git].sort(
    (a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0),
  );
}
export function activity(v) {
  const events = v.events.map((e) => ({
    ...e,
    title: pretty(e.code),
    type: 'Controller',
    id: 'event-' + e.seq,
  }));
  const tasks = v.tasks
    .filter((t) => t.at)
    .map((t) => ({ ...t, type: 'Tracker', title: t.title + ' · ' + t.status }));
  return [
    ...events,
    ...tasks,
    ...v.saved.map((x) => ({ ...x, type: 'Saved' })),
    ...v.commits.map((c) => ({ ...c, type: 'Git', id: c.oid })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function reviewHistory(v) {
  const pending = new Set(v.reviews.map((e) => e.seq));
  const finished = new Map();
  for (const e of v.events) {
    if (
      [
        'APPROVED',
        'DECLINED',
        'ACCEPTED',
        'VALIDATION_FAILED',
        'INTERRUPTED',
        'REVIEW_MISMATCH',
      ].includes(e.code)
    ) {
      finished.set(e.request, e);
    }
  }
  return v.events
    .filter((e) => e.code === 'APPROVAL_REQUIRED' && !pending.has(e.seq))
    .reverse()
    .map((e) => {
      const last = finished.get(e.request);
      return {
        ...e,
        outcome: pretty(last?.code || 'SUPERSEDED'),
        resolved: last?.at,
        title: e.reason || e.request || 'Owner review',
      };
    });
}
