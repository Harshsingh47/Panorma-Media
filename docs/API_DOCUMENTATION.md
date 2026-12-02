# API DOCUMENTATION — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Conventions & Response Envelope

All API routes live under `/api/*`, validate inputs via Zod, enforce RBAC server-side, and return a standardized JSON envelope:

```json
// Success
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 24, "total": 120, "totalPages": 5 }
}

// Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": []
  }
}
```

### Standard HTTP Status Codes
- `200 OK` / `201 Created`: Successful read or mutation
- `400 Bad Request`: Validation or malformed payload error
- `401 Unauthorized`: Missing or invalid session cookie
- `403 Forbidden`: Insufficient role or resource ownership violation
- `404 Not Found`: Missing resource
- `409 Conflict`: Duplicate record (slug, email, external UUID)
- `429 Too Many Requests`: Rate limit exceeded

---

## 2. Endpoint Groups & RBAC Matrix

### 2.1 `/api/auth`
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register listener/owner/advertiser + send verification |
| `POST` | `/api/auth/login` | Public | Verify credentials, issue HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Authenticated | Clear session cookie |
| `POST` | `/api/auth/verify-email` | Public | Consume verification token |
| `GET` | `/api/auth/me` | Authenticated | Return current user profile & linked capabilities |

### 2.2 `/api/stations` & `/api/categories` & `/api/locations`
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/stations` | Public | Paginated approved stations (`q`, `country`, `state`, `city`, `language`, `category`, `status`, `sort`) |
| `GET` | `/api/stations/[slug]` | Public | Full approved station detail, streams, schedules, related stations |
| `POST` | `/api/stations` | `ADMIN` | Directly create and optionally publish a station |
| `PATCH` | `/api/stations/[id]` | `ADMIN` / Authorized `STATION_OWNER` | Update station profile (owners restricted from admin-only flags like `isFeatured` or `status=APPROVED`) |
| `DELETE` | `/api/stations/[id]` | `ADMIN` | Archive or soft-delete station |
| `GET` | `/api/categories` | Public | Active radio genres/categories |
| `POST/PATCH` | `/api/categories` | `ADMIN` | Manage categories |
| `GET` | `/api/locations` | Public | Countries, states, and cities with active station counts |
| `POST/PATCH` | `/api/locations` | `ADMIN` | Manage locations and languages |

### 2.3 `/api/station-applications`, `/api/station-streams`, `/api/stream-health`, `/api/radio-discovery`
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/station-applications` | `STATION_OWNER` / Public (with account creation) | Submit new station or claim existing station |
| `GET` | `/api/station-applications` | `ADMIN` / Owner (own only) | List applications |
| `PATCH` | `/api/station-applications/[id]/review` | `ADMIN` | Approve, reject, or request changes |
| `POST/PATCH` | `/api/station-streams` | `ADMIN` / Authorized `STATION_OWNER` | Add/update primary & fallback streams |
| `POST` | `/api/stream-health/check` | `ADMIN` / Authorized `STATION_OWNER` | SSRF-safe live probe of stream URL |
| `GET` | `/api/radio-discovery/search` | `ADMIN` | Proxy search to Radio Browser mirrors with caching |
| `POST` | `/api/radio-discovery/import` | `ADMIN` | Normalize, deduplicate, and import selected station as unverified `PENDING` |

### 2.4 `/api/favourites`, `/api/listening-history`, `/api/schedules`, `/api/users`
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET/POST/DELETE` | `/api/favourites` | `LISTENER`+ | Manage favourite & followed stations |
| `POST` | `/api/listening-history` | Public (anonymous) / Authenticated | Record play start/heartbeat/stop telemetry |
| `GET` | `/api/listening-history` | `LISTENER`+ | View personal listening history & recently played |
| `GET/POST/PATCH/DELETE` | `/api/schedules` | Public (`GET`) / Owner & Admin (write) | Manage weekly radio show schedules |
| `GET/PATCH` | `/api/users` | `ADMIN` / Self (`profile`) | Profile management & admin user governance |

### 2.5 `/api/advertisements`, `/api/ad-placements`, `/api/campaigns`, `/api/ad-analytics`, `/api/advertisers`
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/advertisements/serve` | Public | Centralized Ad Delivery Engine: returns eligible ad by placement, station, geo, device & priority |
| `GET/POST/PATCH` | `/api/advertisements` | `STATION_OWNER` (own station ads) / `ADMIN` | Manage creatives (enforces `STATION_OWNED` vs `PLATFORM_CAMPAIGN` separation) |
| `GET/POST/PATCH` | `/api/campaigns` | `ADVERTISER` (own) / `ADMIN` | Create/manage multi-station campaigns |
| `POST` | `/api/ad-analytics/impression` | Public | Deduplicated, bot-filtered impression counter |
| `POST` | `/api/ad-analytics/click` | Public | Deduplicated click tracker |
| `GET` | `/api/ad-analytics/report` | Owner / Advertiser / Admin (scoped) | Impressions, clicks, CTR, device & date breakdown |
| `GET/PATCH` | `/api/advertisers` | `ADVERTISER` (self) / `ADMIN` | Business profile & advertiser verification |

### 2.6 `/api/subscriptions`, `/api/payments`, `/api/revenue`, `/api/notifications`, `/api/admin`
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/subscriptions/plans` | Public | View subscription plans & pricing |
| `POST` | `/api/subscriptions/checkout` | `STATION_OWNER` / `ADMIN` | Initiate plan subscription or upgrade |
| `POST` | `/api/payments/webhook` | Payment Gateway (HMAC verified) | Process asynchronous payment & renewal events |
| `GET/POST` | `/api/revenue` | `STATION_OWNER` (own) / `ADMIN` | View revenue shares, statements, and trigger settlements |
| `GET/PATCH` | `/api/notifications` | Authenticated | Fetch and mark notifications read |
| `GET/POST/PATCH` | `/api/admin/*` | `ADMIN` | Super-admin overview KPIs, CMS, moderation reports, audit logs, settings |
