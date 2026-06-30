# Mango People News v2 — Next.js Migration

## Project
- **Next.js 16.2.9** App Router + Tailwind CSS v4
- **Dev:** `BACKEND_API_URL=http://localhost:5000/api/v1`
- **Prod:** `BACKEND_API_URL=https://api.mangopeoplenews.com/api/v1`

## Goal
Phase 4 (testing + E2E) is mostly complete — **170 tests (9 files)** all passing with Vitest + jsdom, Playwright E2E configured for Chromium with dev server auto-start. Phase 3 (Vite → Next.js port) is fully done.

## Architecture

### Auth (two-cookie httpOnly)
- `mpn_token` — accessToken (short-lived)
- `mpn_refresh` — refreshToken (sent in body to `/auth/refresh` on 401)
- Proxy uses cookie-based auth; Client Components call `/api/backend/*` proxy

### Layout Hierarchy
- **Root** (`app/layout.tsx`) — fonts, metadata, ThemeProvider, AuthProvider, CategoriesProvider
- **`(public)`** — Navbar + Footer wrapper for public pages
- **`(auth)`** — bare pass-through for login/register/etc.
- **`admin/`** — sidebar admin layout

### Key Files
| Path | Purpose |
|------|---------|
| `proxy.ts` | Route guard: blocks `/admin/*` without cookie, redirects `/login`/`/register` when cookie present |
| `lib/api/auth-helpers.ts` | Auth cookie names, set/clear cookie helpers |
| `lib/auth/AuthContext.tsx` | Client auth state + login/logout/register/refresh |
| `lib/theme/ThemeProvider.tsx` | Theme toggle, cookie-based persistence |
| `lib/categories/CategoriesProvider.tsx` | Category context for nav/filters |
| `lib/admin/AdminContext.tsx` | Admin dashboard state (stats, articles, users, etc.) |
| `lib/apiCache.ts` | In-memory cache with TTL + stale-while-revalidate |
| `lib/api/server.ts` | Server-only fetch wrapper for Server Components |
| `lib/utils.ts` | formatCount, timeAgo, cloudinaryUrl, etc. |
| `components/admin/SiteAnalyticsContent.tsx` | Site analytics page content (recharts, dynamically imported) |
| `components/admin/ArticleAnalyticsContent.tsx` | Article analytics page content (recharts, dynamically imported) |

### Route Groups
| Group | Routes | Layout |
|-------|--------|--------|
| `(public)` | `/`, `/about`, `/contact`, `/team`, `/newsletter`, `/privacy`, `/terms`, `/disclaimer`, `/articles`, `/article/[slug]`, `/category/[slug]`, `/search`, `/trending`, `/saved`, `/account`, `/user/[userId]` | Navbar + Footer |
| `(auth)` | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/magic-verify` | Bare |
| `admin` | `/admin/dashboard`, `/admin/articles`, `/admin/analytics/[id]`, `/admin/categories`, `/admin/users`, `/admin/newsletter`, `/admin/settings`, `/admin/homepage`, `/admin/review`, `/admin/editor`, `/admin/editor/new`, `/admin/editor/[id]` | AdminLayout sidebar |
| API | `/api/auth/*` (10 routes), `/api/backend/[...path]` | — |

### Redirects (next.config.ts)
- `/privacy-policy` → `/privacy` (301)
- `/terms-and-conditions` → `/terms` (301)
- `/auth/verify-email` → `/verify-email` (301)
- `/auth/magic` → `/magic-verify` (301)
- `/admin` → `/admin/dashboard` (editor/super_admin) or `/admin/editor` (author)

### Admin Editor
- `components/editor/AdminEditorPage.tsx` — shared create/edit component
- `components/editor/CoverImageEditor.tsx` — crop/zoom editor with presets
- `app/admin/editor/page.tsx` — article list (search, filter, paginate)
- `app/admin/editor/[id]/page.tsx` — edit existing
- `app/admin/editor/new/page.tsx` — create new

### Theme Init (no-FOUC)
- `<Script strategy="beforeInteractive">` in `<body>` (Next.js hoists to `<head>`)
- Reads `mpn_theme` cookie or `prefers-color-scheme`, sets `dark` class on `<html>` before hydration

### Script loading (Performance Optimization)
- All external scripts use `next/script` component (not raw `<script>` tags)
- Theme init: `strategy="beforeInteractive"` — runs before React hydrates
- GA gtag.js + config: `strategy="afterInteractive"` — non-blocking
- AdSense and Subscribe with Google (SWG) removed — were unused
- JSON-LD structured data stays as raw `<script type="application/ld+json">` in `<head>`

### Dynamic Imports (Code Splitting)
- Admin editor pages (`/admin/editor/new`, `/admin/editor/[id]`) — TipTap + CoverImageEditor dynamically imported with `{ ssr: false }`
- Analytics pages (`/admin/analytics`, `/admin/analytics/[id]`) — recharts chart content extracted to `components/admin/SiteAnalyticsContent.tsx` and `components/admin/ArticleAnalyticsContent.tsx`, dynamically imported
- SearchOverlay in Navbar — dynamically imported with `{ ssr: false }` (only loads when user triggers search)
- DailyAISummary — already dynamically imported in HomeClient.tsx

## Tests
- **170 tests** across 9 files — all passing with Vitest + jsdom
- `__tests__/utils.test.ts` (21) — core utilities
- `__tests__/apiCache.test.ts` (14) — cache key generation, TTL, eviction
- `__tests__/auth-helpers.test.ts` (18) — cookie parsing, token refresh helpers
- `__tests__/auth-routes.test.ts` (19) — auth API route handlers via NextResponse
- `__tests__/cover-image-editor.test.tsx` (22) — crop utilities, component rendering, zoom/preset/slider interactions
- `__tests__/theme-provider.test.tsx` (8) — theme toggle, cookie persistence, dark class, error on missing provider
- `__tests__/auth-context.test.tsx` (8) — AuthProvider, login/logout/refresh flow, enriched error handling, role detection
- `__tests__/api-integration.test.ts` (39) — integration tests for articles, auth, admin, and categories API client modules
- **E2E**: Playwright (Chromium) configured in `playwright.config.ts` with dev server auto-start. Tests in `e2e/`:
  - `home.spec.ts` — homepage load, navbar/footer visibility, theme toggle
  - `navigation.spec.ts` — 404 page, login/register/about/contact pages, legacy URL redirects, admin redirect
  - Run with `npm run test:e2e`
- Test commands: `npm test` (Vitest), `npm run test:e2e` (Playwright), `npm run test:watch` (Vitest watch)

## Key Decisions
- No `tailwind.config.js` — Tailwind v4 uses `@import "tailwindcss"` in CSS + `@theme` directive
- All API calls go through `/api/backend/*` proxy (except auth routes which have dedicated handlers)
- Server Components use `apiFetch<T>()` from `lib/api/server.ts` for ISR
- **Playwright E2E**: Chromium-only (headless), dev server auto-starts via `webServer` config; tests in `e2e/` directory.
- Client Components use `fetch('/api/backend/...')` directly
- Backend refresh: POST `/auth/refresh` with `body.refreshToken` from `mpn_refresh` cookie
- Build output: 47 routes (2 static, 45 dynamic), zero warnings
- **Script loading**: All external scripts use `next/script` with proper strategies — `beforeInteractive` for theme init, `afterInteractive` for GA. No raw `<script>` tags in `<head>`. AdSense and SWG removed (unused).
- **Dynamic imports**: Admin editor (TipTap), analytics charts (recharts), and SearchOverlay are loaded via `next/dynamic` with `{ ssr: false }` to keep them out of the main bundle.

## Phase 3 Completion
All Vite pages ported to Next.js App Router with matching layouts:
- 16 public pages → `(public)` route group
- 6 auth pages → `(auth)` route group
- 12 admin pages → `admin/` route group
- 4 route path redirects for legacy URL compatibility
- Custom 404 page at `app/not-found.tsx`
- Admin index redirect at `app/admin/page.tsx`
