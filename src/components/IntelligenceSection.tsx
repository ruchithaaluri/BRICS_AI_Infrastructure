import { useEffect, useRef, useState } from 'react';
import { useReveal } from '@/hooks/useReveal';

const STAGES = [
  { label: 'Citizen Voice', desc: 'Raw multilingual input from citizens across regions.' },
  { label: 'AI Understanding', desc: 'NLP models parse intent, language, and context.' },
  { label: 'Demand Mapping', desc: 'Requests are clustered and mapped to geographic zones.' },
  { label: 'Infrastructure Intelligence', desc: 'Demand is cross-referenced with infrastructure indices.' },
  { label: 'Policy Prioritization', desc: 'High-impact projects surface for decision-makers.' },
  { label: 'Measurable Impact', desc: 'Outcomes are tracked against original citizen signals.' },
];

export default function IntelligenceSection() {
  const { ref, isVisible } = useReveal();
  const [activeStage, setActiveStage] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isVisible) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      if (dt > 2.2) {
        last = now;
        setActiveStage((s) => (s + 1) % STAGES.length);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isVisible]);

  return (
    <section
      id="intelligence"
      ref={ref}
      className="relative py-28 md:py-40 px-5 sm:px-10 md:px-14 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #03070d 0%, #06111c 50%, #03070d 100%)' }}
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 50% 40% at 50% 50%, rgba(56,189,248,0.06) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Eyebrow */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex items-center gap-3 mb-8`}>
          <div className="w-8 h-px bg-cyan-400/50" />
          <span className="text-xs tracking-[0.3em] text-cyan-400/70 uppercase font-medium">The Intelligence Layer</span>
        </div>

        {/* Headline */}
        <h2
          className={`reveal ${isVisible ? 'is-visible' : ''} text-4xl sm:text-5xl md:text-6xl font-light text-white leading-[1.05] mb-20 max-w-3xl`}
          style={{ letterSpacing: '-0.04em' }}
        >
          Turn fragmented signals
          <br />
          into <span className="font-playfair italic text-cyan-400">decisions.</span>
        </h2>

        {/* Pipeline visualization */}
        <div className="relative">
          {/* Desktop: horizontal pipeline */}
          <div className="hidden md:block relative">
            {/* Connecting line */}
            <div className="absolute top-[44px] left-[5%] right-[5%] h-px bg-white/10" />
            <div
              className="absolute top-[44px] left-[5%] h-px bg-gradient-to-r from-cyan-400 to-indigo-400 transition-all duration-700"
              style={{ width: `${(activeStage / (STAGES.length - 1)) * 90}%` }}
            />

            <div className="grid grid-cols-6 gap-4">
              {STAGES.map((stage, i) => {
                const isActive = i === activeStage;
                const isPassed = i < activeStage;
                return (
                  <div
                    key={stage.label}
                    className="flex flex-col items-center text-center"
                    onMouseEnter={() => setActiveStage(i)}
                  >
                    {/* Node */}
                    <div className="relative mb-6">
                      <div
                        className={`w-[88px] h-[88px] rounded-full border flex items-center justify-center transition-all duration-500 ${
                          isActive
                            ? 'border-cyan-400 bg-cyan-400/10 scale-110'
                            : isPassed
                            ? 'border-cyan-400/30 bg-cyan-400/5'
                            : 'border-white/15 bg-white/5'
                        }`}
                      >
                        <span
                          className={`text-2xl font-light transition-colors duration-500 ${
                            isActive ? 'text-cyan-400' : isPassed ? 'text-cyan-400/60' : 'text-white/40'
                          }`}
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {isActive && (
                          <div className="absolute inset-0 rounded-full border border-cyan-400/40 animate-ping" style={{ animationDuration: '2s' }} />
                        )}
                      </div>
                    </div>
                    {/* Label */}
                    <h3
                      className={`text-sm font-medium mb-2 transition-colors duration-500 ${
                        isActive ? 'text-white' : 'text-white/50'
                      }`}
                    >
                      {stage.label}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed transition-all duration-500 ${
                        isActive ? 'text-white/60 opacity-100' : 'text-white/30 opacity-0 md:opacity-60'
                      }`}
                    >
                      {stage.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile: vertical pipeline */}
          <div className="md:hidden relative pl-8">
            {/* Vertical line */}
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-white/10" />
            <div
              className="absolute left-[19px] top-2 w-px bg-gradient-to-b from-cyan-400 to-indigo-400 transition-all duration-700"
              style={{ height: `${(activeStage / (STAGES.length - 1)) * 100}%` }}
            />

            <div className="space-y-8">
              {STAGES.map((stage, i) => {
                const isActive = i === activeStage;
                return (
                  <div key={stage.label} className="relative flex items-start gap-4">
                    <div
                      className={`absolute -left-8 w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-500 ${
                        isActive ? 'border-cyan-400 bg-cyan-400/10 scale-110' : 'border-white/15 bg-white/5'
                      }`}
                    >
                      <span className={`text-sm font-light ${isActive ? 'text-cyan-400' : 'text-white/40'}`}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="ml-6">
                      <h3 className={`text-base font-medium mb-1 ${isActive ? 'text-white' : 'text-white/50'}`}>
                        {stage.label}
                      </h3>
                      <p className={`text-sm leading-relaxed ${isActive ? 'text-white/60' : 'text-white/30'}`}>
                        {stage.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
