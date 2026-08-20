import { useEffect, useState, useCallback, useRef } from 'react';
import { Radio, MapPin, Sparkles, Activity, TrendingUp, ArrowRight, Loader2, Wifi } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { supabase } from '@/lib/supabase';
import type { CitizenSignal, AIInsight, SignalPriority } from '@/types';
import { SIGNAL_PRIORITY_LABELS } from '@/types';
import { fetchSignalCountsByCategory, fetchRecentSignals, fetchPriorityAreas } from '@/services/signals';
import { fetchRecentInsights } from '@/services/insights';

interface CategoryCount {
  category: string;
  count: number;
}

interface PriorityArea {
  region: string;
  category: string;
  priority: SignalPriority;
  count: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  Transport:        '#38bdf8',
  Healthcare:       '#818cf8',
  Energy:           '#38bdf8',
  Water:            '#818cf8',
  'Digital Access': '#38bdf8',
  Connectivity:     '#818cf8',
  Infrastructure:   '#38bdf8',
};

const ACTIVITY_ICONS: Record<string, typeof Radio> = {
  Transport:        Radio,
  Healthcare:       MapPin,
  'Digital Access': Sparkles,
  Water:            Activity,
  Energy:           Activity,
  Connectivity:     Radio,
  Infrastructure:   MapPin,
};

export default function DashboardPage() {
  const { profile } = useAuth();
  const firstName = profile?.first_name || 'there';

  const [categoryCounts, setCategoryCounts] = useState<CategoryCount[]>([]);
  const [recentSignals, setRecentSignals] = useState<CitizenSignal[]>([]);
  const [priorityAreas, setPriorityAreas] = useState<PriorityArea[]>([]);
  const [recentInsights, setRecentInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Track if component is still mounted to prevent state updates after unmount
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Fetch signal-based sections (called on load and on every realtime event)
  const refreshSignalData = useCallback(async () => {
    const [counts, signals, areas] = await Promise.all([
      fetchSignalCountsByCategory(),
      fetchRecentSignals(4),
      fetchPriorityAreas(6),
    ]);
    if (!mountedRef.current) return;
    setCategoryCounts(counts);
    setRecentSignals(signals);
    setPriorityAreas(areas);
    setLastUpdated(new Date());
  }, []);

  // Initial load (signals + insights together)
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const [counts, signals, areas, insights] = await Promise.all([
        fetchSignalCountsByCategory(),
        fetchRecentSignals(4),
        fetchPriorityAreas(6),
        fetchRecentInsights(3),
      ]);
      if (cancelled) return;
      setCategoryCounts(counts);
      setRecentSignals(signals);
      setPriorityAreas(areas);
      setRecentInsights(insights);
      setLastUpdated(new Date());
      setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  // Supabase Realtime subscription on citizen_signals
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel('dashboard-signals')
      .on(
        'postgres_changes',
        {
          event: '*',        // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'citizen_signals',
        },
        () => {
          // Re-fetch signal sections on any change
          refreshSignalData();
        },
      )
      .subscribe((status) => {
        if (!mountedRef.current) return;
        setRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [refreshSignalData]);

  const formatTime = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const priorityBadge = (p: SignalPriority) =>
    p === 'critical' ? 'text-red-400/80 bg-red-400/10' :
    p === 'high'     ? 'text-red-300/80 bg-red-400/10' :
    p === 'medium'   ? 'text-amber-300/80 bg-amber-400/10' :
                       'text-white/40 bg-white/5';

  return (
    <div className="p-5 sm:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-12 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs tracking-[0.25em] text-cyan-400/60 uppercase font-medium mb-3">Infrastructure Intelligence</p>
          <h1 className="text-3xl sm:text-4xl font-light text-white leading-tight mb-3" style={{ letterSpacing: '-0.03em' }}>
            Welcome back, <span className="font-playfair italic text-cyan-400">{firstName}.</span>
          </h1>
          <p className="text-white/50 text-base max-w-2xl leading-relaxed">
            Turn citizen signals into better infrastructure decisions.
          </p>
        </div>

        {/* Realtime status indicator */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-all duration-500 ${
            realtimeConnected
              ? 'border-cyan-400/20 bg-cyan-400/5 text-cyan-400/70'
              : 'border-white/8 bg-white/[0.02] text-white/25'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${realtimeConnected ? 'bg-cyan-400 animate-pulse' : 'bg-white/20'}`} />
            <Wifi size={11} />
            {realtimeConnected ? 'Live' : 'Connecting…'}
          </div>
          {lastUpdated && (
            <p className="text-[10px] text-white/20">
              Updated {formatTime(lastUpdated.toISOString())}
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 size={24} className="text-cyan-400/50 animate-spin" />
        </div>
      ) : (
        <>
          {/* Signal activity */}
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-white/80 tracking-wide">Signal Activity</h2>
            </div>
            {categoryCounts.length === 0 ? (
              <div className="p-8 rounded-xl bg-white/[0.03] border border-white/8 text-center">
                <p className="text-white/30 text-sm">No signal data yet.</p>
                <p className="text-white/20 text-xs mt-1">Signals will appear here once submitted.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {categoryCounts.map((cat) => (
                  <div
                    key={cat.category}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/8 hover:border-white/15 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: CATEGORY_COLORS[cat.category] ?? '#38bdf8' }}
                      />
                      <span className="text-xs text-white/50 truncate">{cat.category}</span>
                    </div>
                    <p className="text-2xl font-semibold text-white mb-1">{cat.count.toLocaleString()}</p>
                    <p className="text-xs text-cyan-400/60 flex items-center gap-1">
                      <TrendingUp size={12} />
                      signals
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Two-column: insights + recent activity */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* AI Insights */}
            <section className="lg:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-semibold text-white/80 tracking-wide">AI Insights</h2>
                <Link to="/app/insights" className="text-xs text-cyan-400/70 hover:text-cyan-300 flex items-center gap-1 transition-colors">
                  View all <ArrowRight size={12} />
                </Link>
              </div>
              {recentInsights.length === 0 ? (
                <div className="p-8 rounded-xl bg-white/[0.03] border border-white/8 text-center">
                  <Sparkles size={24} className="text-white/10 mx-auto mb-3" />
                  <p className="text-white/30 text-sm">No insights available yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentInsights.map((insight) => (
                    <div
                      key={insight.id}
                      className="p-5 rounded-xl bg-white/[0.03] border border-white/8 hover:border-white/15 transition-colors group cursor-default"
                    >
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="text-base font-medium text-white group-hover:text-cyan-300 transition-colors">
                          {insight.title}
                        </h3>
                        <span className="text-[10px] tracking-wider uppercase text-white/30 shrink-0 mt-1 px-2 py-0.5 rounded bg-white/5">
                          {insight.source_type === 'demo' ? 'Demo' : insight.source_type === 'ai' ? 'AI' : 'Imported'}
                        </span>
                      </div>
                      <p className="text-sm text-white/50 leading-relaxed">{insight.summary}</p>
                      {insight.category && (
                        <div className="mt-3">
                          <span className="text-xs text-cyan-400/60">{insight.category}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent activity */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-semibold text-white/80 tracking-wide">Recent Activity</h2>
                {realtimeConnected && (
                  <span className="text-[10px] text-cyan-400/40 uppercase tracking-wider">Live</span>
                )}
              </div>
              {recentSignals.length === 0 ? (
                <div className="p-6 rounded-xl bg-white/[0.03] border border-white/8 text-center">
                  <p className="text-white/25 text-sm">No recent activity.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {recentSignals.map((sig) => {
                    const Icon = ACTIVITY_ICONS[sig.category] ?? Radio;
                    return (
                      <div key={sig.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/[0.02] transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center shrink-0">
                          <Icon size={14} className="text-cyan-400/70" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white/80 font-medium">Signal received</p>
                          <p className="text-xs text-white/40 truncate">{sig.category} · {sig.region}</p>
                        </div>
                        <span className="text-[10px] text-white/25 shrink-0 mt-1">{formatTime(sig.created_at)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Priority areas */}
          <section className="mt-12">
            <h2 className="text-sm font-semibold text-white/80 tracking-wide mb-5">Priority Areas</h2>
            {priorityAreas.length === 0 ? (
              <div className="p-8 rounded-xl bg-white/[0.03] border border-white/8 text-center">
                <p className="text-white/30 text-sm">No high-priority areas detected yet.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {priorityAreas.map((area, i) => (
                  <div key={i} className="p-5 rounded-xl bg-white/[0.03] border border-white/8">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-[10px] tracking-wider uppercase px-2 py-0.5 rounded ${priorityBadge(area.priority)}`}>
                        {SIGNAL_PRIORITY_LABELS[area.priority]}
                      </span>
                      <span className="text-xs text-white/30">{area.count} signal{area.count !== 1 ? 's' : ''}</span>
                    </div>
                    <p className="text-sm font-medium text-white">{area.category} · {area.region}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
