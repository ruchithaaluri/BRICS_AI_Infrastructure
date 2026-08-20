# Backend Architecture
## BRICS — AI for Digital Public Infrastructure

---

## Architecture Overview

```
React / Vite (browser)
        ↓
src/lib/supabase.ts          ← single Supabase client
        ↓
src/services/                ← typed service layer
  signals.ts
  insights.ts
  notifications.ts
        ↓
Supabase JS client (@supabase/supabase-js)
        ↓
Supabase Auth                ← session management
        ↓
PostgreSQL + Row Level Security
        ↓
(future) Supabase Edge Functions for AI / privileged operations
```

No custom Express/Node/FastAPI server is used. All backend operations go through the Supabase client with RLS enforcing security at the database layer.

---

## Database Tables

### `profiles`
Stores user profile data created at signup.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` PK | References `auth.users(id)` |
| `first_name` | `text` | Default `''` |
| `last_name` | `text` | Default `''` |
| `role` | `text` | Selected during onboarding |
| `interests` | `text[]` | Selected infrastructure categories |
| `onboarded` | `boolean` | `false` until onboarding complete |
| `created_at` | `timestamptz` | Auto |
| `updated_at` | `timestamptz` | Auto-updated by trigger |

**RLS:** Owner-scoped SELECT / INSERT / UPDATE only.

---

### `citizen_signals`
Stores citizen infrastructure signals (real and demo).

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` PK | Auto |
| `user_id` | `uuid` nullable | References `auth.users(id)`, NULL for demo/imported |
| `category` | `text` | One of 7 infrastructure categories |
| `region` | `text` | Free-text region name |
| `country_code` | `text` | Default `'XX'` |
| `status` | `text` | `new \| analyzed \| triaged \| resolved \| archived` |
| `priority` | `text` | `low \| medium \| high \| critical` |
| `message` | `text` | Signal content |
| `source` | `text` | `demo \| user_submitted \| imported \| external` |
| `created_at` | `timestamptz` | Auto |
| `updated_at` | `timestamptz` | Auto-updated by trigger |

**RLS:**
- Authenticated users: SELECT all signals (user_id not exposed in service layer)
- Authenticated users: INSERT own signals only (source must be `user_submitted`, user_id must match `auth.uid()`)
- Authenticated users: UPDATE / DELETE own signals only

**Indexes:** `category`, `status`, `priority`, `created_at DESC`, `region`, `user_id`

**Safe public view:** `citizen_signals_public` — excludes `user_id`

---

### `ai_insights`
Stores AI-generated and demo infrastructure insights.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` PK | Auto |
| `title` | `text` | Required |
| `summary` | `text` | Brief description |
| `context` | `text` | Signal analysis context |
| `implication` | `text` | Infrastructure implication |
| `recommendation` | `text` | Recommended action |
| `category` | `text` nullable | Infrastructure category |
| `signal_count` | `integer` | Number of signals analyzed |
| `confidence` | `numeric(4,2)` | 0.0 – 1.0 |
| `status` | `text` | `active \| archived \| draft` |
| `source_type` | `text` | `demo \| ai \| imported` |
| `created_at` | `timestamptz` | Auto |
| `updated_at` | `timestamptz` | Auto-updated by trigger |

**RLS:**
- Authenticated users: SELECT where `status = 'active'` only
- No INSERT/UPDATE/DELETE from browser (blocked by RLS — seed data or Edge Functions only)

**Indexes:** `category`, `created_at DESC`, `status`, `source_type`

---

### `user_notification_preferences`
Stores per-user notification toggle preferences.

| Column | Type | Default |
|---|---|---|
| `user_id` | `uuid` PK | References `auth.users(id)` |
| `email_notifications` | `boolean` | `true` |
| `infrastructure_alerts` | `boolean` | `true` |
| `ai_insight_notifications` | `boolean` | `false` |
| `updated_at` | `timestamptz` | Auto |

**RLS:** Owner-scoped SELECT / INSERT / UPDATE only.

---

## Authentication

Powered entirely by **Supabase Auth**.

| Flow | Method | Notes |
|---|---|---|
| Sign Up | `signUp()` | Creates auth user + triggers profile creation |
| Sign In | `signInWithPassword()` | Returns session |
| Sign Out | `signOut()` | Clears session |
| Forgot Password | `resetPasswordForEmail()` | Sends reset email |
| Reset Password | `updateUser({ password })` | Requires active session from reset link |
| Session Persistence | Automatic | `persistSession: true`, `autoRefreshToken: true` |
| Auth State Changes | `onAuthStateChange()` | Listener in `AuthContext.tsx` |

### Profile Creation — Safe Trigger Pattern

A database trigger (`handle_new_user`) fires after every new `auth.users` INSERT and creates the corresponding `profiles` row automatically using `raw_user_meta_data` (first_name, last_name).

The frontend also performs a `upsert` with `ignoreDuplicates: true` as a safety fallback. This means profile creation is safe even if a user attempts signup twice before verifying their email.

---

## Service Layer

All Supabase queries from pages go through the typed service layer in `src/services/`:

| File | Responsibility |
|---|---|
| `signals.ts` | Signal list/filter/search, category counts, recent signals, priority areas |
| `insights.ts` | Insight list/filter, recent insights |
| `notifications.ts` | Load and save notification preferences |

Pages never contain raw Supabase queries — all DB access goes through the service layer.

---

## Row Level Security

All tables have RLS enabled. The browser is never trusted for authorization.

**Security rules enforced at the database level:**
- User A cannot read User B's private profile
- User A cannot update User B's profile
- User A cannot update or delete another user's signals
- Unauthenticated users cannot read any `profiles`, `citizen_signals`, `ai_insights`, or `user_notification_preferences` rows
- `user_id` is never returned in public signal queries (excluded in service layer)
- `ai_insights` INSERT/UPDATE is blocked from the browser entirely

---

## Data Honesty

All seed data (`supabase/seed.sql`) is clearly labeled:
- `source = 'demo'` on all `citizen_signals` seed rows
- `source_type = 'demo'` on all `ai_insights` seed rows
- The UI displays these labels (`Demo`, `Demo Insight`) so users know the data is not real-world

When a real AI provider is connected via an Edge Function, `source_type` will be set to `'ai'`.

---

## Future: AI Edge Function Architecture

When an AI provider (e.g. Gemini, OpenAI) is connected:

```
Browser
  ↓  (POST /functions/v1/generate-ai-insight)
Supabase Edge Function
  ↓  (uses SUPABASE_SERVICE_ROLE_KEY stored as Supabase secret)
AI Provider API
  ↓  (validate + sanitize response)
INSERT into ai_insights with source_type = 'ai'
  ↓
Return safe result to browser
```

**The AI provider API key is NEVER exposed to the browser.** It must be stored as a Supabase secret and accessed only inside Edge Functions.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase anon (public) key |

`SUPABASE_SERVICE_ROLE_KEY` must NEVER be added to the frontend `.env`. It belongs only in Supabase Edge Function secrets.

---

## Migrations

| File | Purpose |
|---|---|
| `20260817094905_create_profiles_table.sql` | profiles table, RLS, updated_at trigger |
| `20260819001_handle_new_user_trigger.sql` | auto-create profile on auth user creation |
| `20260819002_citizen_signals.sql` | citizen_signals table, RLS, indexes, public view |
| `20260819003_ai_insights.sql` | ai_insights table, RLS, indexes |
| `20260819004_user_notification_preferences.sql` | notification preferences table, RLS |

Apply all migrations via the Supabase SQL Editor or `supabase db push`.
