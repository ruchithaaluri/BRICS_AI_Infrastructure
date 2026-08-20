import { useEffect, useState } from 'react';
import { useReveal } from '@/hooks/useReveal';

const SOURCES = [
  { label: 'Citizen Feedback', desc: 'Raw multilingual requests across voice, text, and messaging channels.' },
  { label: 'Demographic Data', desc: 'Population density, age distribution, and regional development indicators.' },
  { label: 'Infrastructure Indices', desc: 'Existing infrastructure coverage, quality scores, and gap assessments.' },
  { label: 'Geospatial Signals', desc: 'Location-tagged citizen input mapped to geographic zones and corridors.' },
  { label: 'Public Investment Plans', desc: 'National and regional budget allocations and planned infrastructure projects.' },
  { label: 'Regional Demand', desc: 'Aggregated demand patterns derived from cross-referenced citizen signals.' },
];

export default function DataLayerSection() {
  const { ref, isVisible } = useReveal();
  const [converged, setConverged] = useState(false);

  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(() => setConverged(true), 800);
    return () => clearTimeout(timer);
  }, [isVisible]);

  return (
    <section
      id="data"
      ref={ref}
      className="relative py-28 md:py-40 px-5 sm:px-10 md:px-14 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #03070d 0%, #06111c 50%, #03070d 100%)' }}
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 50% 40% at 50% 60%, rgba(56,189,248,0.05) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Eyebrow */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex items-center gap-3 mb-8`}>
          <div className="w-8 h-px bg-cyan-400/50" />
          <span className="text-xs tracking-[0.3em] text-cyan-400/70 uppercase font-medium">The Data Layer</span>
        </div>

        {/* Headline */}
        <h2
          className={`reveal ${isVisible ? 'is-visible' : ''} text-4xl sm:text-5xl md:text-6xl font-light text-white leading-[1.05] mb-20 max-w-3xl`}
          style={{ letterSpacing: '-0.04em' }}
        >
          One intelligence layer
          <br />
          from <span className="font-playfair italic text-cyan-400">fragmented data.</span>
        </h2>

        {/* Layered visualization */}
        <div className="relative">
          {/* Source labels — editorial, not icon cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-0 mb-0">
            {SOURCES.map((src, i) => (
              <div
                key={src.label}
                className={`reveal ${isVisible ? 'is-visible' : ''} border-t border-white/10 py-6 transition-all duration-700`}
                style={{
                  transitionDelay: `${0.1 + i * 0.08}s`,
                  opacity: converged ? 1 : 0.5,
                }}
              >
                <span className="text-xs text-white/30 font-mono tracking-wider mb-2 block">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-base font-medium text-white mb-2">{src.label}</h3>
                <p className="text-sm text-white/45 leading-relaxed">{src.desc}</p>
              </div>
            ))}
          </div>

          {/* Convergence lines (desktop) */}
          <div className="hidden md:block relative h-24">
            <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="convLine" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.05" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.05" />
                </linearGradient>
              </defs>
              {[8, 25, 42, 58, 75, 92].map((x, i) => (
                <path
                  key={i}
                  d={`M ${x} 0 Q ${x} 50 50 100`}
                  fill="none"
                  stroke="url(#convLine)"
                  strokeWidth="0.3"
                  strokeDasharray="2 1"
                  style={{
                    opacity: converged ? 1 : 0,
                    transition: `opacity 0.8s ${0.3 + i * 0.1}s`,
                  }}
                />
              ))}
            </svg>
          </div>

          {/* AI Synthesis core */}
          <div
            className="flex justify-center mb-0 transition-all duration-1000"
            style={{
              transform: converged ? 'scale(1)' : 'scale(0.8)',
              opacity: converged ? 1 : 0,
            }}
          >
            <div className="relative">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border border-cyan-400/30 bg-gradient-to-br from-cyan-400/10 to-indigo-400/10 backdrop-blur-sm flex items-center justify-center">
                <div className="text-center">
                  <span className="block text-xs tracking-[0.2em] text-cyan-400 uppercase mb-1">AI</span>
                  <span className="block text-sm font-medium text-white">Synthesis</span>
                </div>
                <div className="absolute inset-0 rounded-full border border-cyan-400/20 animate-ping" style={{ animationDuration: '3s' }} />
              </div>
            </div>
          </div>

          {/* Divergence line */}
          <div className="hidden md:block relative h-16">
            <div
              className="absolute left-1/2 top-0 w-px h-full bg-gradient-to-b from-cyan-400/40 to-transparent transition-opacity duration-700"
              style={{ opacity: converged ? 1 : 0 }}
            />
          </div>

          {/* Unified intelligence output */}
          <div
            className="flex justify-center transition-all duration-1000"
            style={{
              transform: converged ? 'translateY(0)' : 'translateY(20px)',
              opacity: converged ? 1 : 0,
              transitionDelay: '0.4s',
            }}
          >
            <div className="px-8 py-5 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-sm">
              <span className="text-sm text-white/80 font-medium tracking-wide">Unified Intelligence Layer</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
