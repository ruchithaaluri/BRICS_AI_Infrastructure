import { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import type { AIInsight } from '@/types';
import { fetchInsights } from '@/services/insights';
import { INFRASTRUCTURE_CATEGORIES } from '@/types';

export default function InsightsPage() {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('All');

  const load = async (cat: string) => {
    setLoading(true);
    setError(null);
    const result = await fetchInsights({ category: cat });
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setInsights(result.data);
    }
  };

  useEffect(() => {
    load(category);
  }, [category]);

  return (
    <div className="p-5 sm:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs tracking-[0.25em] text-cyan-400/60 uppercase font-medium mb-3">AI Intelligence</p>
        <h1 className="text-3xl sm:text-4xl font-light text-white leading-tight mb-3" style={{ letterSpacing: '-0.03em' }}>
          AI Infrastructure <span className="font-playfair italic text-cyan-400">Insights</span>
        </h1>
        <p className="text-white/50 text-base max-w-2xl leading-relaxed">
          Insights generated from cross-referenced citizen signals, demographic data, and infrastructure indices.
        </p>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        {['All', ...INFRASTRUCTURE_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
              category === cat
                ? 'bg-cyan-400/10 border-cyan-400/40 text-white'
                : 'bg-white/[0.03] border-white/10 text-white/40 hover:text-white/60'
            }`}
          >
            {cat}
          </button>
        ))}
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
          <button onClick={() => load(category)} className="mt-4 text-xs text-cyan-400/70 hover:text-cyan-300 transition-colors">
            Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && insights.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Sparkles size={32} className="text-white/15 mb-4" />
          <p className="text-white/40 text-sm">No insights available.</p>
          <p className="text-white/25 text-xs mt-1">
            {category !== 'All' ? 'Try a different category filter.' : 'Insights will appear here as signals are analyzed.'}
          </p>
        </div>
      )}

      {/* Insights */}
      {!loading && !error && insights.length > 0 && (
        <div className="space-y-6">
          {insights.map((insight) => (
            <article
              key={insight.id}
              className="group p-6 sm:p-8 rounded-2xl bg-white/[0.03] border border-white/8 hover:border-white/15 transition-all duration-300"
            >
              {/* Meta */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center">
                  <Sparkles size={16} className="text-cyan-400" />
                </div>
                {insight.category && (
                  <span className="text-xs text-cyan-400/70 font-medium">{insight.category}</span>
                )}
                <span className="text-[10px] tracking-wider uppercase text-white/25 px-2 py-0.5 rounded bg-white/5">
                  {insight.source_type === 'demo' ? 'Demo Insight' : insight.source_type === 'ai' ? 'AI Generated' : 'Imported'}
                </span>
              </div>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl font-light text-white mb-4 leading-tight" style={{ letterSpacing: '-0.02em' }}>
                {insight.title}
              </h2>

              {/* Summary */}
              <p className="text-white/60 leading-relaxed mb-6">{insight.summary}</p>

              {/* Details */}
              <div className="space-y-4 border-t border-white/5 pt-5">
                {insight.context && (
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-1.5">Signal Context</p>
                    <p className="text-sm text-white/50 leading-relaxed">{insight.context}</p>
                  </div>
                )}
                {insight.implication && (
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-1.5">Infrastructure Implication</p>
                    <p className="text-sm text-white/50 leading-relaxed">{insight.implication}</p>
                  </div>
                )}
                {insight.recommendation && (
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-cyan-400/50 mb-1.5">Recommended Action</p>
                    <p className="text-sm text-white/70 leading-relaxed flex items-start gap-2">
                      <ArrowRight size={14} className="text-cyan-400/60 mt-1 shrink-0" />
                      {insight.recommendation}
                    </p>
                  </div>
                )}
              </div>

              {/* Signal count badge */}
              {insight.signal_count > 0 && (
                <div className="mt-5 pt-4 border-t border-white/5 flex items-center gap-4 text-xs text-white/30">
                  <span>{insight.signal_count.toLocaleString()} signals analyzed</span>
                  {insight.confidence > 0 && (
                    <span>· {Math.round(insight.confidence * 100)}% confidence</span>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {insights.length > 0 && (
        <p className="mt-8 text-center text-xs text-white/25">
          Insights marked "Demo Insight" are conceptual — not generated by a live AI model.
        </p>
      )}
    </div>
  );
}
