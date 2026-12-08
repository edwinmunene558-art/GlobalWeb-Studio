# GlobalWeb Studio Security Specification

## 1. Data Invariants
1. Public `settings/public` is read-only for visitors and writable only by verified admins.
2. User profiles in `/users/{userId}` contain PII (`email`) and are readable/writable only by the owning verified user or verified admin; non-admins can never assign themselves `role: "admin"`.
3. Gallery projects in `/projects/{projectId}` never store unmasked private URLs; unpublished drafts are hidden from public `list` queries (`resource.data.published == true || isAdmin()`).
4. Private unmasked URLs live exclusively in `/projects/{projectId}/private/{docId}` and require verified admin authentication (`isAdmin()`) with parent existence verified (`exists(/databases/$(database)/documents/projects/$(projectId))`).
5. Enquiries in `/enquiries/{enquiryId}` allow validated creation with `status == 'new'` and bounded field lengths, while `get`/`list` are strictly isolated to verified admins or the verified creator (`resource.data.userId == request.auth.uid`).
6. AI agent logs in `/agentLogs/{logId}` require verified sign-in, enforce `userId == request.auth.uid` on creation, and restrict reads to the owner or verified admin.

## 2. Dirty Dozen Adversarial Payloads
1. Unverified email spoofing admin email (`email: "edwinmunene558@gmail.com", email_verified: false`) writing to `/settings/public` -> `PERMISSION_DENIED`.
2. Client user registering `/users/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`.
3. Client user updating `/users/{uid}` with shadow field `isVerified: true` -> `PERMISSION_DENIED`.
4. Non-owner reading `/users/{otherUid}` -> `PERMISSION_DENIED`.
5. Public user listing unpublished `/projects` without `published == true` filter -> `PERMISSION_DENIED`.
6. Non-admin reading `/projects/{id}/private/access` to scrape private URLs -> `PERMISSION_DENIED`.
7. Admin creating `/projects/{missingId}/private/access` for non-existent parent project -> `PERMISSION_DENIED`.
8. Unauthenticated user listing `/enquiries` -> `PERMISSION_DENIED`.
9. Guest submitting `/enquiries` with forged `status: "quoted"` -> `PERMISSION_DENIED`.
10. Guest submitting `/enquiries` with 5KB `message` exceeding `2000` chars -> `PERMISSION_DENIED`.
11. User injecting 1.5KB junk ID into `/agentLogs/{junkId}` -> `PERMISSION_DENIED`.
12. User creating `/agentLogs/{id}` with `userId` spoofed to another user's UID -> `PERMISSION_DENIED`.
