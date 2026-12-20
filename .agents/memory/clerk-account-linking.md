---
name: Clerk account linking
description: The chosen account-linking behavior for replacing local username/password authentication with Clerk.
---

When migrating BondedAscent's local accounts to Clerk, preserve existing PostgreSQL app profiles and the relationships and feature data attached to them. Require each returning user to sign in to Clerk and verify their existing username and password once before attaching the Clerk identity. Clerk owns future sign-ins; the application database remains the source for roles and app-specific profile data.

**Why:** The user selected profile linking so existing accounts retain their relationship data. Existing local passwords use scrypt and cannot be directly reused by Clerk; email is optional, so matching on email alone is not reliable.

**How to apply:** Never auto-link a legacy account using an unverified username or email. Require an authenticated Clerk session plus verification against the stored local password hash before binding the Clerk user ID.
