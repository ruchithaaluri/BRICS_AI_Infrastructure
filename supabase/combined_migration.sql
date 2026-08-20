-- ================================================================
-- BRICS — AI for Digital Public Infrastructure
-- COMBINED MIGRATION + SEED DATA
-- Run this entire file in the Supabase SQL Editor (one paste, one click)
-- ================================================================

-- ----------------------------------------------------------------
-- 1. profiles table
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id         uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name text        NOT NULL DEFAULT '',
  last_name  text        NOT NULL DEFAULT '',
  role       text        NOT NULL DEFAULT '',
  interests  text[]      NOT NULL DEFAULT '{}',
  onboarded  boolean     NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON public.profiles;
CREATE POLICY "select_own_profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON public.profiles;
CREATE POLICY "insert_own_profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON public.profiles;
CREATE POLICY "update_own_profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ----------------------------------------------------------------
-- 2. updated_at trigger function (shared by all tables)
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ----------------------------------------------------------------
-- 3. handle_new_user trigger
--    Auto-creates a profile row whenever a new auth user signs up
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------
-- 4. citizen_signals table
-- ----------------------------------------------------------------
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

CREATE INDEX IF NOT EXISTS citizen_signals_category_idx   ON public.citizen_signals (category);
CREATE INDEX IF NOT EXISTS citizen_signals_status_idx     ON public.citizen_signals (status);
CREATE INDEX IF NOT EXISTS citizen_signals_priority_idx   ON public.citizen_signals (priority);
CREATE INDEX IF NOT EXISTS citizen_signals_created_at_idx ON public.citizen_signals (created_at DESC);
CREATE INDEX IF NOT EXISTS citizen_signals_region_idx     ON public.citizen_signals (region);
CREATE INDEX IF NOT EXISTS citizen_signals_user_id_idx    ON public.citizen_signals (user_id);

DROP TRIGGER IF EXISTS citizen_signals_updated_at ON public.citizen_signals;
CREATE TRIGGER citizen_signals_updated_at
  BEFORE UPDATE ON public.citizen_signals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

ALTER TABLE public.citizen_signals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "signals_select_authenticated" ON public.citizen_signals;
CREATE POLICY "signals_select_authenticated" ON public.citizen_signals
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "signals_insert_own" ON public.citizen_signals;
CREATE POLICY "signals_insert_own" ON public.citizen_signals
  FOR INSERT TO authenticated
  WITH CHECK (source = 'user_submitted' AND (user_id IS NULL OR user_id = auth.uid()));

DROP POLICY IF EXISTS "signals_update_own" ON public.citizen_signals;
CREATE POLICY "signals_update_own" ON public.citizen_signals
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "signals_delete_own" ON public.citizen_signals;
CREATE POLICY "signals_delete_own" ON public.citizen_signals
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 5. ai_insights table
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ai_insights (
  id             uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  title          text         NOT NULL,
  summary        text         NOT NULL DEFAULT '',
  context        text         NOT NULL DEFAULT '',
  implication    text         NOT NULL DEFAULT '',
  recommendation text         NOT NULL DEFAULT '',
  category       text,
  signal_count   integer      NOT NULL DEFAULT 0,
  confidence     numeric(4,2) NOT NULL DEFAULT 0.0,
  status         text         NOT NULL DEFAULT 'active',
  source_type    text         NOT NULL DEFAULT 'demo',
  created_at     timestamptz  NOT NULL DEFAULT now(),
  updated_at     timestamptz  NOT NULL DEFAULT now(),

  CONSTRAINT ai_insights_category_check CHECK (
    category IS NULL OR category IN (
      'Infrastructure','Healthcare','Transport','Energy',
      'Water','Connectivity','Digital Access'
    )
  ),
  CONSTRAINT ai_insights_status_check    CHECK (status IN ('active','archived','draft')),
  CONSTRAINT ai_insights_source_check    CHECK (source_type IN ('demo','ai','imported')),
  CONSTRAINT ai_insights_confidence_check CHECK (confidence >= 0.0 AND confidence <= 1.0),
  CONSTRAINT ai_insights_count_check     CHECK (signal_count >= 0)
);

CREATE INDEX IF NOT EXISTS ai_insights_category_idx    ON public.ai_insights (category);
CREATE INDEX IF NOT EXISTS ai_insights_created_at_idx  ON public.ai_insights (created_at DESC);
CREATE INDEX IF NOT EXISTS ai_insights_status_idx      ON public.ai_insights (status);
CREATE INDEX IF NOT EXISTS ai_insights_source_type_idx ON public.ai_insights (source_type);

DROP TRIGGER IF EXISTS ai_insights_updated_at ON public.ai_insights;
CREATE TRIGGER ai_insights_updated_at
  BEFORE UPDATE ON public.ai_insights
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

ALTER TABLE public.ai_insights ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "insights_select_active" ON public.ai_insights;
CREATE POLICY "insights_select_active" ON public.ai_insights
  FOR SELECT TO authenticated USING (status = 'active');

-- ----------------------------------------------------------------
-- 6. user_notification_preferences table
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_notification_preferences (
  user_id                  uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_notifications      boolean     NOT NULL DEFAULT true,
  infrastructure_alerts    boolean     NOT NULL DEFAULT true,
  ai_insight_notifications boolean     NOT NULL DEFAULT false,
  updated_at               timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS notification_prefs_updated_at ON public.user_notification_preferences;
CREATE TRIGGER notification_prefs_updated_at
  BEFORE UPDATE ON public.user_notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notif_prefs_select_own" ON public.user_notification_preferences;
CREATE POLICY "notif_prefs_select_own" ON public.user_notification_preferences
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notif_prefs_insert_own" ON public.user_notification_preferences;
CREATE POLICY "notif_prefs_insert_own" ON public.user_notification_preferences
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notif_prefs_update_own" ON public.user_notification_preferences;
CREATE POLICY "notif_prefs_update_own" ON public.user_notification_preferences
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 7. SEED DATA — DEMO ONLY
--    source = 'demo' / source_type = 'demo'
--    These are NOT real-world statistics.
-- ----------------------------------------------------------------
INSERT INTO public.citizen_signals
  (category, region, country_code, status, priority, message, source)
VALUES
  ('Transport',      'Eastern District', 'XX', 'new',      'high',   'Roads in the eastern district need urgent repair after recent flooding.', 'demo'),
  ('Healthcare',     'Rural Zone B',     'XX', 'analyzed', 'high',   'We need a clinic in our village — the nearest hospital is 40km away.', 'demo'),
  ('Digital Access', 'Region 3',         'XX', 'triaged',  'medium', 'Internet connectivity is very poor in our area, affecting online education.', 'demo'),
  ('Water',          'Northern Sector',  'XX', 'new',      'medium', 'Water supply has been inconsistent for the past two weeks.', 'demo'),
  ('Energy',         'Sector 7',         'XX', 'analyzed', 'low',    'Frequent power outages are affecting small businesses.', 'demo'),
  ('Transport',      'Central District', 'XX', 'resolved', 'low',    'Bus route 12 has been discontinued, leaving residents without transport.', 'demo'),
  ('Connectivity',   'Border District',  'XX', 'new',      'high',   'Mobile network coverage is extremely weak near the border.', 'demo'),
  ('Healthcare',     'Region 5',         'XX', 'triaged',  'medium', 'The local health center lacks essential equipment and staff.', 'demo'),
  ('Infrastructure', 'Western Zone',     'XX', 'analyzed', 'medium', 'Bridge on the main highway is showing signs of structural damage.', 'demo'),
  ('Digital Access', 'Region 3',         'XX', 'new',      'high',   'No broadband internet available — only slow mobile data.', 'demo')
ON CONFLICT DO NOTHING;

INSERT INTO public.ai_insights
  (title, summary, context, implication, recommendation, category, signal_count, confidence, status, source_type)
VALUES
  (
    'Transport demand surge in eastern corridor',
    'Citizen signals indicate a 34% increase in road infrastructure requests along the eastern district, concentrated near flood-affected zones.',
    '847 signals analyzed over 30 days · 15 unique sub-regions identified',
    'Existing road infrastructure is insufficient for current demand patterns.',
    'Allocate road maintenance budget to eastern corridor · Prioritize flood-resilient construction',
    'Transport', 847, 0.82, 'active', 'demo'
  ),
  (
    'Healthcare access gap in rural zones',
    'Cross-referenced signals reveal underserved populations in remote areas with limited clinic access, particularly in Rural Zone B.',
    '512 signals analyzed · 40km average distance to nearest facility',
    'Geographic coverage of healthcare infrastructure does not match population distribution.',
    'Deploy mobile health units to Rural Zone B · Evaluate clinic placement using demand heatmap',
    'Healthcare', 512, 0.76, 'active', 'demo'
  ),
  (
    'Digital connectivity rising priority',
    'Internet infrastructure requests have grown 22% quarter-over-quarter, with education-related complaints driving the increase.',
    '1658 signals analyzed · 89% reference education or remote work impact',
    'Digital infrastructure investment has not kept pace with citizen demand for connectivity.',
    'Expand broadband coverage in Region 3 · Coordinate with education ministry for school connectivity',
    'Digital Access', 1658, 0.89, 'active', 'demo'
  ),
  (
    'Water infrastructure aging in northern sector',
    'Consistent reports of water supply inconsistency suggest aging infrastructure in the northern sector requires attention.',
    '274 signals analyzed · 68% reference supply interruption',
    'Water distribution infrastructure may be approaching end-of-life in certain zones.',
    'Conduct infrastructure audit · Prioritize pipe replacement in high-complaint zones',
    'Water', 274, 0.71, 'active', 'demo'
  ),
  (
    'Energy grid stability concerns in sector 7',
    'Small business owners report frequent power outages affecting operations, suggesting grid stability issues.',
    '156 signals analyzed · 72% from commercial addresses',
    'Energy infrastructure capacity may be insufficient for growing commercial demand.',
    'Assess grid capacity · Evaluate substation upgrades for sector 7',
    'Energy', 156, 0.68, 'active', 'demo'
  ),
  (
    'Connectivity gap near border district',
    'Mobile network coverage complaints cluster near the border, indicating an infrastructure coverage gap.',
    '98 signals analyzed · Geographic clustering confirmed',
    'Telecommunications infrastructure does not adequately cover border populations.',
    'Engage telecom providers · Evaluate tower placement near border district',
    'Connectivity', 98, 0.74, 'active', 'demo'
  )
ON CONFLICT DO NOTHING;
