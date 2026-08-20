# BRICS Innovation — AI for Digital Public Infrastructure

A cinematic, production-ready web application that turns citizen signals into infrastructure intelligence. The platform combines a dark, editorial landing page with a full authentication flow, onboarding, and an authenticated workspace featuring dashboards, signal exploration, and AI-powered insights — all backed by a real Supabase database.

## Tech Stack

- **React 18** — UI framework
- **TypeScript** — type safety
- **Vite** — build tooling and dev server
- **Tailwind CSS** — styling
- **lucide-react** — icons
- **React Router v7** — routing
- **Supabase** — authentication, PostgreSQL database, Row Level Security

## Project Structure

```
src/
  auth/          — Auth context, protected route guards
  components/    — Shared UI components (landing page + auth)
  hooks/         — Reusable React hooks
  layouts/       — App shell (sidebar, topbar, mobile drawer)
  lib/           — Supabase client (single instance)
  pages/         — Route pages (landing, auth, app)
  services/      — Typed service layer (signals, insights, notifications)
  types/         — TypeScript type definitions + DB row types

supabase/
  migrations/    — SQL migration files (apply in order)
  seed.sql       — Demo seed data (development only)

BACKEND.md        — Backend architecture documentation
SUPABASE_SETUP.md — Step-by-step Supabase configuration guide
```

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Set up Supabase

See **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)** for the complete step-by-step guide including:
- Creating a Supabase project
- Applying all database migrations in order
- Configuring authentication settings
- Loading demo seed data

### 4. Run locally

```bash
npm run dev
```

App available at [http://localhost:5173](http://localhost:5173)

## Other Commands

```bash
npm run build       # Production build → dist/
npm run preview     # Serve production build locally
npm run typecheck   # TypeScript type check (no emit)
npm run lint        # ESLint
```

## Database Tables

| Table | Purpose |
|---|---|
| `profiles` | User profile data (name, role, interests, onboarding state) |
| `citizen_signals` | Infrastructure signals from citizens |
| `ai_insights` | AI-generated (and demo) infrastructure insights |
| `user_notification_preferences` | Per-user notification toggle settings |

All tables have **Row Level Security** enabled. See [BACKEND.md](./BACKEND.md) for full schema documentation.

## Data Honesty

All seed data is clearly labeled:
- `source = 'demo'` on signal records
- `source_type = 'demo'` on insight records
- The UI displays these labels so users always know the data origin

No real-world infrastructure statistics are represented as factual.

## Features

- **Landing page** — cinematic hero with cursor-following spotlight, infrastructure network visualization, editorial sections
- **Authentication** — sign up, sign in, forgot password, reset password, email verification (all Supabase Auth)
- **Onboarding** — 3-step flow: interests + role selection, persisted to database
- **Dashboard** — live signal activity counts, recent AI insights, priority areas, recent signals (all from database)
- **Explore** — infrastructure network visualization with real signal counts per category
- **Signals** — server-side search, category + status filters, pagination
- **AI Insights** — editorial insight cards from database with category filter
- **Profile** — view and update personal info, role, and interests (persisted to Supabase)
- **Settings** — password change, notification preferences (persisted to database)
- **Responsive** — desktop sidebar, mobile drawer, mobile-first auth pages
- **Accessible** — semantic HTML, keyboard navigation, focus states
