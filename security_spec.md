# Geo Master Firestore Security Specification

## 1. Data Invariants
1. User PII (`email`, preferences) is strictly isolated inside `users/{userId}/private/info` and readable/writable only by the owning user or verified admin.
2. Self-registration in `users/{userId}` can assign `role: 'student'` or `'teacher'`, never `'admin'` unless verified against `/admins/{uid}` or verified admin email (`email_verified == true`).
3. Classroom sub-resources (`members`, `submissions`) validate parent classroom/assignment existence and ownership using `get()`/`exists()`.
4. Custom questions enforce strict schema limits (`options.size() == 4`, `correctIndex in [0..3]`, bounded prompt/explanation sizes).
5. `geoBattles/{roomId}` enforces Terminal State Locking once `status == 'finished'` (except admin override) and allows updates only through explicit Join and Progress action branches.
6. Audit logs are append-only (`update` and `delete` denied), readable only by verified admins.
7. All timestamps on create/update must equal `request.time`.

## 2. Dirty Dozen Attack Payloads (All MUST Yield PERMISSION_DENIED)
1. **Privilege Escalation**: Creating `users/{uid}` with `role: "admin"` as a normal user.
2. **Ghost/Shadow Field Injection**: Updating `leaderboardEntries/{uid}` with `isVerified: true`.
3. **PII Leak**: Non-owner attempting `get` on `users/{otherUid}/private/info`.
4. **Email Spoofing**: Token claiming admin email with `email_verified: false`.
5. **ID Poisoning**: Creating document with 200-char or symbol-injected ID (`../../etc`).
6. **Immutability Tamper**: Modifying `teacherId` or `createdAt` on an existing classroom.
7. **Timestamp Forgery**: Sending a future client-supplied timestamp instead of `serverTimestamp()`.
8. **Orphaned Submission**: Submitting to `/assignments/nonexistent/submissions/{uid}`.
9. **Terminal State Reopen**: Updating a `geoBattles` document after `status == 'finished'`.
10. **Array Overflow / Type Poisoning**: Pushing 50 elements or non-string items into `customQuestions.options`.
11. **Unauthorized List Scraping**: Listing `auditLogs` or `users` as a non-admin student.
12. **Audit Log Deletion**: Attempting `delete` on `/auditLogs/{logId}` by any non-admin or regular user.
