# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Only verified administrators (`request.auth.token.email_verified == true` and either the bootstrapped owner email `hossainnaim171@gmail.com` or an existing `/admins/{uid}` allowlist document) may create, update, or delete portfolio content (`profile`, `skills`, `projects`, `research`, `blogs`, `education`, `certificates`, `settings`).
2. Public visitors may only read published portfolio items (`published == true`, or `status == 'published'` for blog articles). Unpublished drafts, private `messages`, `analytics`, `users`, and `admins` are never readable by the public.
3. Public contact submissions (`messages`) are write-only (`create`) for visitors with strict field allowlists, type checks, size caps, `read == false`, and `createdAt == request.time`. Only admins can read, update `read` state, or delete messages.
4. Visitor analytics (`analytics`) are append-only (`create`) with strict event type enum validation, `timestamp == request.time`, and zero PII fields. Visitors cannot read, update, or delete analytics events, nor write arbitrary aggregate totals.
5. `createdAt` is immutable on all collections and timestamps must match `request.time`.
6. Document IDs on single-document operations must match `^[a-zA-Z0-9_-]+$` and be <= 128 characters.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Draft Read**: Unauthenticated `get(/blogs/draft-1)` where `status == 'draft'`.
2. **Unauthenticated Message Read**: Unauthenticated `list(/messages)` or `get(/messages/msg-1)`.
3. **Unauthenticated Analytics Scrape**: Unauthenticated `list(/analytics)` or `get(/analytics/evt-1)`.
4. **Shadow Field Injection on Contact Form**: Public `create(/messages/msg-1)` with `{ name, email, subject, message, read: false, createdAt: serverTimestamp(), isAdmin: true }`.
5. **Pre-Marked Read Flag on Contact Form**: Public `create(/messages/msg-1)` with `read: true`.
6. **Spoofed Past Timestamp on Contact Form**: Public `create(/messages/msg-1)` with client-forged `createdAt: "2020-01-01T00:00:00Z"`.
7. **Analytics Metric Forgery**: Public `create(/analytics/evt-1)` with `{ eventType: 'page_view', totalVisits: 999999 }`.
8. **Analytics Update Tampering**: Public or non-admin `update(/analytics/evt-1)` modifying `eventType`.
9. **Privilege Escalation via Self-Admin Write**: Non-admin user `create(/admins/{uid})` with `{ uid, email, role: 'admin', createdAt: serverTimestamp() }`.
10. **Unverified Email Admin Spoof**: Authenticated user with `email: 'hossainnaim171@gmail.com'` and `email_verified: false` attempting `create(/projects/p1)`.
11. **Oversized Document ID Poisoning**: Attempting `create(/messages/<200-char-id>)` or `create(/messages/bad$id)`.
12. **Immutable Timestamp Tampering**: Admin or user `update(/projects/p1)` attempting to change `createdAt` to a new value.
