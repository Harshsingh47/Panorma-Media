# UI DESIGN GUIDELINES — Multi-Station Online Radio Streaming & Advertising Platform

## 1. Aesthetic Direction

- **Theme**: Clean, editorial light surface (`#F8FAFC` canvas, `#FFFFFF` cards) paired with a high-contrast **dark audio player dock** (`#0F172A` slate-900) so the active radio stream feels tactile, grounded, and unmistakable across all pages.
- **Anti-Patterns Avoided**: Excessive neon gradients, cluttered legacy radio directories, oversized intrusive ad banners, uneven spacing, and fake animated equalizer bars pretending audio is playing when idle.

---

## 2. Design Tokens

### 2.1 Color Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F8FAFC` | Main page background |
| `--bg-surface` | `#FFFFFF` | Station cards, dashboard panels, modals |
| `--bg-subtle` | `#F1F5F9` | Secondary surfaces, hover states, skeleton loaders |
| `--bg-player` | `#0F172A` | Persistent global audio player & dark player cards |
| `--text-primary` | `#0F172A` | Headings, station titles |
| `--text-secondary` | `#475569` | Metadata, descriptions |
| `--text-muted` | `#64748B` | Captions, timestamps |
| `--brand-primary` | `#4F46E5` (Indigo 600) | Primary CTAs, active nav, play accents |
| `--brand-hover` | `#4338CA` (Indigo 700) | Button hover |
| `--brand-tint` | `#EEF2FF` (Indigo 50) | Selected category pills, active dashboard tabs |
| `--status-live` | `#10B981` (Emerald 500) | `ONLINE` / live broadcast badge |
| `--status-warn` | `#F59E0B` (Amber 500) | `UNSTABLE` / `CONNECTING` / pending review |
| `--status-error` | `#EF4444` (Red 500) | `OFFLINE` / playback error |
| `--border-subtle` | `#E2E8F0` | Hairline borders & dividers |

### 2.2 Typography
- **Primary Font**: `Plus Jakarta Sans` (headings & UI) + `Inter` (body) + `JetBrains Mono` (stream URLs, bitrates, API keys, timestamps).
- **Scale**:
  - Hero H1: `2.5rem`–`3.25rem` (`font-extrabold`, tight tracking `-0.025em`)
  - Section H2: `1.5rem` (`font-bold`)
  - Card Title: `1rem`–`1.125rem` (`font-semibold`, single-line truncate or 2-line clamp)
  - Body: `0.9375rem` (`15px`), line-height `1.6`
  - Metadata badge: `0.75rem` (`12px`, `font-medium`)

### 2.3 Spacing, Radii & Elevation
- Spacing scale: `4px` base grid (`4, 8, 12, 16, 24, 32, 48, 64`).
- Card radius: `16px` (`rounded-2xl`), Button/Input radius: `10px` (`rounded-xl`), Pill badges: `9999px` (`rounded-full`).
- Elevation: Hairline `1px solid #E2E8F0` with subtle shadow `0 1px 3px rgba(15,23,42,0.04)` lifting on hover to `0 10px 25px -5px rgba(15,23,42,0.08)`.

---

## 3. Core Component Specifications

1. **Station Card**:
   - Square `56×56` or `64×64` crisp station logo with graceful fallback monogram.
   - Station Name, Country/City, Language + primary Genre badge, Live/Offline status dot.
   - Primary circular **Play / Pause** button (shows buffering spinner when `CONNECTING`, pulse dot when `PLAYING` this exact station).
   - Favourite heart icon button + "Details" link to `/station/[slug]`.
2. **Global Persistent Audio Player Bar**:
   - Fixed bottom bar (`76px` height on desktop, compact `68px` on mobile) with `pb-safe`.
   - Left: Station logo, clickable station name (links to `/station/[slug]`), live status pill (`LIVE`, `BUFFERING`, `ERROR`).
   - Center: Play/Pause button, Retry (on error).
   - Right: Volume slider, Mute button, Close/Stop button.
3. **Ad Slot Component**:
   - Clearly labeled subtle `"Sponsored"` micro-tag.
   - Responsive aspect-ratio containers (`object-cover`) matching `TOP_BANNER`, `BELOW_PLAYER`, `SIDEBAR`, `BOTTOM_BANNER`, `MOBILE_BANNER`.
   - Collapses cleanly when no active eligible ad is returned (no empty placeholder boxes).
4. **Four Distinct Visual Experiences**:
   - **Public Site**: Airy top navbar + hero + grid discovery + bottom player dock.
   - **Listener Dashboard**: Compact personal sidebar + saved stations & history cards.
   - **Station Owner Dashboard**: Emerald/Indigo studio-management shell with stream health diagnostics and schedule calendar.
   - **Advertiser Dashboard**: Campaign performance cards, creative preview gallery, and invoice tables.
   - **Admin Dashboard**: High-density operational console with left rail navigation, status filter tabs, bulk review drawers, and audit trails.

---

## 4. Accessibility & Responsiveness

- Breakpoints: Mobile (`< 640px`), Tablet (`640px–1023px`), Desktop (`>= 1024px`).
- All interactive controls keyboard-focusable (`focus-visible:ring-2 ring-indigo-600`).
- Contrast ratio >= `4.5:1` for text; `aria-label` on icon-only Play, Pause, Mute, Favourite, and Close buttons.
- Bottom padding automatically reserved on pages when the Global Player Bar is visible so footer links and pagination are never obscured.
