# TESTING DOCUMENTATION — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Testing Strategy

Every phase must pass its acceptance tests before advancing to the next phase. Testing spans five layers:

1. **Static Verification**: TypeScript strict mode (`npx tsc --noEmit`) and ESLint (`npm run lint`).
2. **Unit Tests (Vitest)**: Zod validators, Radio Browser normalizers, SSRF IP/URL validators, ad priority sorting, CTR & net revenue share math.
3. **API & RBAC Integration Tests (Vitest)**: Route handler request/response validation, pagination, strict status filtering (`APPROVED` only on public APIs), role isolation (`GUEST` vs `LISTENER` vs `STATION_OWNER` vs `ADVERTISER` vs `ADMIN`).
4. **End-to-End & Responsive Browser Tests (Playwright)**: Public homepage, directory filtering, station pages, global player persistence across navigation, dashboard workflows, mobile/tablet/desktop viewports.
5. **Stream & Failure-Mode Testing**: MP3/AAC/HLS playback, fallback stream failover, bounded reconnects, CORS & HTTP error surfacing, Radio Browser mirror fallback on timeout.

---

## 2. Phase Acceptance Gates

| Phase | Required Verification |
| :--- | :--- |
| **Phase 1** | Homepage, navigation, search, station cards, directory filters/sort/pagination, `/station/[slug]` SEO & UI, `/admin/stations` CRUD, responsive layout. |
| **Phase 2** | Radio Browser mirror connectivity, mirror fallback on simulated failure, search/filter, duplicate detection, unverified import gating. |
| **Phase 3** | MP3/AAC/HLS playback, single-stream switch, route navigation without audio drop, mobile playback, primary->fallback transition, offline error display. |
| **Phase 4** | Register/login/logout, email verify, station submission, admin approve/reject/changes-requested, claim flow, RBAC unauthorized denial tests. |
| **Phase 5** | Owner profile/stream/schedule updates, isolation check (owner A cannot edit owner B's station), responsive dashboard. |
| **Phase 6** | Ad upload, approval gate, scheduling & expiry, targeting filters, 4-tier priority order, click/impression deduplication, CTR calculation. |
| **Phase 7** | Advertiser registration, campaign creation, admin approval requirement, scoped campaign reporting, billing UI. |
| **Phase 8** | Guest listening unrestricted, authenticated favourite/follow sync, listening history & recently played accuracy. |
| **Phase 9** | Admin KPI accuracy, CMS live propagation, moderation report workflow, audit log immutability. |
| **Phase 10** | Free Basic plan enforcement, paid checkout, HMAC webhook verification, upgrade/downgrade, refund, net 70/30 revenue share calculation. |
| **Phase 11** | Full E2E suite, security/SSRF scan, SEO metadata/sitemap check, Lighthouse performance audit, production build check. |

---

## 3. Running Tests

```bash
# Typecheck & Lint
npx tsc --noEmit
npm run lint

# Unit & API Integration Tests
npm run test

# End-to-End Browser Tests
npm run test:e2e

# Production Build Check
npm run build
```

---

## 4. Test Data & Fixture Policy

- Seeded stations used during Phase 1 and offline tests must be clearly flagged in metadata (`sourceType: 'MANUAL_ADMIN'` or `isDemoFixture`) and never represented as externally verified commercial broadcasts.
- Automated tests must never depend on live third-party radio streams remaining online; mock HTTP/HLS stream fixtures are used in CI alongside manual live-stream verification checks.
