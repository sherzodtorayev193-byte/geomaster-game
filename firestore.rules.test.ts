// Verification specification for Firestore Security Rules (Dirty Dozen assertions)
export const DIRTY_DOZEN_SECURITY_CASES = [
  { name: 'Privilege escalation role=admin on signup', path: '/users/u1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field on leaderboard update', path: '/leaderboardEntries/u1', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user PII private doc read', path: '/users/u2/private/info', op: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified admin email spoof', path: '/announcements/a1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized invalid document ID (>128 chars)', path: `/classrooms/${'a'.repeat(160)}`, op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Immutable teacherId overwrite', path: '/classrooms/c1', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Client-forged createdAt timestamp', path: '/classrooms/c1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Orphaned submission to missing assignment', path: '/assignments/missing/submissions/u1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Modify finished geoBattle terminal state', path: '/geoBattles/r1', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Invalid options array length in customQuestion', path: '/customQuestions/q1', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin list on auditLogs', path: '/auditLogs', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin delete on auditLogs', path: '/auditLogs/log1', op: 'delete', expected: 'PERMISSION_DENIED' },
] as const;
