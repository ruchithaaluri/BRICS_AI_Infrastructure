/**
 * insights.ts — Service layer for ai_insights
 *
 * All queries are read-only from the frontend.
 * Only 'active' insights are visible per the RLS policy.
 */

import { supabase } from '@/lib/supabase';
import type { AIInsight } from '@/types';

const ALL_COLS =
  'id, title, summary, context, implication, recommendation, category, signal_count, confidence, status, source_type, created_at, updated_at';

export interface InsightFilters {
  category?: string;
  page?: number;
  pageSize?: number;
}

export interface InsightListResult {
  data: AIInsight[];
  count: number;
  error: string | null;
}

/** Fetch all active insights with optional category filter */
export async function fetchInsights(filters: InsightFilters = {}): Promise<InsightListResult> {
  if (!supabase) return { data: [], count: 0, error: 'Supabase not configured.' };

  const { category, page = 1, pageSize = 20 } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('ai_insights')
    .select(ALL_COLS, { count: 'exact' })
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .range(from, to);

  if (category && category !== 'All') {
    query = query.eq('category', category);
  }

  const { data, count, error } = await query;

  if (error) {
    console.error('[insights] fetchInsights error:', error.message);
    return { data: [], count: 0, error: 'Could not load insights. Please try again.' };
  }

  return { data: (data ?? []) as AIInsight[], count: count ?? 0, error: null };
}

/** Fetch the most recent N active insights (for Dashboard) */
export async function fetchRecentInsights(limit = 3): Promise<AIInsight[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('ai_insights')
    .select(ALL_COLS)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[insights] fetchRecentInsights error:', error.message);
    return [];
  }

  return (data ?? []) as AIInsight[];
}
