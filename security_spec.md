# FitFrame Security Specification (Phase 0)

## 1. Data Invariants
- Every `users/{userId}` document belongs exclusively to `request.auth.uid == userId`, contains verified email metadata (`request.auth.token.email_verified == true`), and cannot be read or written by any other user.
- Every `articles/{articleId}` document must have an `ownerId` strictly matching `request.auth.uid` on create, immutable `ownerId` and `createdAt` on update, server-enforced `request.time` timestamps, and strict length/type bounds matching `firebase-blueprint.json`.
- Document IDs (`userId`, `articleId`) must match `^[a-zA-Z0-9_\-]+$` with max length 128 characters.
- List queries on `/articles` must strictly filter by `resource.data.ownerId == request.auth.uid`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/uid123`.
2. Unauthenticated write to `/articles/art1`.
3. Spoofed `ownerId`: user A creating `/articles/art2` with `ownerId: "userB"`.
4. Unverified email write (`email_verified: false`) to `/articles/art3`.
5. Shadow field injection on create (`isAdmin: true` ghost key in `/users/uidA` or `/articles/art4`).
6. Shadow field injection on update (mutating `originalText` or `ownerId` during article edit update).
7. Oversized ID poisoning (`articleId` > 128 chars or invalid characters like `../bad`).
8. Client-forged timestamp (`createdAt` != `request.time` on create or `updatedAt` != `request.time` on update).
9. Cross-user list query (`/articles` without `where('ownerId', '==', auth.uid)`).
10. Cross-user get/delete of `/articles/artOwnedByUserB`.
11. Invalid `status` enum (`status: "bypassed"`) or out-of-range `targetWords` (`targetWords: 999999`).
12. Empty or non-string `editedParagraphs` array (`editedParagraphs: []` or `editedParagraphs: [123]`).
