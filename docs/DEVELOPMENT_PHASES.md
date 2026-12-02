# DEVELOPMENT PHASES — Phase-Wise Implementation Roadmap

Development proceeds strictly sequentially across **11 phases**. Each phase must be implemented, tested, verified, and recorded in [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) before starting the next phase.

---

## Phase-by-Phase Breakdown

### Phase 1 — Project Foundation and UI
- **Scope**: Initialize Next.js + TypeScript + Tailwind CSS project; configure Prisma + PostgreSQL 17 schema & initial migrations + seed script (categories, countries/states/cities, languages, demo/fixture stations clearly labeled as seeded development fixtures, initial admin user); implement design system UI primitives (`Button`, `Card`, `Input`, `Badge`, `Select`, `EmptyState`, `Skeleton`); build responsive Public Header & Footer, Homepage (Hero with search & featured live card, Featured Stations, Categories grid, Locations drilldown, Popular/Trending/Recent sections), Explore Stations directory with search/filter/sort/pagination, SEO Station Detail pages (`/station/[slug]`), static About/Contact pages, and initial Admin Station Management (`/admin/stations`) for adding/editing/publishing stations backed by PostgreSQL.
- **Verification**: Homepage, navigation, search UI, station cards, directory filtering/sorting/pagination, station detail pages, admin station creation/listing, responsive behavior across viewports.

### Phase 2 — Radio Browser API and Station Discovery
- **Scope**: Multi-mirror Radio Browser API client (`RADIO_BROWSER_MIRRORS`), retry/timeout/rate-limiting/caching layer, data normalizer, duplicate detector (`externalUuid`, normalized URL, name+country), Admin Radio Discovery UI (`/admin/discovery`) with search, filters, stream preview, metadata inspection, and import-as-unverified (`PENDING`) workflow + approval gate.
- **Verification**: Mirror connectivity & fallback handling, search/filter, duplicate detection, metadata normalization, and unverified gating.

### Phase 3 — Live Radio Streaming Engine
- **Scope**: Root `AudioPlayerProvider` + persistent `GlobalPlayerBar`, native HTML5 audio (MP3/AAC/OGG), `hls.js` integration (`.m3u8`), Media Session API, single-active-stream enforcement, buffering/error/retry states, bounded auto-reconnect, primary-to-fallback stream switching, `localStorage` last-station persistence, and SSRF-safe `/api/stream-health/check` backend probe + health logging.
- **Verification**: MP3/AAC/HLS playback, stream switching, uninterrupted navigation across routes, mobile responsiveness, fallback activation, and offline/CORS error handling.

### Phase 4 — Authentication and Station Onboarding
- **Scope**: Secure registration/login/logout (`bcryptjs` + HTTP-only JWT), email verification tokens, RBAC middleware & API guards (`LISTENER`, `STATION_OWNER`, `ADVERTISER`, `ADMIN`), `/register-station` self-registration with Broadcasting Rights Declaration, application status workflow (`DRAFT` -> `PENDING` -> `UNDER_REVIEW` -> `CHANGES_REQUESTED` -> `APPROVED`/`REJECTED`), Admin review queue, Claim Existing Station workflow, and owner assignment.
- **Verification**: Registration, login, verification, submission, admin review transitions, station claiming, and strict RBAC enforcement.

### Phase 5 — Station Owner Dashboard
- **Scope**: `/owner` responsive dashboard: Overview KPIs, My Station profile & branding editor, Streaming Management (primary/fallback URLs, live stream tester, health history), Show Schedule CRUD (days/times/timezone), Station Advertisement Manager (initial station-ad CRUD), Analytics view, Read-only Platform Campaigns view, and Settings.
- **Verification**: Profile & stream updates, schedule CRUD, ownership isolation (cannot touch other stations), mobile/desktop layout.

### Phase 6 — Advertising System
- **Scope**: Image upload storage adapter, Placement management, complete Station-Managed vs Platform-Managed ad separation, Multi-station Campaign builder with geo/category/language/device targeting, Ad Delivery Engine (`/api/advertisements/serve`) with strict 4-tier priority hierarchy, rotation, date/cap enforcement, deduplicated Impression & Click tracking, and Ad Analytics reports.
- **Verification**: Ad creation, approval workflow, date expiration, targeting rules, priority & rotation order, CTR math, bot/dedupe tracking, permission boundaries.

### Phase 7 — Advertiser Dashboard
- **Scope**: `/advertiser` dashboard: Advertiser registration & business profile, Campaign creation wizard, target station picker, creative library, approval status tracking, campaign analytics breakdown, billing/invoices view, and notifications.
- **Verification**: Advertiser sign-up, campaign submission, admin approval gate, scoped analytics, billing UI.

### Phase 8 — Listener Dashboard
- **Scope**: `/listener` dashboard: Favourites & Follow station toggles (synced across public cards and dashboard), Recently Played & Listening History (with anonymous telemetry upgraded on login without blocking guest playback), Language/Category preferences, Notifications, and Profile Settings.
- **Verification**: Guest play unrestricted, authenticated favourite/follow persistence, history accuracy, preference updates.

### Phase 9 — Admin Dashboard and Analytics
- **Scope**: Complete `/admin` super-admin console: Executive KPI dashboard, User/Owner/Advertiser governance, Station & Ad moderation queues, Categories & Locations taxonomy CRUD, CMS (homepage banners, featured toggles, FAQs, static pages, announcements), Copyright & Content Reports queue, Audit Logs viewer, and Platform Settings (API mirrors, rev-share %, stream monitor intervals).
- **Verification**: Admin permissions, real DB-backed KPIs, CMS updates reflected on public site, report resolution, audit log recording.

### Phase 10 — Subscriptions and Payments
- **Scope**: Subscription Plans (`Basic` Free, `Professional` ₹499/mo or ₹4,999/yr, `Growth` ₹999/mo or ₹9,999/yr, `Enterprise` Custom), admin price editor, feature-gating middleware, Razorpay `PaymentGateway` adapter, checkout & HMAC-SHA256 webhook validation, monthly/annual renewals, upgrades/downgrades, refunds, invoices, and Net Revenue Share (70/30 default) + Station Settlement ledger.
- **Verification**: Plan selection, free Basic enforcement, payment success/failure, webhook signature validation, upgrade/downgrade/refund, net rev-share calculations.

### Phase 11 — Testing, Optimization and Deployment
- **Scope**: Full E2E Playwright suite, security & SSRF audit, performance profiling, DB index tuning, technical SEO audit (XML sitemap, robots.txt, Open Graph, JSON-LD), backup scripts, Sentry/error monitoring hooks, and final `DEPLOYMENT_GUIDE.md` verification.
- **Verification**: All automated suites green, Lighthouse/SEO checks passed, production build clean.

---

## Detailed Phase 1 Implementation Plan

1. **Scaffold & Dependencies**:
   - Initialize Next.js (App Router, TypeScript, Tailwind CSS) in `d:\projects\radio station platform`.
   - Install core packages: `prisma`, `@prisma/client`, `lucide-react`, `zod`, `clsx`, `tailwind-merge`, plus dev tools `tsx`, `vitest`, `@vitejs/plugin-react`.
2. **Database Setup**:
   - Author the Phase 1 core Prisma models (plus full schema foundation in `prisma/schema.prisma` so foreign keys are clean from day 1: `Country`, `State`, `City`, `Language`, `Category`, `RadioStation`, `StationCategory`, `StationStream`, `User`, `CmsItem`).
   - Run Prisma migration & create idempotent `prisma/seed.ts` populating genres (Hindi Radio, Punjabi Radio, English Radio, Bollywood, Regional Music, News and Talk, Religious Radio, Entertainment, Educational Radio, Sports Radio), languages, countries/states/cities, and clearly labeled development fixture stations.
3. **Design System & Shared Layout**:
   - Configure fonts (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`) and design tokens in `src/app/globals.css`.
   - Build reusable primitives in `src/components/ui/`: `Button`, `Badge`, `Card`, `Input`, `Select`, `Pagination`, `EmptyState`.
   - Build `PublicHeader` (logo, nav links, search bar, Login/Register link, mobile drawer) and `PublicFooter`.
4. **Public Website Pages & APIs**:
   - `GET /api/stations`, `GET /api/stations/[slug]`, `GET /api/categories`, `GET /api/locations` with Zod validation, pagination, and strict `status = 'APPROVED'` public filtering.
   - Homepage (`/`): Hero (`"Your Favourite Radio, Anytime, Anywhere."`), featured live station card, Featured Stations, Categories grid, Location drilldown, Popular / Trending / Recently Added / Recommended sections, and clean non-functional-placeholder-free promotional slots.
   - Explore Stations (`/explore`): Search + filters (country, state, city, language, genre, stream status) + sort (popularity, recent, alphabetical) + pagination.
   - Categories (`/categories`) & Locations (`/locations`) discovery pages.
   - Station Detail (`/station/[slug]`): SEO metadata, logo/cover, metadata, description, streams summary, placeholder-free responsive UI, related stations, and Play trigger (ready for Phase 3 engine, plus working audio preview / Phase 1 preview notice or clean hook).
   - Static `/about` and `/contact` pages.
5. **Initial Admin Station Management**:
   - `/admin/stations` interface + `POST /api/stations` & `PATCH /api/stations/[id]` (guarded cleanly with initial Phase 1 admin session/dev guard documented for Phase 4 full RBAC) allowing admins to add, edit, publish, and manage stations directly in PostgreSQL.
6. **Phase 1 Testing & Reporting**:
   - Unit/API tests for station directory query/filter/pagination & validation.
   - Build verification (`npm run build`, `npx tsc --noEmit`, `npm run lint`).
   - Responsive UI verification & Phase 1 completion report + `IMPLEMENTATION_STATUS.md` update.
