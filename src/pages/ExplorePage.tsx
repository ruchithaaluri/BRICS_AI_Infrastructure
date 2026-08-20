import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { INFRASTRUCTURE_CATEGORIES } from '@/types';
import { fetchSignalCountsByCategory } from '@/services/signals';

interface CategoryCount {
  category: string;
  count: number;
  signals: number; // alias for SVG calculation
}

export default function ExplorePage() {
  const [categoryData, setCategoryData] = useState<Record<string, number>>({});
  const [active, setActive] = useState<Set<string>>(new Set(INFRASTRUCTURE_CATEGORIES));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const counts = await fetchSignalCountsByCategory();
      if (!cancelled) {
        const map: Record<string, number> = {};
        for (const { category, count } of counts) {
          map[category] = count;
        }
        setCategoryData(map);
        setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const toggle = (cat: string) => {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const maxCount = Math.max(1, ...INFRASTRUCTURE_CATEGORIES.map((c) => categoryData[c] ?? 0));

  return (
    <div className="p-5 sm:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs tracking-[0.25em] text-cyan-400/60 uppercase font-medium mb-3">Infrastructure Map</p>
        <h1 className="text-3xl sm:text-4xl font-light text-white leading-tight mb-3" style={{ letterSpacing: '-0.03em' }}>
          Explore <span className="font-playfair italic text-cyan-400">Infrastructure</span>
        </h1>
        <p className="text-white/50 text-base max-w-2xl leading-relaxed">
          Visualize citizen demand across infrastructure categories. Filter to focus on specific domains.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        {INFRASTRUCTURE_CATEGORIES.map((cat) => {
          const isActive = active.has(cat);
          return (
            <button
              key={cat}
              onClick={() => toggle(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                isActive
                  ? 'bg-cyan-400/10 border-cyan-400/40 text-white'
                  : 'bg-white/[0.03] border-white/10 text-white/40 hover:text-white/60'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-[400px]">
          <Loader2 size={24} className="text-cyan-400/50 animate-spin" />
        </div>
      ) : (
        <>
          {/* Network visualization */}
          <div className="relative rounded-2xl bg-[#06111c]/40 border border-white/8 overflow-hidden h-[400px] sm:h-[500px]">
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="exploreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#03070d" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="exploreEdge" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.05" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.05" />
                </linearGradient>
              </defs>
              <rect width="100" height="100" fill="url(#exploreGlow)" />

              {/* Grid */}
              <g stroke="rgba(255,255,255,0.5)" strokeWidth="0.05" opacity="0.15">
                {Array.from({ length: 10 }).map((_, i) => (
                  <line key={`h${i}`} x1="0" y1={i * 10} x2="100" y2={i * 10} />
                ))}
                {Array.from({ length: 10 }).map((_, i) => (
                  <line key={`v${i}`} x1={i * 10} y1="0" x2={i * 10} y2="100" />
                ))}
              </g>

              {/* Category nodes */}
              {INFRASTRUCTURE_CATEGORIES.map((cat, i) => {
                if (!active.has(cat)) return null;
                const count = categoryData[cat] ?? 0;
                const angle = (i / INFRASTRUCTURE_CATEGORIES.length) * Math.PI * 2 - Math.PI / 2;
                const x = 50 + Math.cos(angle) * 30;
                const y = 50 + Math.sin(angle) * 30;
                // Node radius scaled by signal count (min 1.5, max 5.5)
                const r = 1.5 + (count / maxCount) * 4;
                return (
                  <g key={cat}>
                    <line x1="50" y1="50" x2={x} y2={y} stroke="url(#exploreEdge)" strokeWidth="0.15" />
                    <circle cx={x} cy={y} r={r * 2} fill="#38bdf8" opacity="0.08" />
                    <circle
                      cx={x}
                      cy={y}
                      r={r}
                      fill="#38bdf8"
                      opacity="0.7"
                      style={{ animation: `nodePulsePrimary 3s ease-in-out infinite`, animationDelay: `${i * 0.3}s`, transformOrigin: `${x}px ${y}px` }}
                    />
                    <text x={x} y={y + r + 2} textAnchor="middle" fill="white" opacity="0.5" fontSize="1.2" fontFamily="Inter, sans-serif">
                      {cat}
                    </text>
                  </g>
                );
              })}

              {/* Center node */}
              <circle cx="50" cy="50" r="3" fill="#38bdf8" opacity="0.9" />
              <circle cx="50" cy="50" r="6" fill="none" stroke="#38bdf8" strokeWidth="0.2" opacity="0.3" />
            </svg>
          </div>

          {/* Category list */}
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INFRASTRUCTURE_CATEGORIES.filter((c) => active.has(c)).map((cat) => {
              const count = categoryData[cat] ?? 0;
              return (
                <div key={cat} className="p-5 rounded-xl bg-white/[0.03] border border-white/8 hover:border-white/15 transition-colors">
                  <h3 className="text-sm font-medium text-white mb-3">{cat}</h3>
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="text-white/30">Signals</p>
                      <p className="text-white/70 font-medium">
                        {count > 0 ? count.toLocaleString() : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-white/30">Source</p>
                      <p className="text-white/70 font-medium">
                        {count > 0 ? 'Live DB' : 'No data'}
                      </p>
                    </div>
                    <div>
                      <p className="text-white/30">Share</p>
                      <p className="text-cyan-400/70 font-medium">
                        {maxCount > 0 && count > 0
                          ? `${Math.round((count / Object.values(categoryData).reduce((a, b) => a + b, 0)) * 100)}%`
                          : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
