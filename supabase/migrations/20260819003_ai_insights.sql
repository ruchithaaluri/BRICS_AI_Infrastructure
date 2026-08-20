/*
  Migration: ai_insights table
  
  Stores AI-generated and demo infrastructure insights.
  
  Design decisions:
  - source_type = 'demo' for seed data; 'ai' when a real AI provider
    is connected via an Edge Function. The frontend always displays
    source_type so users know the data origin.
  - INSERT/UPDATE is blocked from the frontend (anon/authenticated keys).
    Only seed data (service_role) or a future Edge Function can write.
  - status = 'active' is the only publicly visible state.
*/

CREATE TABLE IF NOT EXISTS public.ai_insights (
  id             uuid           PRIMARY KEY DEFAULT gen_random_uuid(),
  title          text           NOT NULL,
  summary        text           NOT NULL DEFAULT '',
  context        text           NOT NULL DEFAULT '',
  implication    text           NOT NULL DEFAULT '',
  recommendation text           NOT NULL DEFAULT '',
  category       text,
  signal_count   integer        NOT NULL DEFAULT 0,
  confidence     numeric(4,2)   NOT NULL DEFAULT 0.0,
  status         text           NOT NULL DEFAULT 'active',
  source_type    text           NOT NULL DEFAULT 'demo',
  created_at     timestamptz    NOT NULL DEFAULT now(),
  updated_at     timestamptz    NOT NULL DEFAULT now(),

  CONSTRAINT ai_insights_category_check CHECK (
    category IS NULL OR category IN (
      'Infrastructure','Healthcare','Transport','Energy',
      'Water','Connectivity','Digital Access'
    )
  ),
  CONSTRAINT ai_insights_status_check CHECK (
    status IN ('active','archived','draft')
  ),
  CONSTRAINT ai_insights_source_type_check CHECK (
    source_type IN ('demo','ai','imported')
  ),
  CONSTRAINT ai_insights_confidence_check CHECK (
    confidence >= 0.0 AND confidence <= 1.0
  ),
  CONSTRAINT ai_insights_signal_count_check CHECK (
    signal_count >= 0
  )
);

-- Indexes
CREATE INDEX IF NOT EXISTS ai_insights_category_idx    ON public.ai_insights (category);
CREATE INDEX IF NOT EXISTS ai_insights_created_at_idx  ON public.ai_insights (created_at DESC);
CREATE INDEX IF NOT EXISTS ai_insights_status_idx      ON public.ai_insights (status);
CREATE INDEX IF NOT EXISTS ai_insights_source_type_idx ON public.ai_insights (source_type);

-- Auto-update updated_at
DROP TRIGGER IF EXISTS ai_insights_updated_at ON public.ai_insights;
CREATE TRIGGER ai_insights_updated_at
  BEFORE UPDATE ON public.ai_insights
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Enable RLS
ALTER TABLE public.ai_insights ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read active insights only
DROP POLICY IF EXISTS "insights_select_active" ON public.ai_insights;
CREATE POLICY "insights_select_active" ON public.ai_insights
  FOR SELECT TO authenticated
  USING (status = 'active');

-- No INSERT/UPDATE/DELETE from frontend (service_role only via seed/edge function)
-- These policies intentionally omitted — RLS blocks by default.
