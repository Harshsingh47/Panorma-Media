# BUSINESS REQUIREMENTS — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Business Objectives

1. Establish a centralized, high-trust online radio directory and streaming destination that prioritizes instant playback and clean discovery.
2. Provide radio station owners—especially regional, independent, and community broadcasters—a **permanently free Basic tier** to maximize directory coverage while monetizing through value-added SaaS subscriptions and platform advertising.
3. Operate a transparent two-sided advertising marketplace that separates station-direct sponsorships from platform-sold multi-station campaigns, sharing platform ad revenue fairly with participating stations.
4. Enforce strict legal and broadcasting-rights compliance so external directory listings are never misconstrued as automatic commercial rebroadcasting permissions.

---

## 2. User Roles & Commercial Personas

| Role | Code | Commercial Relationship |
| :--- | :--- | :--- |
| **Guest Listener** | `GUEST` | Anonymous consumer; zero registration barrier; ad-supported free streaming. |
| **Registered Listener** | `LISTENER` | Free registered consumer; retention via favourites, history, and personalized preferences. |
| **Radio Station Owner** | `STATION_OWNER` | Supply-side partner; free Basic listing or paid Pro/Growth/Enterprise plan; earns 70% share of verified platform ad delivery on their station. |
| **Advertiser** | `ADVERTISER` | Demand-side buyer; funds targeted banner campaigns billed via platform checkout/invoicing. |
| **Platform Administrator** | `ADMIN` | Internal operator/super-admin managing curation, approvals, billing, moderation, and settlements. |

> **Multi-Capability Support**: A user account may hold a primary role (`LISTENER`, `STATION_OWNER`, `ADVERTISER`, `ADMIN`) and optionally link to both a `StationOwner` profile and an `Advertiser` profile when authorized.

---

## 3. Subscription & Pricing Model

Prices are stored in the `subscription_plans` table and remain fully editable via the Admin Dashboard. **Basic listing must remain permanently free** under the initial commercial policy.

| Plan | Monthly Price (INR) | Annual Price (INR) | Core Entitlements |
| :--- | :--- | :--- | :--- |
| **Basic** | ₹0 (Free Forever) | ₹0 (Free Forever) | Station listing, dedicated SEO page, live streaming, station info, directory search, basic play analytics. |
| **Professional** | ₹499 / month | ₹4,999 / year | Everything in Basic + enhanced profile, station promotional banners, program schedules, advanced analytics, shareable QR code, priority support. |
| **Growth** | ₹999 / month | ₹9,999 / year | Everything in Professional + featured station eligibility, premium promo placements, advanced campaign stats, multiple concurrent promos, custom branding options. |
| **Enterprise** | Custom | Custom | Multi-station network management, consolidated network analytics, dedicated account support, custom commercial/rev-share terms. |

### Commercial Rules
- Basic registration never requires a credit card or upfront payment.
- Plan entitlements are enforced server-side via feature-gate checks (e.g., schedule creation or station banner limits check the station's active subscription plan or admin promotional override).
- Supports founding-partner discounts, promo offers, monthly/annual billing cycles, expiry grace periods, upgrades, downgrades, and refunds.

---

## 4. Advertising & Revenue Sharing Model

### 4.1 Two Independent Ad Streams
1. **Station-Managed Advertising**:
   - Managed by the station owner (subject to plan eligibility and admin content approval).
   - Promotes the station's own sponsors/businesses on their own station page.
   - 100% commercial relationship remains between the station and its direct sponsor (platform charges no rev-share on station-owned ads unless contracted separately).
2. **Platform-Managed Advertising**:
   - Sold and created by Platform Admins or authorized Advertisers across multiple stations.
   - Station owners can view campaigns scheduled on their station but **cannot edit or delete** platform-managed ads.

### 4.2 Ad Priority Hierarchy
When filling an eligible placement slot, the centralized Ad Delivery Engine resolves priority in strict order:
1. **Priority 1**: Admin-designated sponsored placements
2. **Priority 2**: Active paid platform-managed campaigns
3. **Priority 3**: Approved station-managed advertisements
4. **Priority 4**: Default platform promotional house ads

### 4.3 Revenue Sharing Rules (Platform-Managed Campaigns)
- **Default Split**: **70% Station Share / 30% Platform Share** (configurable globally and overridable per station/enterprise contract).
- **Net Distributable Revenue Rule**: Gross advertiser payments are **never** treated as immediately distributable revenue. Net revenue calculations deduct:
  - Applicable taxes (e.g., GST)
  - Payment gateway transaction fees
  - Refunds, chargebacks, or disputed impressions
  - Contractual deductions
- **Settlement Lifecycle**: `PENDING_CALCULATION` -> `PENDING_SETTLEMENT` -> `APPROVED` -> `PAID` (with full statement & audit trail).

---

## 5. Legal, Licensing & Compliance Requirements

1. **Rights Attestation**: Every self-registered or claimed station must explicitly check and timestamp acceptance of the **Broadcasting & Branding Rights Declaration**, confirming legal authorization to stream audio and display station trademarks/logos.
2. **External Discovery Caution**: Stations imported from Radio Browser start in `PENDING` / `UNVERIFIED` state (`is_verified = false`, `rights_verified = false`). Public playback and listing require admin verification and duplicate checks.
3. **Takedown & Moderation**: Dedicated reporting workflow for copyright complaints, broken streams, and prohibited ad content, backed by admin audit logs.
4. **Data Privacy**: Consent-gated non-essential analytics tracking, privacy policy, terms of service, and user account deletion/data retention policies.
