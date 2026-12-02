# TECHNICAL ARCHITECTURE — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Proposed Technology Stack

| Layer | Technology Choice | Rationale |
| :--- | :--- | :--- |
| **Full-Stack Framework** | **Next.js (App Router) + TypeScript + React 19** | SSR/RSC for technical SEO (`generateMetadata`, `sitemap.xml`, Open Graph), persistent client-side root layout for uninterrupted audio playback, and cohesive TypeScript API route handlers. |
| **Styling & UI** | **Tailwind CSS + Lucide Icons** | Rapid, token-driven responsive design system with separate layouts for Public, Listener, Owner, Advertiser, and Admin surfaces. |
| **Database** | **PostgreSQL 17** (Prisma ORM) | ACID transactions, strict foreign keys, composite indexes, JSONB metadata where appropriate, and native migration/seeding workflow. |
| **Authentication & RBAC** | **Stateless Signed JWT (`jose`) + DB Session/Verification Tokens + `bcryptjs`** | HTTP-only `SameSite=Lax` cookies, Edge-compatible verification, zero vendor lock-in, strict server-side RBAC enforcement. |
| **Audio Streaming Engine** | **HTML5 `<audio>` + `hls.js` + Media Session API** | Direct client-to-stream playback for MP3, AAC, OGG, and HLS (`.m3u8`), plus mobile lock-screen/media-key controls. |
| **Validation** | **Zod** | Shared runtime input validation & TypeScript type inference across forms and API endpoints. |
| **Storage Abstraction** | **Local `public/uploads` (Dev) / S3-Compatible (R2 / Neon Storage / AWS S3 in Prod)** | Pluggable `StorageService` interface with strict MIME, size, and filename sanitization. |
| **Caching & Rate Limiting** | **In-memory LRU (Dev) / Redis-compatible Upstash (Prod)** | Radio Browser API response caching, ad impression deduplication, and API rate limiting. |
| **Email Service** | **Nodemailer / Resend SMTP Adapter** | Email verification, station application updates, password reset, and billing receipts. |
| **Payment Gateway** | **Razorpay (Primary for India) behind `PaymentGateway` interface** | INR subscriptions, HMAC-SHA256 webhook signature verification, refunds, and extensible gateway adapter. |
| **Testing** | **Vitest + Playwright + ESLint + `tsc`** | Automated unit/API testing, browser E2E & responsive verification, and strict type safety. |

---

## 2. System Topology

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          Client Browser (React)                         │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │ Root Layout: AudioPlayerProvider (HTML5 <audio> + hls.js)         │  │
│  │  ├── (public)     Homepage, Directory, Station SEO Pages          │  │
│  │  ├── (listener)   Favourites, History, Preferences                │  │
│  │  ├── (owner)      Station Profile, Streams, Ads, Schedules        │  │
│  │  ├── (advertiser) Campaigns, Creatives, Analytics, Billing        │  │
│  │  └── (admin)      Super-Admin, Radio Discovery, Approvals, Ledger │  │
│  └───────────────┬───────────────────────────────────┬───────────────┘  │
└──────────────────┼───────────────────────────────────┼──────────────────┘
                   │ HTTPS / REST JSON                 │ Direct Audio Stream
                   ▼                                   │ (MP3 / AAC / HLS)
┌──────────────────────────────────────┐               ▼
│     Next.js Application Server       │    ┌──────────────────────────────┐
│  ├── Auth & RBAC Middleware          │    │ External Radio Stream Hosts  │
│  ├── Validation (Zod) & Rate Limiter │    │ (Icecast / Shoutcast / HLS)  │
│  ├── Ad Delivery & Tracking Engine   │    └──────────────────────────────┘
│  ├── Stream Health Checker (SSRF-safe)
│  ├── Radio Browser Multi-Mirror Client ───▶ Radio Browser API Mirrors
│  ├── Subscription & Rev-Share Engine   ───▶ Razorpay / Payment Webhooks
│  └── Prisma ORM                      │
└──────────────────┬───────────────────┘
                   ▼
┌──────────────────────────────────────┐    ┌──────────────────────────────┐
│           PostgreSQL 17 DB           │    │  Object Storage (S3 / Local) │
└──────────────────────────────────────┘    └──────────────────────────────┘
```

---

## 3. Application Directory Structure

```text
radio station platform/
├── package.json                 # npm workspaces orchestrating backend & frontend
├── docs/                        # 12 architecture, schema, API & status documents
│
├── backend/                     # Standalone Express + TypeScript + Prisma REST API (port 4000)
│   ├── prisma/
│   │   ├── schema.prisma        # Normalized PostgreSQL schema
│   │   ├── migrations/          # Versioned SQL migrations
│   │   └── seed.ts              # Idempotent seed data
│   └── src/
│       ├── app.ts               # Express app, CORS, JSON middleware, error handler
│       ├── server.ts            # HTTP server entrypoint
│       ├── routes/              # REST endpoints (/api/stations, /api/radio-discovery, ...)
│       └── lib/                 # db.ts, validation, services, radio-browser, streaming, ads, billing
│
└── frontend/                    # Next.js App Router + Tailwind CSS UI (port 3000)
    └── src/
        ├── app/                 # (public), (auth), (listener), (owner), (advertiser), (admin)
        ├── components/          # ui/, layout/, player/, stations/, ads/, admin/
        ├── lib/                 # api-client.ts (typed REST client to backend), utils.ts
        └── types/               # Frontend DTO interfaces
```

---

## 4. Required External Services & Dependencies

| Service | Purpose | Configuration Env Vars | Fallback / Dev Mode |
| :--- | :--- | :--- | :--- |
| **PostgreSQL 17** | Primary relational database | `DATABASE_URL` | Local PostgreSQL instance |
| **Radio Browser API** | External station directory discovery | `RADIO_BROWSER_MIRRORS` (comma-separated URLs), `RADIO_BROWSER_USER_AGENT` | Multi-mirror rotation + TTL cache + clearly labeled fixture fallback if offline |
| **Object Storage (S3/R2)** | Logos, cover art, ad banners | `STORAGE_DRIVER`, `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` | Local filesystem (`public/uploads`) in dev |
| **SMTP / Email Provider** | Verification, status notifications, receipts | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Console/DB email outbox preview in dev |
| **Payment Gateway (Razorpay)** | Subscriptions & advertiser billing | `PAYMENT_PROVIDER`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Sandbox test mode / simulated webhook verifier in dev |
| **Redis (Optional Prod)** | Distributed rate limiting & cache | `REDIS_URL` | In-memory LRU map in single-instance dev |

---

## 5. Potential Limitations of External Radio Streams & Mitigations

External internet radio streams are heterogeneous and outside platform control. The architecture explicitly accounts for the following limitations:

1. **Mixed Content (HTTP Streams on HTTPS Site)**:
   - *Problem*: Modern browsers block `http://` audio inside `https://` pages.
   - *Mitigation*: Flag `http://` streams in admin/owner health checks with a mixed-content warning; prioritize HTTPS stream URLs; allow owners to provide an HTTPS primary or fallback URL. Do **not** blindly proxy third-party audio through our server without explicit rebroadcast authorization.
2. **CORS Restrictions on HLS (`.m3u8`)**:
   - *Problem*: `hls.js` uses XHR/Fetch, which fails if the station's CDN omits `Access-Control-Allow-Origin`.
   - *Mitigation*: Detect CORS failures distinctly from offline errors in the player, fall back to native `<audio>` where supported (e.g., Safari), or surface a clear "Stream host blocks browser CORS playback" diagnostic in Admin/Owner health checks.
3. **Browser Codec Incompatibility**:
   - *Problem*: Legacy WMA, RTSP, MMS, or proprietary Shoutcast v1 playlists (`.pls`, `.asx`) do not play natively in `<audio>`.
   - *Mitigation*: Parse `.pls`/`.m3u` playlist URLs into underlying stream endpoints during import/validation where permissible; flag unsupported codecs (`WMA`, `RTSP`) before approval.
4. **Dead or Intermittent Streams / HTTP 200 Non-Audio Responses**:
   - *Problem*: Some URLs return HTTP `200 OK` with an HTML error page, captive portal, or empty body.
   - *Mitigation*: Stream health probe inspects `Content-Type` (`audio/*`, `application/vnd.apple.mpegurl`, `application/ogg`, `application/octet-stream`) and reads initial response chunks to verify audio frames or valid `#EXTM3U` headers before marking `ONLINE`.
5. **SSRF Risk During Stream Health Checking**:
   - *Problem*: Checking user-submitted stream URLs from the backend could allow attackers to probe internal networks (`127.0.0.1`, `169.254.169.254`, RFC 1918 IPs).
   - *Mitigation*: Resolve DNS before connecting, reject loopback/private/link-local/reserved IP ranges, restrict to `http`/`https` ports (`80`, `443`, `8000-9999` or non-privileged ports), enforce strict connect/read timeouts, and disable unsafe redirects to private IPs.
6. **Unauthorized Commercial Redistribution**:
   - *Problem*: Publicly listed streams on Radio Browser do not grant commercial rights.
   - *Mitigation*: Require admin verification, rights declarations, and takedown/report pipelines before publishing stations.
