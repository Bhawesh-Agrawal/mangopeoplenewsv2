# Mango People News v2

Business, markets and economy news for every Indian. A fast, SEO-focused news platform for reading articles, watching videos, browsing bite-sized stories, following the markets, and managing editorial content.

Live site: [mangopeoplenews.com](https://www.mangopeoplenews.com)

## Features

### For readers
- Home page with breaking news, hero stories, top stories, trending, latest videos and category sections
- Daily AI news summary and AI summaries on article pages
- Article pages with reading progress, likes, comments, saves, sharing, related stories and post-reading feedback
- Mango Bites — a feed of short, bite-sized news stories
- Videos section with a video player and linked articles
- Embedded articles, videos and Mango Bites inside article content
- Category browsing, full-text search and trending stories (today / week / month / all time)
- Live market ticker plus India and global market widgets
- Newsletter subscription
- Sign up / login with Google, email verification, magic-link login and password reset
- User profiles, saved articles, account settings and light/dark theme
- SEO-ready: per-page metadata, JSON-LD, dynamic sitemaps, Google News sitemap, robots.txt and llms.txt
- Responsive, server-rendered pages with loading states and code-split heavy components

### For editors and admins
- Dashboard with page views, visitors, organic clicks, impressions and publishing stats
- Rich-text article editor (TipTap) with drafts, publishing, cover image cropping, tags, featured/breaking flags and SEO fields
- Content mentions and embeds for articles, videos and Mango Bites
- Review queue for approving submitted articles
- Homepage editor with drag-and-drop section ordering
- Site and per-article analytics with charts
- Google Search Console insights: queries, pages and opportunities
- Operations overview
- Management for categories, users, newsletters, videos and Mango Bites
- Site settings

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- TipTap (rich-text editor)
- Recharts (analytics charts)
- dnd-kit (drag-and-drop)
- Vitest + Testing Library (unit tests)
- Playwright (end-to-end tests)
- Docker + Google Cloud Run

## Getting started

**Requirements:** Node.js 20+ and npm.

```bash
git clone https://github.com/Bhawesh-Agrawal/mangopeoplenewsv2.git
cd mangopeoplenewsv2
npm install
cp .env.example .env.local
```

Update `.env.local` with your values:

```env
# Backend API URL (must include the /api/v1 suffix)
BACKEND_API_URL=http://localhost:5000/api/v1

# Public site URL (used for sitemaps, metadata and JSON-LD)
SITE_URL=http://localhost:3000

# Optional integrations
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
```

Start the dev server:

```bash
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000) and expects the backend API to be available at `BACKEND_API_URL`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests with Vitest |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:e2e` | Run Playwright end-to-end tests |

## Project structure

```
app/
  (public)/     Public pages (home, articles, videos, Mango Bites, etc.)
  (auth)/       Login, register, password reset and verification pages
  admin/        Admin dashboard and management pages
  api/          Health check and backend proxy routes
components/     UI, article, editor, video, admin and layout components
hooks/          Client-side data and tracking hooks
lib/            API clients, auth, theme, categories, admin state and utilities
proxy.ts        Cookie-based route protection for admin pages
__tests__/      Vitest unit tests
e2e/            Playwright tests
public/         Static assets
```

## Architecture notes

- The browser talks to the backend through the `/api/backend/*` proxy, so the API URL and auth cookies stay server-side.
- Auth uses short-lived access tokens and refresh tokens in httpOnly cookies.
- Server Components fetch data directly for server rendering and revalidation; Client Components use the proxy.
- API responses use an in-memory cache with TTL and stale-while-revalidate.

## Deployment

Pushing to `master` triggers the GitHub Actions workflow that builds the Docker image and deploys it to Google Cloud Run. The backend must be reachable from the deployed service.

## Notes

This repository contains the frontend only and needs the Mango People News backend API. Admin routes require an account with an author, editor or super admin role.
