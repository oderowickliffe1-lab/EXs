# Security Specification - EX's App Security

This document outlines the zero-trust data invariants, defensive rules structure, and penetration security specs designed to protect user private stalking telemetry, onboarding config profiles, and feed posts.

## 1. Zero-Trust Data Invariants

- **Ownership Locking**: A user can only access, modify, or create information under their own `/users/{userId}` structure. All operations must verify `request.auth.uid == userId`.
- **Relational Integrity**: Stalker metrics and feed posts residing inside `/users/{userId}/...` are bound to that authenticated user.
- **Verification Requirement**: Writes are capped exclusively to authenticated and verified users if email verification constraint is enabled, or standard active auth tokens.
- **Immutable Fields**: `createdAt`, `userId`, or core `id` field values must not be mutated once written.
- **Defensive ID Hardening**: Any ID used as a document or subcollection path must match string length boundaries ($<= 128$ characters) and standard alphanumeric patterns.

## 2. The "Dirty Dozen" Threat Payloads

The following malicious payloads will be intercepted and strictly denied:

1. **Owner Impersonation**: Attacker `uid_bad` writes to `/users/uid_good` profile data.
2. **Ghost Field Injection**: Attacker injects metadata flag `isAdmin: true` into a profile write.
3. **ID Poisoning**: A user tries to create an onboarding config or stalker post with a mutated, bloated, or non-alphanumeric document ID path.
4. **Denial of Wallet (Payload Bloat)**: Injecting 1MB of text into biography or story watch timeline details.
5. **PII Blanket Leak**: Guest attempt to fetch all profiles with unchecked query list parameters.
6. **Timeline Spoofing**: Attacker forces custom fake client times instead of server time `request.time`.
7. **Score Bypass**: Setting arbitrary stalk intensity rating out of 100 boundaries.
8. **Reentry Violation**: Writing to status ring indicators with random undefined string structures.
9. **Status Locking Short-circuit**: Attacker overrides finished ex status flags without validation.
10. **State Corruption (Type Mismatch)**: Attempting to supply a string for `relationshipMultiplier` or a boolean for `viewCount`.
11. **Anonymity Scraping**: Attempt to query a different user's stalker logs without their private user authentication.
12. **Bypassing Core Initial Verification**: Unauthenticated users trying to directly trigger edits to feed posts.

## 3. Test Cases (TDD Verification)

We will enforce strict authorization blocks in our rules:
- `/users/{userId}`: `get`, `create`, `update` require `request.auth.uid == userId`.
- `/users/{userId}/stalkers/{stalkerId}`: `read`, `write` require `request.auth.uid == userId`.
- `/users/{userId}/feed/{postId}`: `read`, `write` require `request.auth.uid == userId`.
- `/users/{userId}/onboarding/config`: `read`, `write` require `request.auth.uid == userId`.
