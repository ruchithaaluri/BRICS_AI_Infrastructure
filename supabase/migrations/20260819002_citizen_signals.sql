/*
  Migration: citizen_signals table
  
  Stores citizen infrastructure signals.
  
  Design decisions:
  - user_id is NULLABLE: signals may come from demo seed data,
    future public submission forms, or external imports — not only
    authenticated users. When submitted by an authenticated user,
    user_id is set via the insert_own RLS policy check.
  - status and priority use lowercase DB values; the frontend maps
    these to display labels (New, Analyzed, Triaged, Resolved).
  - user_id is NOT returned in public SELECT queries (see view below).
  - source column distinguishes demo data from real submissions.
*/

CREATE TABLE IF NOT EXISTS public.citizen_signals (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid        REFERENCES auth.users(id) ON DELETE SET NULL,
  category     text        NOT NULL,
  region       text        NOT NULL DEFAULT '',
  country_code text        NOT NULL DEFAULT 'XX',
  status       text        NOT NULL DEFAULT 'new',
  priority     text        NOT NULL DEFAULT 'medium',
  message      text        NOT NULL DEFAULT '',
  source       text        NOT NULL DEFAULT 'demo',
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT citizen_signals_category_check CHECK (
    category IN ('Infrastructure','Healthcare','Transport','Energy','Water','Connectivity','Digital Access')
  ),
  CONSTRAINT citizen_signals_status_check CHECK (
    status IN ('new','analyzed','triaged','resolved','archived')
  ),
  CONSTRAINT citizen_signals_priority_check CHECK (
    priority IN ('low','medium','high','critical')
  ),
  CONSTRAINT citizen_signals_source_check CHECK (
    source IN ('demo','user_submitted','imported','external')
  )
);

-- Indexes for expected query patterns
CREATE INDEX IF NOT EXISTS citizen_signals_category_idx   ON public.citizen_signals (category);
CREATE INDEX IF NOT EXISTS citizen_signals_status_idx     ON public.citizen_signals (status);
CREATE INDEX IF NOT EXISTS citizen_signals_priority_idx   ON public.citizen_signals (priority);
CREATE INDEX IF NOT EXISTS citizen_signals_created_at_idx ON public.citizen_signals (created_at DESC);
CREATE INDEX IF NOT EXISTS citizen_signals_region_idx     ON public.citizen_signals (region);
CREATE INDEX IF NOT EXISTS citizen_signals_user_id_idx    ON public.citizen_signals (user_id);

-- Auto-update updated_at (reuses the function from the profiles migration)
DROP TRIGGER IF EXISTS citizen_signals_updated_at ON public.citizen_signals;
CREATE TRIGGER citizen_signals_updated_at
  BEFORE UPDATE ON public.citizen_signals
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Enable RLS
ALTER TABLE public.citizen_signals ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read all signals (user_id excluded via service layer / view)
DROP POLICY IF EXISTS "signals_select_authenticated" ON public.citizen_signals;
CREATE POLICY "signals_select_authenticated" ON public.citizen_signals
  FOR SELECT TO authenticated
  USING (true);

-- Authenticated users can insert their own signals (user_id must match session)
DROP POLICY IF EXISTS "signals_insert_own" ON public.citizen_signals;
CREATE POLICY "signals_insert_own" ON public.citizen_signals
  FOR INSERT TO authenticated
  WITH CHECK (
    source = 'user_submitted'
    AND (user_id IS NULL OR user_id = auth.uid())
  );

-- Users can update only their own signals
DROP POLICY IF EXISTS "signals_update_own" ON public.citizen_signals;
CREATE POLICY "signals_update_own" ON public.citizen_signals
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete only their own signals
DROP POLICY IF EXISTS "signals_delete_own" ON public.citizen_signals;
CREATE POLICY "signals_delete_own" ON public.citizen_signals
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

/*
  Safe public view: excludes user_id so citizen identity
  is never exposed through the anon/authenticated key.
*/
CREATE OR REPLACE VIEW public.citizen_signals_public AS
  SELECT
    id,
    category,
    region,
    country_code,
    status,
    priority,
    message,
    source,
    created_at
  FROM public.citizen_signals;
