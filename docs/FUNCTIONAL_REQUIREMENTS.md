# FUNCTIONAL REQUIREMENTS — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Public Website & Discovery

### 1.1 Header & Global Navigation
- Platform logo & brand link to `/`
- Primary links: **Home**, **Explore Stations** (`/explore`), **Categories** (`/categories`), **Locations** (`/locations`), **About Us** (`/about`), **Contact Us** (`/contact`)
- Inline quick search bar (redirects/filters directory)
- Auth action: **Login / Register** (or User Dashboard menu when signed in)
- Mobile responsive drawer navigation

### 1.2 Homepage (`/`)
- **Hero Section**:
  - Headline: `"Your Favourite Radio, Anytime, Anywhere."`
  - Supporting text: `"Discover and listen to radio stations from around the world, all in one place."`
  - Instant search input + **Explore Stations** CTA + Featured Live Station card with live indicator badge and one-click Play button.
- **Dynamic Curated Sections** (all backed by PostgreSQL & manageable from Admin CMS):
  - Featured Radio Stations
  - Browse by Categories (Hindi Radio, Punjabi Radio, English Radio, Bollywood, Regional Music, News and Talk, Religious Radio, Entertainment, Educational Radio, Sports Radio — dynamically managed)
  - Browse by Location (Country -> State -> City drilldown)
  - Popular Stations, Trending Stations, Recently Added Stations, Recommended Stations
  - Sponsored Promotions & Responsive Advertising Banners

### 1.3 Explore Stations Directory (`/explore`)
- Full-text search by station name
- Faceted filters: Country, State, City, Language, Genre/Category, Stream Status (`ONLINE`, `ALL`)
- Sorting: Popularity (`playCount`), Recently Added (`createdAt`), Alphabetical (`name`)
- Pagination (cursor/page-based)
- Station cards displaying: Logo, Name, Location, Language, Genre, Live/Offline status pill, Play button, Favourite toggle, Details link
- Strict filter: Never display `DRAFT`, `PENDING`, `UNDER_REVIEW`, `CHANGES_REQUESTED`, `REJECTED`, `SUSPENDED`, or `ARCHIVED` stations publicly.

### 1.4 Individual Station Page (`/station/[slug]`)
- SEO-friendly slug URLs, dynamic `<title>`, meta description, canonical URL, Open Graph tags, JSON-LD `RadioStation` / `BroadcastService` structured data.
- Sections: Logo & cover banner, name, description, country/state/city, language, genres, website & social links, inline Live Player trigger, current program indicator (derived from schedule + timezone), weekly show schedule, responsive ad banner slots, About section, Related Stations, and station contact info + report link.

---

## 2. Live Radio Streaming Engine (Critical)

- **Global Persistent Player**: Mounted in the root layout via `AudioPlayerProvider`. Playback persists uninterrupted across all client-side page transitions.
- **Single Active Stream Rule**: Starting a new station cleanly stops and tears down the previous stream/HLS instance before loading the new one.
- **Format Support**:
  - Native HTML5 `<audio>` for MP3, AAC, OGG, and Safari native HLS.
  - `hls.js` dynamically initialized for `.m3u8` HLS streams on non-native browsers.
- **Controls & States**: Play, Pause, Volume slider, Mute toggle, Buffering/Connecting spinner, Status indicator (`IDLE`, `CONNECTING`, `PLAYING`, `PAUSED`, `BUFFERING`, `ERROR`), Retry button, Close/Stop player.
- **Resilience**:
  - Controlled reconnection with bounded retry limit (max 3 attempts with backoff; no infinite loops).
  - Automatic fallback to station's `fallbackStreamUrl` if primary stream fails.
  - Clear, actionable error messaging for CORS blocks, codec incompatibility, or offline endpoints.
  - Remembers last played station in `localStorage` (explicit user click required to begin playback, respecting mobile autoplay policies).
- **Stream Health Monitoring**:
  - Scheduled & on-demand backend probe recording reachability, HTTP status, latency (ms), `Content-Type`, audio byte sniff/playlist validation, and status (`ONLINE`, `OFFLINE`, `CONNECTING`, `UNSTABLE`, `UNTESTED`).

---

## 3. Radio Browser Integration & Station Onboarding

### 3.1 Admin Radio Station Discovery (`/admin/discovery`)
- Backend service querying configurable Radio Browser API mirrors (`RADIO_BROWSER_MIRRORS`).
- Search by name, country, country code, language, tag/genre, topclick, topvote, lastchange.
- Admin preview: inspect codec, bitrate, logo, homepage, stream URL, test-play in admin sandbox, detect duplicates against local DB, and import as unverified `PENDING` records.

### 3.2 Station Registration & Claiming
- Public **Register Your Radio Station** (`/register-station`) multi-step workflow:
  - Owner account creation (or sign-in) + email verification
  - Station details, geo, language, genre, logo/cover upload, primary & fallback stream URLs, social/contact info, and mandatory **Broadcasting Rights Declaration**.
- **Application Lifecycle**: `DRAFT` -> `PENDING` -> `UNDER_REVIEW` -> (`CHANGES_REQUESTED` <-> `PENDING`) -> `APPROVED` / `REJECTED` -> (`SUSPENDED` / `ARCHIVED`).
- **Claim Existing Station**: Verified owners can claim an imported directory station to avoid duplicates, routed through admin verification.

---

## 4. Role-Specific Dashboards

### 4.1 Station Owner Dashboard (`/owner/...`)
- **Overview**: Station status, total plays, estimated listeners, listening hours, ad impressions/clicks, notifications.
- **My Station**: Profile, logo/cover upload, categories, location, socials, contact details.
- **Streaming Management**: Primary/fallback URLs, format, live stream tester, health status & error logs.
- **Advertisement Manager**: Create/pause/edit station-managed ads, upload banners, select placements, submit for approval, view ad stats.
- **Show Schedule**: CRUD radio programs with day-of-week, start/end times, timezone, description, and show art.
- **Analytics**: Play trends, session counts, listening duration, station ad metrics.
- **Campaigns (Read-Only)**: View platform campaigns scheduled on their station.
- **Settings**: Account, password, notification prefs, subscription plan, authorized managers.

### 4.2 Advertiser Dashboard (`/advertiser/...`)
- Overview, Business Profile, Create Campaign (multi-station, geo, language, category, placement, device, schedule, budget), My Campaigns, Creative Library, Campaign Analytics (impressions, clicks, CTR, breakdown by station/device/date), Billing/Payments/Invoices, Notifications, Settings.
- All advertiser-submitted campaigns require Admin approval before entering rotation.

### 4.3 Listener Dashboard (`/listener/...`)
- Overview, Favourite Stations, Followed Stations, Recently Played, Listening History, Language/Category Preferences, Notifications, Profile Settings.

### 4.4 Super-Admin Dashboard (`/admin/...`)
- Executive KPIs (stations, pending reviews, stream health, users, advertisers, campaigns, impressions, clicks, revenue).
- Station CRUD, approvals, owner assignment, Radio Discovery import.
- User & role management, Advertiser management.
- Ad moderation, Platform Campaign creation (including on behalf of advertisers), placement & priority config.
- Taxonomy CRUD: Countries, States, Cities, Languages, Categories/Genres.
- Subscription plan pricing & station subscription overrides.
- Payments, refunds, revenue-share calculation & settlement management.
- CMS: Homepage banners, featured stations, static pages, FAQs, announcements.
- Moderation queue (copyright/ad/station reports) & immutable Audit Logs.
- Platform settings (branding, email, Radio API mirrors, health check intervals, ad rev-share %).

---

## 5. Advertising Engine Functional Rules

- **Supported Placements**: `TOP_BANNER` (1200×300), `BELOW_PLAYER` (970×250), `SIDEBAR` (300×600), `BOTTOM_BANNER` (728×90), `MOBILE_BANNER` (600×300), `FEATURED_PROMO`. Responsive CSS cropping (`object-cover`) allows flexible aspect ratios without rigid upload rejection.
- **Ad Delivery Checks**: Verify campaign approval, ad approval, `ACTIVE` status, current timestamp within `[startDate, endDate]`, targeting match (station/geo/category/language/device), placement match, and frequency cap / duplicate suppression.
- **Analytics Tracking**: Deduplicated impression & click endpoints filtering known bots/rapid duplicates; `CTR = (Clicks / Impressions) * 100`.
