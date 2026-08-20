import { useReveal } from '@/hooks/useReveal';

const STAGES = [
  {
    num: '01',
    title: 'Citizen Signals',
    desc: 'Thousands of multilingual requests are collected from the places people live, work, and travel — through voice, text, and messaging.',
  },
  {
    num: '02',
    title: 'Infrastructure Gaps',
    desc: 'AI clusters and classifies signals by domain and geography, revealing where infrastructure falls short of expressed need.',
  },
  {
    num: '03',
    title: 'Priority Projects',
    desc: 'Demand hotspots are cross-referenced with demographic data and investment plans to surface high-impact projects.',
  },
  {
    num: '04',
    title: 'Measured Impact',
    desc: 'As projects are delivered, outcomes are tracked against the original signals — closing the loop between citizen voice and public result.',
  },
];

export default function ImpactSection() {
  const { ref, isVisible } = useReveal();

  return (
    <section
      id="impact"
      ref={ref}
      className="relative py-28 md:py-40 px-5 sm:px-10 md:px-14 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #03070d 0%, #06111c 100%)' }}
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 50% 40% at 50% 30%, rgba(56,189,248,0.05) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Eyebrow */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex items-center gap-3 mb-8`}>
          <div className="w-8 h-px bg-cyan-400/50" />
          <span className="text-xs tracking-[0.3em] text-cyan-400/70 uppercase font-medium">Impact</span>
        </div>

        {/* Headline */}
        <h2
          className={`reveal ${isVisible ? 'is-visible' : ''} text-4xl sm:text-5xl md:text-6xl font-light text-white leading-[1.05] mb-20 max-w-3xl`}
          style={{ letterSpacing: '-0.04em' }}
        >
          From feedback to
          <br />
          <span className="font-playfair italic text-cyan-400">measurable impact.</span>
        </h2>

        {/* Stages */}
        <div className="space-y-0">
          {STAGES.map((stage, i) => (
            <div
              key={stage.num}
              className={`reveal ${isVisible ? 'is-visible' : ''} group border-t border-white/10 py-12 md:py-16 ${
                i === STAGES.length - 1 ? 'border-b' : ''
              }`}
              style={{ transitionDelay: `${0.1 + i * 0.12}s` }}
            >
              <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-start">
                {/* Number */}
                <div className="md:col-span-2">
                  <span className="text-5xl md:text-7xl font-light text-white/10 group-hover:text-cyan-400/30 transition-colors duration-500 block">
                    {stage.num}
                  </span>
                </div>
                {/* Title */}
                <div className="md:col-span-4">
                  <h3 className="text-2xl md:text-3xl font-medium text-white group-hover:text-cyan-400 transition-colors duration-500">
                    {stage.title}
                  </h3>
                </div>
                {/* Description */}
                <div className="md:col-span-6">
                  <p className="text-base md:text-lg text-white/50 leading-relaxed">{stage.desc}</p>
                </div>
              </div>
              {/* Progress indicator line */}
              <div className="mt-6 md:mt-8 ml-0 md:ml-[8.33%] h-px bg-gradient-to-r from-cyan-400/0 via-cyan-400/20 to-transparent w-0 group-hover:w-full transition-all duration-1000" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
