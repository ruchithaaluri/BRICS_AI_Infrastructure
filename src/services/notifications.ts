/**
 * notifications.ts — Service layer for user_notification_preferences
 *
 * Uses UPSERT so the first save creates the row automatically.
 * All operations are owner-scoped via RLS.
 */

import { supabase } from '@/lib/supabase';
import type { NotificationPreferences } from '@/types';

/** Fetch notification preferences for the current authenticated user */
export async function fetchNotificationPreferences(
  userId: string,
): Promise<{ data: NotificationPreferences | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase not configured.' };

  const { data, error } = await supabase
    .from('user_notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('[notifications] fetchNotificationPreferences error:', error.message);
    return { data: null, error: 'Could not load notification preferences.' };
  }

  // No row yet — return defaults (matches DB column defaults)
  if (!data) {
    return {
      data: {
        user_id: userId,
        email_notifications: true,
        infrastructure_alerts: true,
        ai_insight_notifications: false,
        updated_at: new Date().toISOString(),
      },
      error: null,
    };
  }

  return { data: data as NotificationPreferences, error: null };
}

/** Save (upsert) notification preferences for the current user */
export async function saveNotificationPreferences(
  userId: string,
  prefs: Pick<
    NotificationPreferences,
    'email_notifications' | 'infrastructure_alerts' | 'ai_insight_notifications'
  >,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase not configured.' };

  const { error } = await supabase
    .from('user_notification_preferences')
    .upsert(
      {
        user_id: userId,
        ...prefs,
      },
      { onConflict: 'user_id' },
    );

  if (error) {
    console.error('[notifications] saveNotificationPreferences error:', error.message);
    return { error: 'Could not save preferences. Please try again.' };
  }

  return { error: null };
}
