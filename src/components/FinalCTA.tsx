import { ArrowRight, FileText } from 'lucide-react';
import { useReveal } from '@/hooks/useReveal';

export default function FinalCTA() {
  const { ref, isVisible } = useReveal();

  return (
    <section
      id="final-cta"
      ref={ref}
      className="relative py-32 md:py-48 px-5 sm:px-10 md:px-14 overflow-hidden bg-[#03070d]"
    >
      {/* Ambient background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(56,189,248,0.08) 0%, transparent 60%), radial-gradient(ellipse 40% 40% at 80% 20%, rgba(129,140,248,0.05) 0%, transparent 60%)',
        }}
      />

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      {/* Convergence network — signals converging toward center */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 1.5s ease' }}
      >
        <defs>
          <linearGradient id="convEdge" x1="0%" y1="0%" x2="50%" y2="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.3" />
          </linearGradient>
          <radialGradient id="convCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Central bloom */}
        <circle cx="50" cy="50" r="20" fill="url(#convCore)" />

        {/* Convergence lines from edges to center */}
        {[
          [5, 10], [15, 5], [30, 8], [50, 5], [70, 8], [85, 5], [95, 10],
          [5, 30], [5, 50], [5, 70],
          [95, 30], [95, 50], [95, 70],
          [10, 95], [30, 92], [50, 95], [70, 92], [90, 95],
        ].map(([x, y], i) => (
          <line
            key={i}
            x1={x}
            y1={y}
            x2="50"
            y2="50"
            stroke="url(#convEdge)"
            strokeWidth="0.12"
            style={{
              opacity: isVisible ? 1 : 0,
              transition: `opacity 1s ${0.2 + i * 0.05}s`,
            }}
          />
        ))}

        {/* Outer nodes — distant signals */}
        {[
          [5, 10], [15, 5], [30, 8], [50, 5], [70, 8], [85, 5], [95, 10],
          [5, 30], [5, 50], [5, 70],
          [95, 30], [95, 50], [95, 70],
          [10, 95], [30, 92], [50, 95], [70, 92], [90, 95],
        ].map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="0.6"
            fill="#38bdf8"
            opacity="0.3"
            style={{
              animation: `nodePulse 4s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
              transformOrigin: `${x}px ${y}px`,
            }}
          />
        ))}

        {/* Central convergence point */}
        <circle cx="50" cy="50" r="1.5" fill="#38bdf8" opacity="0.8" />
        <circle cx="50" cy="50" r="3" fill="none" stroke="#38bdf8" strokeWidth="0.2" opacity="0.4" />
      </svg>

      <div className="relative max-w-4xl mx-auto text-center">
        {/* Decorative node */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex justify-center mb-12`}>
          <div className="relative">
            <div className="w-3 h-3 rounded-full bg-cyan-400" style={{ boxShadow: '0 0 20px rgba(56,189,248,0.6)' }} />
            <div className="absolute inset-0 rounded-full bg-cyan-400/40 animate-ping" style={{ animationDuration: '2s' }} />
          </div>
        </div>

        {/* Headline */}
        <h2
          className={`reveal ${isVisible ? 'is-visible' : ''} text-5xl sm:text-6xl md:text-7xl font-light text-white leading-[1.0] mb-8`}
          style={{ letterSpacing: '-0.05em' }}
        >
          Build infrastructure
          <br />
          <span className="font-playfair italic text-cyan-400">that listens.</span>
        </h2>

        {/* Supporting copy */}
        <p
          className={`reveal ${isVisible ? 'is-visible' : ''} text-lg md:text-xl text-white/60 leading-relaxed max-w-2xl mx-auto mb-12`}
          style={{ transitionDelay: '0.15s' }}
        >
          Transform citizen signals into better infrastructure decisions with multilingual AI, public data, and scalable digital intelligence.
        </p>

        {/* Buttons */}
        <div
          className={`reveal ${isVisible ? 'is-visible' : ''} flex flex-col sm:flex-row items-center justify-center gap-4`}
          style={{ transitionDelay: '0.3s' }}
        >
          <a
            href="#top"
            className="inline-flex items-center gap-2 bg-white text-gray-950 text-sm font-semibold px-8 py-4 rounded-full transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:bg-gray-100 group w-full sm:w-auto justify-center"
          >
            Explore the Innovation Challenge
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </a>
          <a
            href="#intelligence"
            className="inline-flex items-center gap-2 bg-white/[0.04] border border-white/15 text-white text-sm font-semibold px-8 py-4 rounded-full transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:bg-white/[0.08] group w-full sm:w-auto justify-center"
          >
            <FileText size={16} />
            View the Track
          </a>
        </div>

        {/* Footer mark */}
        <div className="mt-24 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 40 40" fill="none" className="text-cyan-400/60">
              <circle cx="20" cy="7" r="3" fill="currentColor" />
              <circle cx="7" cy="20" r="3" fill="currentColor" opacity="0.7" />
              <circle cx="33" cy="20" r="3" fill="currentColor" opacity="0.7" />
              <circle cx="12" cy="33" r="3" fill="currentColor" opacity="0.5" />
              <circle cx="28" cy="33" r="3" fill="currentColor" opacity="0.5" />
              <line x1="20" y1="7" x2="7" y2="20" stroke="currentColor" strokeWidth="1" opacity="0.4" />
              <line x1="20" y1="7" x2="33" y2="20" stroke="currentColor" strokeWidth="1" opacity="0.4" />
              <line x1="7" y1="20" x2="12" y2="33" stroke="currentColor" strokeWidth="1" opacity="0.4" />
              <line x1="33" y1="20" x2="28" y2="33" stroke="currentColor" strokeWidth="1" opacity="0.4" />
              <line x1="12" y1="33" x2="28" y2="33" stroke="currentColor" strokeWidth="1" opacity="0.4" />
            </svg>
            <span className="text-xs text-white/30 tracking-[0.15em]">BRICS INNOVATION · AI FOR DIGITAL PUBLIC INFRASTRUCTURE</span>
          </div>
          <span className="text-xs text-white/20">A conceptual interface — not an official program</span>
        </div>
      </div>
    </section>
  );
}
