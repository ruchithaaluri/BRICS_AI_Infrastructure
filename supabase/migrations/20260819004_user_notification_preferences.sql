/*
  Migration: user_notification_preferences table
  
  Stores per-user notification toggle preferences.
  
  Design decisions:
  - PRIMARY KEY is user_id: one row per user, no separate id needed.
  - Default values match the frontend SettingToggle defaultOn props:
      email_notifications: true (defaultOn)
      infrastructure_alerts: true (defaultOn)
      ai_insight_notifications: false (not defaultOn)
  - Uses UPSERT (INSERT ... ON CONFLICT DO UPDATE) from the frontend
    so a row is created on first save without a separate CREATE step.
*/

CREATE TABLE IF NOT EXISTS public.user_notification_preferences (
  user_id                    uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_notifications        boolean     NOT NULL DEFAULT true,
  infrastructure_alerts      boolean     NOT NULL DEFAULT true,
  ai_insight_notifications   boolean     NOT NULL DEFAULT false,
  updated_at                 timestamptz NOT NULL DEFAULT now()
);

-- Auto-update updated_at
DROP TRIGGER IF EXISTS notification_prefs_updated_at ON public.user_notification_preferences;
CREATE TRIGGER notification_prefs_updated_at
  BEFORE UPDATE ON public.user_notification_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Enable RLS
ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

-- Users can only read their own preferences
DROP POLICY IF EXISTS "notif_prefs_select_own" ON public.user_notification_preferences;
CREATE POLICY "notif_prefs_select_own" ON public.user_notification_preferences
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Users can only insert their own preferences
DROP POLICY IF EXISTS "notif_prefs_insert_own" ON public.user_notification_preferences;
CREATE POLICY "notif_prefs_insert_own" ON public.user_notification_preferences
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own preferences
DROP POLICY IF EXISTS "notif_prefs_update_own" ON public.user_notification_preferences;
CREATE POLICY "notif_prefs_update_own" ON public.user_notification_preferences
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
