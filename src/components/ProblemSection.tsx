import { useReveal } from '@/hooks/useReveal';

const PROBLEMS = [
  { num: '01', title: 'Misaligned public spending', desc: 'Investment decisions often diverge from where citizen need is most acute.' },
  { num: '02', title: 'Unaddressed infrastructure gaps', desc: 'Critical gaps in transport, water, and connectivity persist without structured signals.' },
  { num: '03', title: 'Fragmented citizen requests', desc: 'Feedback arrives across channels, languages, and formats — rarely consolidated.' },
  { num: '04', title: 'Slow prioritization', desc: 'Without synthesized demand data, prioritization cycles stretch across planning horizons.' },
  { num: '05', title: 'Disconnected datasets', desc: 'Demographic, infrastructure, and investment data live in separate silos.' },
  { num: '06', title: 'Limited impact measurement', desc: 'Once projects are approved, feedback loops to measure real-world impact are weak.' },
];

export default function ProblemSection() {
  const { ref, isVisible } = useReveal();

  return (
    <section id="problem" ref={ref} className="relative py-28 md:py-40 px-5 sm:px-10 md:px-14 overflow-hidden">
      {/* Ambient background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 80% 20%, rgba(56,189,248,0.04) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Eyebrow */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex items-center gap-3 mb-8`}>
          <div className="w-8 h-px bg-cyan-400/50" />
          <span className="text-xs tracking-[0.3em] text-cyan-400/70 uppercase font-medium">The Problem</span>
        </div>

        {/* Headline */}
        <h2
          className={`reveal ${isVisible ? 'is-visible' : ''} text-4xl sm:text-5xl md:text-6xl font-light text-white leading-[1.05] mb-16 max-w-4xl`}
          style={{ letterSpacing: '-0.04em' }}
        >
          The signal is everywhere.
          <br />
          <span className="text-white/40">The system is fragmented.</span>
        </h2>

        {/* Intro paragraph */}
        <p
          className={`reveal ${isVisible ? 'is-visible' : ''} text-lg text-white/60 leading-relaxed max-w-2xl mb-20`}
          style={{ transitionDelay: '0.15s' }}
        >
          Governments often struggle to consolidate citizen feedback and align it with national infrastructure priorities. The information exists — but it is scattered, multilingual, and disconnected from the planning systems that could act on it.
        </p>

        {/* Problems list — editorial, not card grid */}
        <div className="border-t border-white/10">
          {PROBLEMS.map((p, i) => (
            <div
              key={p.num}
              className={`reveal ${isVisible ? 'is-visible' : ''} group border-b border-white/10 py-7 md:py-8 flex items-start gap-6 md:gap-10 transition-colors duration-300 hover:bg-white/[0.02]`}
              style={{ transitionDelay: `${0.1 + i * 0.08}s` }}
            >
              <span className="text-xs text-white/30 font-mono tracking-wider pt-1 w-8 shrink-0">{p.num}</span>
              <div className="flex-1 flex flex-col md:flex-row md:items-center md:gap-12">
                <h3 className="text-xl md:text-2xl font-medium text-white mb-2 md:mb-0 md:w-1/2 group-hover:text-cyan-400 transition-colors duration-300">
                  {p.title}
                </h3>
                <p className="text-sm md:text-base text-white/50 leading-relaxed md:w-1/2">{p.desc}</p>
              </div>
              <div className="w-px h-full bg-gradient-to-b from-transparent via-cyan-400/0 to-transparent group-hover:via-cyan-400/30 transition-all duration-500 self-stretch" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
