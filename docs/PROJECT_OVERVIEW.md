# PROJECT OVERVIEW — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Executive Summary

The **Multi-Station Online Radio Streaming & Advertising Platform** (working project codename: **AirWave Atlas**) is a centralized, scalable web directory, live audio streaming portal, and two-sided advertising marketplace connecting:

- **Radio Listeners** (guests and registered users) seeking to discover and stream stations globally by country, state, city, language, and genre without playback interruption.
- **Radio Station Owners** seeking digital distribution, audience analytics, program schedule management, direct station sponsorships, and platform-wide monetization.
- **Advertisers** seeking targeted audio-adjacent visual banner campaigns across specific stations, geographies, languages, categories, and devices.
- **Platform Administrators** governing station verification, broadcasting rights compliance, Radio Browser discovery imports, ad delivery & moderation, subscription billing, and revenue-share settlements.

---

## 2. Core Value Propositions

| Stakeholder | Key Capabilities |
| :--- | :--- |
| **Guest & Registered Listeners** | Zero-friction listening without forced login; global persistent audio player across page transitions; discovery by location, language, and genre; favourites, follow lists, listening history, and shareable SEO station pages. |
| **Radio Station Owners** | Free basic station listing; self-registration or claiming imported stations; primary & fallback stream URL management with automated health monitoring; program schedules; station-managed ad slots; revenue sharing on platform campaigns; tiered subscriptions. |
| **Advertisers** | Multi-station campaign builder with granular targeting (geo, language, genre, station, device); creative banner uploads; real-time impression, click, and CTR analytics; billing and invoice management. |
| **Platform Administrators** | End-to-end governance: Radio Browser discovery & controlled import, rights verification workflow, RBAC enforcement, centralized ad priority engine, dynamic homepage curation, subscription pricing, payments, and 70/30 revenue settlement ledgers. |

---

## 3. Architectural Principles

1. **Direct-to-Stream Playback (No Server Audio Relay)**: The browser player connects directly to station-provided streaming URLs (MP3, AAC, HLS via `hls.js`) so the application server never becomes a bandwidth bottleneck or unauthorized rebroadcaster.
2. **Database as Source of Truth**: External APIs (Radio Browser) are used strictly for admin-assisted discovery and metadata enrichment—never queried directly on public page loads. Only verified, approved stations appear publicly.
3. **Persistent Playback Across Navigation**: A single root-level `AudioPlayerProvider` manages one active audio instance across all Next.js App Router transitions.
4. **Strict Separation of Ad Inventories**: Station-managed sponsorships and platform-managed advertiser campaigns share a unified delivery engine with clear ownership boundaries, priority rules, and separate financial/analytics ledgers.
5. **Phase-Wise Delivery**: Built and verified strictly across 11 sequential phases, ensuring every layer is tested before moving forward.

---

## 4. Documentation Index

| Document | Purpose |
| :--- | :--- |
| [BUSINESS_REQUIREMENTS.md](./BUSINESS_REQUIREMENTS.md) | Commercial model, user personas, revenue sharing, subscription tiers, compliance rules |
| [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md) | Detailed functional specifications across public site, player, dashboards, and APIs |
| [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) | System topology, tech stack, external services, stream limitations, caching & SSRF protections |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | Full normalized PostgreSQL relational schema, relationships, indexes, and constraints |
| [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) | RESTful API endpoints, RBAC matrix, request/response envelopes, validation rules |
| [UI_DESIGN_GUIDELINES.md](./UI_DESIGN_GUIDELINES.md) | Design system tokens, typography, component specs, player UX, dashboard layouts |
| [DEVELOPMENT_PHASES.md](./DEVELOPMENT_PHASES.md) | Complete 11-phase roadmap, deliverables, and Phase 1 implementation plan |
| [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) | Live tracker updated at the completion of every development phase |
| [TESTING_DOCUMENTATION.md](./TESTING_DOCUMENTATION.md) | Unit, integration, E2E, stream reliability, and security testing strategy |
| [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) | Environment configuration, database migrations, CI/CD, backups, and production ops |
| [SECURITY_CHECKLIST.md](./SECURITY_CHECKLIST.md) | OWASP controls, SSRF mitigation, RBAC, upload hardening, and copyright compliance |
