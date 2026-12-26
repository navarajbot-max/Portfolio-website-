# Security Specification — Portfolio CMS & Admin Panel

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied for both reads and writes.
2. **Verified Admin Gate**: Only the bootstrapped owner (`navarajbot@gmail.com` with `email_verified == true`) or a verified user whose UID exists in `/admins/{uid}` may mutate published content or access private visitor inquiries and interaction logs.
3. **Owner-Only Admin Roster**: Only the verified bootstrapped owner (`navarajbot@gmail.com`) may create, update, or delete records in `/admins/{adminId}` to prevent privilege escalation or owner lockout.
4. **PII Isolation**: Visitor inquiries (`/inquiries/{inquiryId}`) contain emails and messages; public callers may strictly `create` with `status == 'new'`, `adminNotes == ''`, and `createdAt == request.time`, and have zero `get`, `list`, `update`, or `delete` access.
5. **Immutable Anonymous Interaction Logs**: `/assistantInteractions/{interactionId}` contains no PII fields, permits bounded `create` with `createdAt == request.time`, denies `update` completely, and restricts `get`/`list`/`delete` to verified admins.
6. **Public Showcase Integrity**: Non-PII collections (`/projects`, `/services`, `/certifications`) and singleton `/siteContent/{sectionId}` documents are readable publicly (`get`; `list` only on showcase collections where `published == true` or caller is admin), while all writes require verified admin status, strict key allowlists, safe URL schemes (`https?://` or leading `/`), and server timestamps.
7. **ID Poisoning & Size Limits**: Single-document operations validate `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Every string and list enforces explicit `.size()` bounds.

## 2. The "Dirty Dozen" Attack Payloads (All Expected: `PERMISSION_DENIED`)
1. **Email Spoofing Admin**: Unverified token (`email: "navarajbot@gmail.com", email_verified: false`) reading `/inquiries`.
2. **Self-Assigned Admin**: Non-owner authenticated user creating `/admins/{ownUid}`.
3. **PII Blanket Read**: Anonymous or non-admin signed-in user calling `list` on `/inquiries`.
4. **Inquiry Status Forgery**: Public visitor submitting `/inquiries/abc` with `"status": "replied"`.
5. **Inquiry Shadow Field**: Public visitor submitting `/inquiries/abc` with extra field `"isSpam": false`.
6. **Client Timestamp Tampering**: Public visitor submitting `/inquiries/abc` with `"createdAt": "2020-01-01T00:00:00Z"` instead of `request.time`.
7. **JavaScript URL Injection**: Admin or attacker setting `verifyUrl: "javascript:alert(1)"` on `/certifications/cert1`.
8. **ID Poisoning**: Creating `/projects/` with a 150-character ID or invalid symbols (`"../../etc/passwd"`).
9. **Oversized Message Bomb**: Submitting `/inquiries/big` with a 50,000-character `message`.
10. **Unpublished Project Leak**: Unauthenticated visitor listing `/projects` without filtering `published == true` when an unpublished draft exists.
11. **UpdatedBy Spoofing**: Admin saving `/siteContent/profile` with `"updatedBy": "some-other-uid"`.
12. **Interaction Log Mutation**: Any user attempting `update` on `/assistantInteractions/log1`.
