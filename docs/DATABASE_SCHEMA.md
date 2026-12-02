# DATABASE SCHEMA — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Design Principles

- **Engine**: PostgreSQL 17 managed via Prisma ORM (`prisma/schema.prisma`).
- **Naming**: `snake_case` table & column names in PostgreSQL mapped cleanly to `camelCase` models in Prisma.
- **Integrity**: Explicit foreign keys (`ON DELETE RESTRICT` for financial/audit data, `CASCADE` for child dependent data like stream health logs or favourites), unique constraints, and composite indexes for high-traffic directory queries.
- **Security**: Passwords stored strictly as salted `bcryptjs` hashes; tokens stored hashed; zero raw payment card data stored.

---

## 2. Entity-Relationship Overview

```mermaid
erDiagram
    User ||--o| ListenerProfile : has
    User ||--o| StationOwner : has
    User ||--o| Advertiser : has
    StationOwner ||--o{ StationManager : manages
    RadioStation ||--o{ StationManager : assigned
    RadioStation ||--o{ StationStream : has
    StationStream ||--o{ StreamHealthLog : logs
    RadioStation ||--o{ StationSchedule : airs
    Country ||--o{ State : contains
    State ||--o{ City : contains
    RadioStation }o--|| Country : located_in
    RadioStation }o--o| State : located_in
    RadioStation }o--o| City : located_in
    RadioStation }o--|| Language : broadcasts_in
    RadioStation }o--o{ Category : tagged_with
    RadioStation ||--o{ StationApplication : submitted_via
    RadioStation ||--o{ Favourite : favourited_by
    RadioStation ||--o{ FollowedStation : followed_by
    RadioStation ||--o{ ListeningSession : played_in
    Advertiser ||--o{ Campaign : runs
    Campaign ||--o{ CampaignStation : targets
    Campaign ||--o{ Advertisement : includes
    RadioStation ||--o{ Advertisement : hosts_direct
    AdPlacement ||--o{ Advertisement : placed_in
    Advertisement ||--o{ AdImpression : records
    Advertisement ||--o{ AdClick : records
    SubscriptionPlan ||--o{ Subscription : defines
    RadioStation ||--o{ Subscription : subscribes
    Subscription ||--o{ Payment : billed_via
    Campaign ||--o{ Payment : funded_by
    Campaign ||--o{ RevenueShare : distributes
    StationOwner ||--o{ Settlement : receives
```

---

## 3. Core Tables & Columns

### 3.1 Identity, Roles & Profiles
1. **`users`**: `id` (UUID PK), `email` (unique), `password_hash`, `full_name`, `phone`, `avatar_url`, `role` (`LISTENER`, `STATION_OWNER`, `ADVERTISER`, `ADMIN`), `status` (`ACTIVE`, `PENDING_VERIFICATION`, `SUSPENDED`, `DELETED`), `email_verified_at`, `created_at`, `updated_at`.
2. **`verification_tokens`**: `id`, `user_id` (FK), `token_hash` (unique), `type` (`EMAIL_VERIFY`, `PASSWORD_RESET`), `expires_at`, `used_at`, `created_at`.
3. **`listener_profiles`**: `id`, `user_id` (unique FK), `preferred_language_ids` (JSON/array), `preferred_category_ids` (JSON/array), `notifications_enabled`, `consent_analytics`, `created_at`, `updated_at`.
4. **`station_owners`**: `id`, `user_id` (unique FK), `organization_name`, `contact_email`, `contact_phone`, `verified_at`, `created_at`, `updated_at`.
5. **`advertisers`**: `id`, `user_id` (unique FK), `business_name`, `tax_id`, `website`, `billing_email`, `billing_address`, `status` (`PENDING`, `APPROVED`, `SUSPENDED`), `created_at`, `updated_at`.

### 3.2 Taxonomy & Geography
6. **`countries`**: `id`, `name`, `code` (ISO-3166-1 alpha-2, unique), `slug` (unique), `is_active`.
7. **`states`**: `id`, `country_id` (FK), `name`, `code`, `slug`, `is_active` (unique `(country_id, slug)`).
8. **`cities`**: `id`, `state_id` (FK), `country_id` (FK), `name`, `slug`, `is_active` (unique `(state_id, slug)`).
9. **`languages`**: `id`, `name`, `code` (unique), `slug` (unique), `is_active`.
10. **`categories`** (Genres): `id`, `name`, `slug` (unique), `description`, `icon`, `sort_order`, `is_active`.

### 3.3 Radio Stations, Streams & Onboarding
11. **`radio_stations`**:
    - `id` (UUID PK), `name`, `slug` (unique), `tagline`, `description`
    - `country_id` (FK), `state_id` (FK nullable), `city_id` (FK nullable), `language_id` (FK)
    - `logo_url`, `cover_image_url`, `website_url`, `contact_email`, `contact_phone`, `social_links` (JSONB)
    - `status` (`DRAFT`, `PENDING`, `UNDER_REVIEW`, `CHANGES_REQUESTED`, `APPROVED`, `REJECTED`, `SUSPENDED`, `ARCHIVED`)
    - `source_type` (`MANUAL_ADMIN`, `SELF_REGISTERED`, `RADIO_BROWSER`)
    - `external_source`, `external_uuid` (unique nullable)
    - `is_verified` (bool), `rights_confirmed` (bool), `rights_confirmed_at`
    - `is_featured` (bool), `is_trending` (bool), `is_recommended` (bool)
    - `stream_status` (`ONLINE`, `OFFLINE`, `CONNECTING`, `UNSTABLE`, `UNTESTED`)
    - `play_count` (bigint default 0), `favourite_count` (int default 0)
    - `custom_rev_share_pct` (decimal nullable — overrides default 70%)
    - `created_at`, `updated_at`, `published_at`
    - *Indexes*: `(status, is_featured)`, `(status, play_count DESC)`, `(country_id, state_id, city_id)`, `(language_id)`, `(slug)`.
12. **`station_categories`** (Join Table): `station_id` (FK), `category_id` (FK), PK `(station_id, category_id)`.
13. **`station_managers`** (Ownership & Delegated Access): `id`, `station_id` (FK), `station_owner_id` (FK), `role` (`PRIMARY_OWNER`, `MANAGER`), `created_at` (unique `(station_id, station_owner_id)`).
14. **`station_applications`** (Submissions & Claims):
    - `id`, `station_id` (FK nullable), `applicant_user_id` (FK), `application_type` (`NEW_STATION`, `CLAIM_EXISTING`)
    - `submitted_payload` (JSONB snapshot), `rights_declaration_accepted` (bool), `rights_ip_address`
    - `status` (`DRAFT`, `PENDING`, `UNDER_REVIEW`, `CHANGES_REQUESTED`, `APPROVED`, `REJECTED`)
    - `reviewer_user_id` (FK nullable), `reviewer_notes`, `reviewed_at`, `created_at`, `updated_at`.
15. **`station_streams`**:
    - `id`, `station_id` (FK), `stream_url`, `resolved_stream_url`, `is_primary` (bool), `priority` (int)
    - `format` (`MP3`, `AAC`, `HLS`, `OGG`, `UNKNOWN`), `codec`, `bitrate_kbps`, `content_type`
    - `status` (`ONLINE`, `OFFLINE`, `CONNECTING`, `UNSTABLE`, `UNTESTED`)
    - `last_checked_at`, `last_success_at`, `last_failure_at`, `consecutive_failures` (int), `created_at`, `updated_at`.
16. **`stream_health_logs`**:
    - `id`, `station_stream_id` (FK), `status`, `http_status`, `response_time_ms`, `content_type`, `is_audio_valid` (bool), `error_message`, `checked_at`.
17. **`station_schedules`**:
    - `id`, `station_id` (FK), `title`, `description`, `host_name`, `image_url`, `day_of_week` (0-6), `start_time` (`HH:mm`), `end_time` (`HH:mm`), `timezone` (IANA string), `is_active`, `created_at`, `updated_at`.

### 3.4 Listener Engagement
18. **`favourites`**: `id`, `user_id` (FK), `station_id` (FK), `created_at` (unique `(user_id, station_id)`).
19. **`followed_stations`**: `id`, `user_id` (FK), `station_id` (FK), `created_at` (unique `(user_id, station_id)`).
20. **`listening_sessions`**:
    - `id`, `station_id` (FK), `user_id` (FK nullable for anonymous telemetry), `session_token` (hashed/anon ID), `started_at`, `ended_at`, `duration_seconds`, `device_type` (`DESKTOP`, `MOBILE`, `TABLET`), `country_code`.

### 3.5 Advertising, Analytics & Revenue Sharing
21. **`ad_placements`**:
    - `id`, `code` (unique: `TOP_BANNER`, `BELOW_PLAYER`, `SIDEBAR`, `BOTTOM_BANNER`, `MOBILE_BANNER`, `FEATURED_PROMO`), `name`, `recommended_width`, `recommended_height`, `priority_weight`, `is_active`.
22. **`campaigns`** (Platform-Managed & Advertiser Campaigns):
    - `id`, `advertiser_id` (FK nullable if admin house campaign), `created_by_user_id` (FK), `name`, `description`
    - `ownership_type` (`PLATFORM_SPONSORED`, `PLATFORM_PAID`, `PLATFORM_HOUSE`)
    - `target_country_ids` (JSONB), `target_state_ids` (JSONB), `target_city_ids` (JSONB), `target_category_ids` (JSONB), `target_language_ids` (JSONB), `target_devices` (JSONB)
    - `budget_amount` (decimal), `currency` (`INR`), `priority` (int), `frequency_cap_per_user` (int nullable)
    - `start_date`, `end_date`, `status` (`DRAFT`, `PENDING_APPROVAL`, `ACTIVE`, `PAUSED`, `COMPLETED`, `REJECTED`), `approved_by_id` (FK nullable), `approved_at`, `created_at`, `updated_at`.
23. **`campaign_stations`**: `campaign_id` (FK), `station_id` (FK), PK `(campaign_id, station_id)`.
24. **`advertisements`** (Creatives — strictly typed by owner):
    - `id`, `ownership_scope` (`STATION_OWNED`, `PLATFORM_CAMPAIGN`)
    - `station_id` (FK nullable — required for `STATION_OWNED`), `campaign_id` (FK nullable — required for `PLATFORM_CAMPAIGN`), `placement_id` (FK), `created_by_user_id` (FK)
    - `title`, `description`, `image_url`, `destination_url`, `start_date`, `end_date`
    - `status` (`DRAFT`, `PENDING_APPROVAL`, `ACTIVE`, `PAUSED`, `REJECTED`, `EXPIRED`)
    - `impressions_count` (bigint default 0), `clicks_count` (bigint default 0), `created_at`, `updated_at`.
25. **`ad_impressions`**: `id`, `advertisement_id` (FK), `station_id` (FK nullable), `placement_id` (FK), `viewer_hash` (salted daily hash for dedupe/bot filter), `device_type`, `country_code`, `created_at`.
26. **`ad_clicks`**: `id`, `advertisement_id` (FK), `station_id` (FK nullable), `placement_id` (FK), `viewer_hash`, `device_type`, `country_code`, `created_at`.

### 3.6 Subscriptions, Payments & Settlements
27. **`subscription_plans`**:
    - `id`, `code` (unique: `BASIC`, `PROFESSIONAL`, `GROWTH`, `ENTERPRISE`), `name`, `description`, `monthly_price_inr` (decimal), `annual_price_inr` (decimal), `is_free` (bool), `is_custom_pricing` (bool), `features` (JSONB), `is_active`, `sort_order`.
28. **`subscriptions`**:
    - `id`, `station_id` (FK), `station_owner_id` (FK), `plan_id` (FK), `billing_cycle` (`MONTHLY`, `ANNUAL`, `FREE`, `CUSTOM`), `status` (`ACTIVE`, `PAST_DUE`, `CANCELLED`, `EXPIRED`), `current_period_start`, `current_period_end`, `cancel_at_period_end`, `promo_code`, `created_at`, `updated_at`.
29. **`payments`**:
    - `id`, `payer_user_id` (FK), `subscription_id` (FK nullable), `campaign_id` (FK nullable), `provider` (`RAZORPAY`, `MANUAL`), `provider_order_id`, `provider_payment_id` (unique nullable), `gross_amount` (decimal), `tax_amount` (decimal), `gateway_fee_amount` (decimal), `net_amount` (decimal), `currency`, `status` (`PENDING`, `SUCCEEDED`, `FAILED`, `REFUNDED`, `PARTIALLY_REFUNDED`), `invoice_number` (unique), `metadata` (JSONB), `created_at`, `updated_at`.
30. **`revenue_shares`**:
    - `id`, `campaign_id` (FK), `station_id` (FK), `station_owner_id` (FK), `period_start`, `period_end`, `verified_impressions` (bigint), `verified_clicks` (bigint), `net_campaign_pool` (decimal), `station_share_pct` (decimal), `station_earned_amount` (decimal), `platform_earned_amount` (decimal), `settlement_id` (FK nullable), `created_at`.
31. **`settlements`**:
    - `id`, `station_owner_id` (FK), `total_amount` (decimal), `currency`, `status` (`PENDING`, `APPROVED`, `PAID`, `CANCELLED`), `payout_reference`, `paid_at`, `notes`, `created_at`, `updated_at`.

### 3.7 CMS, Notifications, Moderation & Governance
32. **`cms_items`**: `id`, `type` (`HOMEPAGE_BANNER`, `FAQ`, `ANNOUNCEMENT`, `STATIC_PAGE`, `SITE_SETTING`), `key` (unique), `title`, `content` (JSONB/text), `is_published`, `sort_order`, `updated_at`.
33. **`notifications`**: `id`, `user_id` (FK), `title`, `message`, `type`, `link_url`, `is_read` (bool), `created_at`.
34. **`reports`**: `id`, `reporter_user_id` (FK nullable), `target_type` (`STATION`, `ADVERTISEMENT`, `COPYRIGHT`), `target_id`, `reason`, `details`, `status` (`OPEN`, `INVESTIGATING`, `RESOLVED`, `DISMISSED`), `resolved_by_id` (FK nullable), `resolution_notes`, `created_at`, `updated_at`.
35. **`audit_logs`**: `id`, `actor_user_id` (FK nullable), `action`, `entity_type`, `entity_id`, `old_values` (JSONB), `new_values` (JSONB), `ip_address`, `created_at`.
