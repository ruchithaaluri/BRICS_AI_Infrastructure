import { useState } from 'react';
import { useReveal } from '@/hooks/useReveal';

const SECTORS = [
  { label: 'Healthcare', color: '#38bdf8' },
  { label: 'Transport', color: '#818cf8' },
  { label: 'Connectivity', color: '#38bdf8' },
  { label: 'Water', color: '#818cf8' },
  { label: 'Energy', color: '#38bdf8' },
  { label: 'Digital Access', color: '#818cf8' },
];

interface Hotspot {
  x: number;
  y: number;
  sector: number;
  state: 'HIGH DEMAND' | 'EMERGING' | 'UNDERSERVED' | 'PRIORITY';
  size: number;
}

const HOTSPOTS: Hotspot[] = [
  { x: 22, y: 28, sector: 0, state: 'HIGH DEMAND', size: 14 },
  { x: 45, y: 18, sector: 1, state: 'PRIORITY', size: 18 },
  { x: 68, y: 32, sector: 2, state: 'EMERGING', size: 10 },
  { x: 82, y: 22, sector: 3, state: 'UNDERSERVED', size: 8 },
  { x: 15, y: 52, sector: 4, state: 'EMERGING', size: 12 },
  { x: 38, y: 45, sector: 0, state: 'PRIORITY', size: 16 },
  { x: 58, y: 55, sector: 1, state: 'HIGH DEMAND', size: 14 },
  { x: 75, y: 48, sector: 2, state: 'UNDERSERVED', size: 9 },
  { x: 28, y: 72, sector: 3, state: 'HIGH DEMAND', size: 13 },
  { x: 50, y: 78, sector: 4, state: 'EMERGING', size: 11 },
  { x: 70, y: 68, sector: 5, state: 'PRIORITY', size: 15 },
  { x: 88, y: 75, sector: 0, state: 'UNDERSERVED', size: 7 },
];

const STATE_COLORS: Record<Hotspot['state'], string> = {
  'HIGH DEMAND': '#38bdf8',
  'EMERGING': '#818cf8',
  'UNDERSERVED': '#64748b',
  'PRIORITY': '#fbbf24',
};

export default function DemandHotspots() {
  const { ref, isVisible } = useReveal();
  const [activeSector, setActiveSector] = useState<number | null>(null);

  return (
    <section id="hotspots" ref={ref} className="relative py-28 md:py-40 px-5 sm:px-10 md:px-14 overflow-hidden">
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(56,189,248,0.04) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Eyebrow */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex items-center gap-3 mb-8`}>
          <div className="w-8 h-px bg-cyan-400/50" />
          <span className="text-xs tracking-[0.3em] text-cyan-400/70 uppercase font-medium">Demand Hotspots</span>
        </div>

        {/* Headline */}
        <h2
          className={`reveal ${isVisible ? 'is-visible' : ''} text-4xl sm:text-5xl md:text-6xl font-light text-white leading-[1.05] mb-6 max-w-3xl`}
          style={{ letterSpacing: '-0.04em' }}
        >
          Where demand
          <br />
          <span className="font-playfair italic text-cyan-400">converges.</span>
        </h2>

        <p
          className={`reveal ${isVisible ? 'is-visible' : ''} text-lg text-white/60 leading-relaxed max-w-2xl mb-16`}
          style={{ transitionDelay: '0.15s' }}
        >
          An abstract visualization of infrastructure demand across regions. Each glowing point represents a cluster of citizen signals — not real-world statistics, but a visual language for where need is concentrated.
        </p>

        {/* Sector filter */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex flex-wrap gap-2 mb-10`}>
          <button
            onClick={() => setActiveSector(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
              activeSector === null ? 'bg-white text-black' : 'bg-white/[0.04] text-white/60 border border-white/10 hover:text-white'
            }`}
          >
            All Sectors
          </button>
          {SECTORS.map((sector, i) => (
            <button
              key={sector.label}
              onClick={() => setActiveSector(i)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                activeSector === i ? 'bg-white text-black' : 'bg-white/[0.04] text-white/60 border border-white/10 hover:text-white'
              }`}
            >
              {sector.label}
            </button>
          ))}
        </div>

        {/* Map visualization */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} relative aspect-[16/10] rounded-2xl border border-white/10 overflow-hidden bg-gradient-to-br from-[#06111c] to-[#03070d]`}>
          {/* Grid background */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />

          {/* Abstract region shapes */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62.5" preserveAspectRatio="none">
            <defs>
              <radialGradient id="regionGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Abstract region contours */}
            <path d="M 10 15 Q 30 10 50 15 Q 70 20 90 12 L 92 50 Q 70 55 50 50 Q 30 48 12 52 Z" fill="url(#regionGlow)" stroke="rgba(56,189,248,0.1)" strokeWidth="0.15" />
            <path d="M 25 25 Q 40 22 55 28 Q 70 32 80 25 L 78 45 Q 60 48 45 42 Q 30 40 28 45 Z" fill="none" stroke="rgba(129,140,248,0.08)" strokeWidth="0.15" strokeDasharray="1 1" />
          </svg>

          {/* Hotspots */}
          {HOTSPOTS.map((spot, i) => {
            const isFiltered = activeSector !== null && spot.sector !== activeSector;
            const color = STATE_COLORS[spot.state];
            return (
              <div
                key={i}
                className="absolute group cursor-pointer transition-all duration-500"
                style={{
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  opacity: isFiltered ? 0.15 : 1,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {/* Pulse ring */}
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    width: spot.size,
                    height: spot.size,
                    background: color,
                    opacity: 0.4,
                    animation: 'hotspotPulse 2.5s ease-out infinite',
                    animationDelay: `${i * 0.3}s`,
                  }}
                />
                {/* Core */}
                <div
                  className="relative rounded-full"
                  style={{
                    width: spot.size,
                    height: spot.size,
                    background: color,
                    boxShadow: `0 0 ${spot.size}px ${color}80`,
                    animation: 'hotspotGlow 3s ease-in-out infinite',
                    animationDelay: `${i * 0.2}s`,
                  }}
                />
                {/* Tooltip */}
                <div className="absolute left-1/2 -translate-x-1/2 -top-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-10">
                  <div className="px-3 py-1.5 rounded-md bg-black/90 border border-white/10 backdrop-blur-sm">
                    <span className="text-xs text-white font-medium">{SECTORS[spot.sector].label}</span>
                    <span className="text-xs ml-2" style={{ color }}>{spot.state}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Legend */}
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-3">
            {(['HIGH DEMAND', 'EMERGING', 'UNDERSERVED', 'PRIORITY'] as const).map((state) => (
              <div key={state} className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: STATE_COLORS[state], boxShadow: `0 0 6px ${STATE_COLORS[state]}80` }}
                />
                <span className="text-[10px] text-white/50 tracking-wide uppercase">{state}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/30 mt-4 italic">
          These are visual representations of demand states, not real-world statistics or geographic data.
        </p>
      </div>
    </section>
  );
}
