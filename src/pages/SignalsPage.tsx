import { useState, useEffect, useCallback } from 'react';
import { Search, Radio, Loader2 } from 'lucide-react';
import { INFRASTRUCTURE_CATEGORIES, SIGNAL_STATUS_LABELS, SIGNAL_PRIORITY_LABELS, type CitizenSignal, type SignalStatus, type SignalPriority } from '@/types';
import { fetchSignals } from '@/services/signals';

const DB_STATUSES: SignalStatus[] = ['new', 'analyzed', 'triaged', 'resolved', 'archived'];
const DB_PRIORITIES: SignalPriority[] = ['low', 'medium', 'high', 'critical'];

const PAGE_SIZE = 20;

export default function SignalsPage() {
  const [signals, setSignals] = useState<CitizenSignal[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);

  // Debounce search input by 400 ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchSignals({
      search: debouncedSearch,
      category,
      status,
      page,
      pageSize: PAGE_SIZE,
    });
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSignals(result.data);
      setTotalCount(result.count);
    }
  }, [debouncedSearch, category, status, page]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, status]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const statusColorClass = (s: SignalStatus) =>
    s === 'new'      ? 'text-cyan-300 bg-cyan-400/10' :
    s === 'analyzed' ? 'text-indigo-300 bg-indigo-400/10' :
    s === 'triaged'  ? 'text-amber-300 bg-amber-400/10' :
    s === 'resolved' ? 'text-white/40 bg-white/5' :
                       'text-white/25 bg-white/5';

  const priorityColorClass = (p: SignalPriority) =>
    p === 'critical' ? 'text-red-400' :
    p === 'high'     ? 'text-red-300' :
    p === 'medium'   ? 'text-amber-300' :
                       'text-white/40';

  const formatTime = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="p-5 sm:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs tracking-[0.25em] text-cyan-400/60 uppercase font-medium mb-3">Citizen Signals</p>
        <h1 className="text-3xl sm:text-4xl font-light text-white leading-tight mb-3" style={{ letterSpacing: '-0.03em' }}>
          Citizen <span className="font-playfair italic text-cyan-400">Signals</span>
        </h1>
        <p className="text-white/50 text-base max-w-2xl leading-relaxed">
          Explore citizen infrastructure requests across categories, regions, and status.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search signals or regions…"
            className="w-full bg-white/[0.04] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/40 transition-colors"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-white/[0.04] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white/70 focus:outline-none focus:border-cyan-400/40 transition-colors cursor-pointer"
        >
          <option value="All">All categories</option>
          {INFRASTRUCTURE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-white/[0.04] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white/70 focus:outline-none focus:border-cyan-400/40 transition-colors cursor-pointer"
        >
          <option value="All">All statuses</option>
          {DB_STATUSES.map((s) => (
            <option key={s} value={s}>{SIGNAL_STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <Loader2 size={24} className="text-cyan-400/50 animate-spin" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="py-12 text-center">
          <p className="text-red-300/70 text-sm">{error}</p>
          <button onClick={load} className="mt-4 text-xs text-cyan-400/70 hover:text-cyan-300 transition-colors">
            Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && signals.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Radio size={32} className="text-white/15 mb-4" />
          <p className="text-white/40 text-sm">No signals found.</p>
          <p className="text-white/25 text-xs mt-1">Try adjusting your filters.</p>
        </div>
      )}

      {/* Signal list */}
      {!loading && !error && signals.length > 0 && (
        <>
          <div className="space-y-2">
            {signals.map((sig) => (
              <div
                key={sig.id}
                className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/8 hover:border-white/15 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="text-xs font-mono text-white/30">{sig.id.slice(0, 8).toUpperCase()}</span>
                      <span className="text-xs text-cyan-400/70 font-medium">{sig.category}</span>
                      <span className="text-xs text-white/30">·</span>
                      <span className="text-xs text-white/50">{sig.region}</span>
                    </div>
                    <p className="text-sm text-white/80 leading-relaxed">{sig.message}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className={`text-[10px] tracking-wider uppercase px-2 py-0.5 rounded ${statusColorClass(sig.status)}`}>
                      {SIGNAL_STATUS_LABELS[sig.status]}
                    </span>
                    <span className={`text-xs font-medium ${priorityColorClass(sig.priority)}`}>
                      {SIGNAL_PRIORITY_LABELS[sig.priority]}
                    </span>
                    <span className="text-[10px] text-white/25">{formatTime(sig.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
              <p className="text-xs text-white/30">
                {totalCount} signal{totalCount !== 1 ? 's' : ''} · page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg text-xs text-white/50 bg-white/[0.04] border border-white/8 hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-lg text-xs text-white/50 bg-white/[0.04] border border-white/8 hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
