# DEPLOYMENT GUIDE — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Prerequisites

- **Node.js**: v22.x LTS
- **PostgreSQL**: v17+ (Local, Managed RDS, Supabase, or Neon Postgres)
- **Object Storage**: S3-compatible bucket (AWS S3, Cloudflare R2, or Neon Object Storage) with public CDN URL for station logos and ad banners
- **SMTP Provider**: Resend, Postmark, Amazon SES, or authenticated SMTP relay
- **Payment Provider**: Razorpay account (India INR) or configured `PAYMENT_PROVIDER`
- **Reverse Proxy / Hosting**: Vercel, Node.js container on VPS/ECS/Cloud Run behind HTTPS (mandatory for browser audio/MediaSession & secure cookies)

---

## 2. Environment Variables

Create `.env` (never commit secrets to version control):

```env
# Application
NODE_ENV=production
APP_URL=https://your-domain.com
AUTH_SECRET=<64-char-cryptographically-random-hex>

# Database (PostgreSQL)
DATABASE_URL=postgresql://user:password@host:5432/radio_platform?sslmode=require

# Radio Browser API Mirrors (comma-separated, ordered by preference)
RADIO_BROWSER_MIRRORS=https://de1.api.radio-browser.info,https://fi1.api.radio-browser.info,https://nl1.api.radio-browser.info
RADIO_BROWSER_USER_AGENT=AirWaveAtlas/1.0 (+https://your-domain.com)
RADIO_BROWSER_TIMEOUT_MS=5000

# Storage
STORAGE_DRIVER=s3
S3_BUCKET=radio-platform-media
S3_REGION=auto
S3_ENDPOINT=https://<account>.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=<key>
S3_SECRET_ACCESS_KEY=<secret>
CDN_BASE_URL=https://cdn.your-domain.com

# Email
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASS=<api-key>
EMAIL_FROM=noreply@your-domain.com

# Payments (Razorpay)
PAYMENT_PROVIDER=razorpay
RAZORPAY_KEY_ID=<key_id>
RAZORPAY_KEY_SECRET=<key_secret>
RAZORPAY_WEBHOOK_SECRET=<webhook_secret>

# Optional Redis (Distributed Rate Limit & Cache)
REDIS_URL=redis://...
```

---

## 3. Build, Migration & Startup Steps

```bash
# 1. Install dependencies
npm ci

# 2. Generate Prisma Client
npx prisma generate

# 3. Apply production database migrations
npx prisma migrate deploy

# 4. Seed initial reference data (only on fresh install; idempotent)
npx prisma db seed

# 5. Build Next.js production bundle
npm run build

# 6. Start server
npm run start
```

---

## 4. Background Jobs & Monitoring

- **Stream Health Monitor**: Trigger `/api/internal/cron/stream-health` via scheduled cron (e.g., every 15 minutes) protected by a bearer `CRON_SECRET` header to batch-check active streams in controlled concurrency pools without blocking request threads.
- **Database Backups**: Automated daily `pg_dump` or managed point-in-time recovery (PITR) snapshots stored encrypted off-site with 30-day retention.
- **Observability**: Structured JSON request/error logging, slow-query monitoring on PostgreSQL, and uptime probes on `/api/health`.
