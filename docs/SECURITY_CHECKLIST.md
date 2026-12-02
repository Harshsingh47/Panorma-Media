# SECURITY CHECKLIST — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Authentication & Session Security
- [ ] Passwords hashed with `bcryptjs` (cost >= 12) or Argon2id; never logged or returned in API responses.
- [ ] JWT/session tokens signed with >= 256-bit `AUTH_SECRET` from environment variables.
- [ ] Session cookies configured with `HttpOnly`, `SameSite=Lax`, `Secure` (in production HTTPS), and explicit expiry.
- [ ] Email verification and password reset tokens stored as SHA-256 hashes with short TTL and single-use invalidation.
- [ ] Brute-force login & registration endpoints protected by rate limiting.

## 2. Role-Based Access Control (RBAC)
- [ ] Every protected route handler validates session + required role server-side (never rely solely on UI hiding).
- [ ] Station owners verified against `station_managers` for the target `stationId` on every read/write/delete mutation.
- [ ] Station owners explicitly blocked from modifying `status = APPROVED`, `isFeatured`, `isVerified`, or platform-managed campaigns.
- [ ] Advertisers scoped strictly to their own `advertiserId` campaigns and analytics.
- [ ] Admin endpoints isolated under `/api/admin/*` and guarded by `role === 'ADMIN'`.

## 3. SSRF Protection (Stream URL Testing & Discovery)
- [ ] Strictly allow `http:` and `https:` schemes only (reject `file:`, `ftp:`, `gopher:`, `data:`, `javascript:`).
- [ ] Resolve hostnames via DNS prior to socket connection and reject loopback (`127.0.0.0/8`, `::1`), RFC 1918 private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local/cloud metadata (`169.254.0.0/16`, `fe80::/10`), and carrier-grade NAT (`100.64.0.0/10`).
- [ ] Disable automatic redirects or re-validate every redirect target IP against the SSRF blocklist.
- [ ] Enforce short connect/read timeouts (e.g., 5s) and maximum byte caps (e.g., 64 KB) during stream health checks.

## 4. Input Validation, XSS & CSRF
- [ ] All request bodies, query params, and route params validated with Zod schemas; reject unexpected fields.
- [ ] Sanitize user-submitted URLs (`websiteUrl`, `destinationUrl`, `streamUrl`) before rendering in `<a href>` or `<audio src>`.
- [ ] Escape/avoid `dangerouslySetInnerHTML`; enforce Content-Security-Policy (CSP) headers.
- [ ] Validate Origin/Referer headers on state-changing cookie-authenticated requests alongside `SameSite=Lax`.

## 5. File Uploads & Media Handling
- [ ] Verify MIME type and magic bytes (PNG, JPEG, WebP only for images; reject SVG script payloads unless strictly sanitized or disallowed).
- [ ] Enforce file size limits (e.g., <= 2 MB logos, <= 5 MB covers/banners).
- [ ] Rename uploaded files to random UUIDs; never trust client-supplied filenames or paths.

## 6. Financial & Payment Security
- [ ] Never collect, transmit, or store raw credit/debit card details on application servers.
- [ ] Verify all payment gateway webhooks via constant-time HMAC-SHA256 signature comparison (`crypto.timingSafeEqual`).
- [ ] Use PostgreSQL serializable/atomic transactions for subscription activations, refunds, and revenue-share settlements.

## 7. Copyright, Licensing & Privacy Compliance
- [ ] Mandatory Broadcasting & Branding Rights Declaration recorded with timestamp and IP on station registration/claims.
- [ ] External Radio Browser imports default to `PENDING` / `isVerified = false` until human/admin review.
- [ ] Public copyright complaint & ad reporting endpoint logged to `reports` and `audit_logs`.
- [ ] Non-essential analytics/ad-tracking respects user consent state; account deletion anonymizes/removes personal PII while preserving required financial audit records.
