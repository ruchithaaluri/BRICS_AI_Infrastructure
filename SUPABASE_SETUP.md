# Supabase Setup Guide
## BRICS — AI for Digital Public Infrastructure

---

## Prerequisites

- A [Supabase](https://supabase.com) account (free tier is sufficient for development)
- Node.js 18+ and npm

---

## Step 1 — Create a Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **New project**
3. Choose an organization, enter a project name, set a strong database password, and select a region
4. Wait for the project to be provisioned (~1–2 minutes)

---

## Step 2 — Get Your API Keys

1. In the Supabase dashboard, go to **Settings → API**
2. Copy:
   - **Project URL** (e.g. `https://abcdefghijklm.supabase.co`)
   - **anon / public key** (the long JWT string under "Project API keys → anon public")

> **Never copy the `service_role` key into the frontend.**

---

## Step 3 — Configure Environment Variables

1. Copy `.env.example` to `.env` in the project root:
   ```
   cp .env.example .env
   ```

2. Open `.env` and fill in your values:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. **Never commit `.env`** — it is already in `.gitignore`.

---

## Step 4 — Apply Database Migrations

Run each migration file in order via the **Supabase SQL Editor**:

1. Open your project at [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Go to **SQL Editor** (left sidebar)
3. Click **+ New query**
4. Copy-paste and run each migration file **in order**:

| Order | File | Description |
|---|---|---|
| 1 | `supabase/migrations/20260817094905_create_profiles_table.sql` | User profiles table |
| 2 | `supabase/migrations/20260819001_handle_new_user_trigger.sql` | Auto-create profile on signup |
| 3 | `supabase/migrations/20260819002_citizen_signals.sql` | Citizen signals table |
| 4 | `supabase/migrations/20260819003_ai_insights.sql` | AI insights table |
| 5 | `supabase/migrations/20260819004_user_notification_preferences.sql` | Notification preferences |

After each run, check the output for errors before proceeding to the next.

---

## Step 5 — Load Seed Data (Optional — Development Only)

The seed file contains clearly labeled **DEMO DATA** to populate the app with example signals and insights during development.

> ⚠️ This data is NOT real-world data. Do not present it as real infrastructure intelligence.

1. In the Supabase SQL Editor, create a new query
2. Copy-paste the contents of `supabase/seed.sql`
3. Run it

The seed inserts 10 demo citizen signals and 6 demo AI insights.

---

## Step 6 — Configure Authentication Settings

### Email Confirmation
1. In the Supabase dashboard, go to **Authentication → Settings**
2. Under **Email Auth**, decide whether to require email confirmation before login
   - **Recommended for production:** Enable "Confirm email"
   - **For development/testing:** You can disable this to skip verification emails

### Password Reset Redirect URL
1. In the Supabase dashboard, go to **Authentication → URL Configuration**
2. Under **Redirect URLs**, add:
   ```
   http://localhost:5173/reset-password
   ```
   This allows the password reset link to redirect back to the local dev server.

3. For production, also add your production domain:
   ```
   https://your-production-domain.com/reset-password
   ```

### Site URL
1. In **Authentication → URL Configuration → Site URL**, set:
   ```
   http://localhost:5173
   ```
   (Update to your production domain when deploying)

---

## Step 7 — Run Locally

```bash
cd project
npm install
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173).

---

## Step 8 — Verify Setup

After completing the above steps:

1. Open [http://localhost:5173](http://localhost:5173)
2. Click **Get Started** → **Create account**
3. Sign up with any email/password
4. You should either:
   - Be redirected to `/verify-email` (if email confirmation is enabled), **or**
   - Be sent to `/onboarding` (if email confirmation is disabled)
5. Complete onboarding → you should land on `/app/dashboard`
6. If seed data was loaded, the Dashboard, Signals, and Insights pages should show demo data

---

## Troubleshooting

### "Supabase is not configured" warning on login page
- Check that `.env` exists and contains both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Restart the dev server after editing `.env`: `npm run dev`

### Profile not created after signup
- Ensure migration `20260819001_handle_new_user_trigger.sql` was applied
- Check **Supabase → Logs → Edge Functions** for trigger errors
- The frontend also performs a fallback upsert, so check the `profiles` table in **Supabase → Table Editor**

### Password reset link not working
- Ensure the redirect URL `http://localhost:5173/reset-password` is added in **Authentication → URL Configuration**

### RLS blocking queries
- Check **Supabase → Logs → API** for 403/406 errors
- Verify you are signed in (the session must be active)
- Verify all migration files were applied

### Signals or Insights page shows empty state
- Run `supabase/seed.sql` in the SQL Editor to load demo data
- Check the `citizen_signals` and `ai_insights` tables in **Table Editor**

---

## Using Supabase CLI (Advanced)

If you prefer using the CLI:

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Push all migrations
supabase db push

# Seed data (runs seed.sql)
supabase db reset --linked   # WARNING: wipes all data first
```

> `supabase db reset` wipes the database before seeding. Use it only in development.

---

## Production Deployment

1. Set environment variables in your hosting provider (Vercel, Netlify, etc.):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

2. Add your production domain to Supabase:
   - **Authentication → URL Configuration → Site URL**: `https://your-domain.com`
   - **Redirect URLs**: `https://your-domain.com/reset-password`

3. Build the production bundle:
   ```bash
   npm run build
   ```

4. Deploy the `dist/` folder to your hosting provider.
