/**
 * signals.ts — Service layer for citizen_signals
 *
 * All queries go through the RLS-protected table.
 * user_id is never requested or returned in public queries.
 */

import { supabase } from '@/lib/supabase';
import type { CitizenSignal, SignalStatus, SignalPriority } from '@/types';

// Public columns we select — user_id intentionally excluded
const PUBLIC_COLS =
  'id, category, region, country_code, status, priority, message, source, created_at';

export interface SignalFilters {
  search?: string;
  category?: string;
  status?: string;
  priority?: string;
  page?: number;
  pageSize?: number;
}

export interface SignalListResult {
  data: CitizenSignal[];
  count: number;
  error: string | null;
}

/** Fetch a paginated, filtered list of citizen signals */
export async function fetchSignals(filters: SignalFilters = {}): Promise<SignalListResult> {
  if (!supabase) return { data: [], count: 0, error: 'Supabase not configured.' };

  const { search, category, status, priority, page = 1, pageSize = 20 } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('citizen_signals')
    .select(PUBLIC_COLS, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (category && category !== 'All') {
    query = query.eq('category', category);
  }

  if (status && status !== 'All') {
    query = query.eq('status', status);
  }

  if (priority && priority !== 'All') {
    query = query.eq('priority', priority);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    // ilike search across message and region
    query = query.or(`message.ilike.${term},region.ilike.${term}`);
  }

  const { data, count, error } = await query;

  if (error) {
    console.error('[signals] fetchSignals error:', error.message);
    return { data: [], count: 0, error: 'Could not load signals. Please try again.' };
  }

  return { data: (data ?? []) as CitizenSignal[], count: count ?? 0, error: null };
}

/** Fetch signal counts grouped by category (for Dashboard + Explore) */
export async function fetchSignalCountsByCategory(): Promise<
  { category: string; count: number }[]
> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('citizen_signals')
    .select('category');

  if (error) {
    console.error('[signals] fetchSignalCountsByCategory error:', error.message);
    return [];
  }

  // Aggregate in JS — avoids needing a database function for now
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    counts[row.category] = (counts[row.category] ?? 0) + 1;
  }

  return Object.entries(counts).map(([category, count]) => ({ category, count }));
}

/** Fetch the most recent N signals (for Dashboard activity feed) */
export async function fetchRecentSignals(limit = 4): Promise<CitizenSignal[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('citizen_signals')
    .select(PUBLIC_COLS)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[signals] fetchRecentSignals error:', error.message);
    return [];
  }

  return (data ?? []) as CitizenSignal[];
}

/** Fetch high-priority areas for the Dashboard "Priority Areas" section */
export async function fetchPriorityAreas(limit = 6): Promise<
  { region: string; category: string; priority: SignalPriority; count: number }[]
> {
  if (!supabase) return [];

  // Get recent signals, then aggregate by region in JS
  const { data, error } = await supabase
    .from('citizen_signals')
    .select('region, category, priority')
    .in('priority', ['high', 'critical'])
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    console.error('[signals] fetchPriorityAreas error:', error.message);
    return [];
  }

  // Group by region+category and pick highest priority
  const map = new Map<string, { region: string; category: string; priority: SignalPriority; count: number }>();
  for (const row of data ?? []) {
    const key = `${row.region}::${row.category}`;
    if (map.has(key)) {
      map.get(key)!.count += 1;
    } else {
      map.set(key, { region: row.region, category: row.category, priority: row.priority as SignalPriority, count: 1 });
    }
  }

  return Array.from(map.values())
    .sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 };
      return order[a.priority] - order[b.priority];
    })
    .slice(0, limit);
}

/** Fetch count of signals by status (for dashboard summary stats) */
export async function fetchSignalStatusCounts(): Promise<Record<SignalStatus, number>> {
  if (!supabase) return { new: 0, analyzed: 0, triaged: 0, resolved: 0, archived: 0 };

  const { data, error } = await supabase
    .from('citizen_signals')
    .select('status');

  if (error) {
    console.error('[signals] fetchSignalStatusCounts error:', error.message);
    return { new: 0, analyzed: 0, triaged: 0, resolved: 0, archived: 0 };
  }

  const counts: Record<SignalStatus, number> = { new: 0, analyzed: 0, triaged: 0, resolved: 0, archived: 0 };
  for (const row of data ?? []) {
    const s = row.status as SignalStatus;
    if (s in counts) counts[s] += 1;
  }
  return counts;
}
