import { useEffect, useState } from 'react';
import { Mic, MessageSquare, FileText, ArrowDown } from 'lucide-react';
import { useReveal } from '@/hooks/useReveal';

const LANGUAGES = [
  { label: 'English', sample: 'We need better roads in the eastern district.' },
  { label: 'Português', sample: 'Precisamos de melhor transporte público.' },
  { label: 'हिन्दी', sample: 'हमें पीने के पानी की बेहतर व्यवस्था चाहिए।' },
  { label: 'Bahasa Indonesia', sample: 'Kami membutuhkan akses internet yang lebih baik.' },
  { label: '中文', sample: '我们需要更好的医疗基础设施。' },
  { label: 'العربية', sample: 'نحتاج إلى بنية تحتية أفضل للطاقة.' },
  { label: 'Русский', sample: 'Нам нужна лучшая цифровая инфраструктура.' },
];

const CAPABILITIES = [
  { num: '01', title: 'Multilingual NLP', desc: 'Models trained to understand citizen requests across major and regional languages.' },
  { num: '02', title: 'Regional Languages', desc: 'Support for languages spoken across diverse BRICS regions and communities.' },
  { num: '03', title: 'Semantic Clustering', desc: 'Requests are grouped by meaning, not just keywords — surfacing true demand patterns.' },
  { num: '04', title: 'Intent Detection', desc: 'Each signal is classified by infrastructure domain: transport, water, energy, health, digital.' },
  { num: '05', title: 'Language Normalization', desc: 'All inputs are normalized into a shared representation for cross-region analysis.' },
];

const CHANNELS = [
  { icon: Mic, label: 'Voice' },
  { icon: FileText, label: 'Text' },
  { icon: MessageSquare, label: 'Messaging Apps' },
];

export default function MultilingualSection() {
  const { ref, isVisible } = useReveal();
  const [activeLang, setActiveLang] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setActiveLang((l) => (l + 1) % LANGUAGES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [isVisible]);

  return (
    <section
      id="multilingual"
      ref={ref}
      className="relative py-28 md:py-40 px-5 sm:px-10 md:px-14 overflow-hidden"
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 50% 50% at 30% 50%, rgba(129,140,248,0.05) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Eyebrow */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex items-center gap-3 mb-8`}>
          <div className="w-8 h-px bg-indigo-400/50" />
          <span className="text-xs tracking-[0.3em] text-indigo-400/70 uppercase font-medium">Multilingual AI</span>
        </div>

        {/* Headline */}
        <h2
          className={`reveal ${isVisible ? 'is-visible' : ''} text-4xl sm:text-5xl md:text-6xl font-light text-white leading-[1.05] mb-6 max-w-3xl`}
          style={{ letterSpacing: '-0.04em' }}
        >
          One infrastructure layer.
          <br />
          <span className="font-playfair italic text-indigo-400">Many languages.</span>
        </h2>

        <p
          className={`reveal ${isVisible ? 'is-visible' : ''} text-lg text-white/60 leading-relaxed max-w-2xl mb-16`}
          style={{ transitionDelay: '0.15s' }}
        >
          The platform receives citizen development requests through voice, text, and messaging applications — in the languages people actually speak.
        </p>

        {/* Input channels */}
        <div className={`reveal ${isVisible ? 'is-visible' : ''} flex flex-wrap items-center gap-4 mb-16`}>
          {CHANNELS.map((ch) => (
            <div
              key={ch.label}
              className="flex items-center gap-2.5 px-5 py-3 rounded-full bg-white/[0.04] border border-white/10"
            >
              <ch.icon size={18} className="text-cyan-400" />
              <span className="text-sm text-white/80 font-medium">{ch.label}</span>
            </div>
          ))}
          <ArrowDown size={16} className="text-white/30 ml-2 animate-bounce" style={{ animationDuration: '2s' }} />
        </div>

        {/* Language display */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 mb-24">
          {/* Left: language list */}
          <div className={`reveal ${isVisible ? 'is-visible' : ''} space-y-1`}>
            {LANGUAGES.map((lang, i) => {
              const isActive = i === activeLang;
              return (
                <button
                  key={lang.label}
                  onClick={() => setActiveLang(i)}
                  className={`w-full text-left flex items-center gap-4 py-3.5 px-4 rounded-lg transition-all duration-300 ${
                    isActive ? 'bg-white/[0.06] border border-white/10' : 'border border-transparent hover:bg-white/[0.02]'
                  }`}
                >
                  <span
                    className={`text-base font-medium transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-white/40'
                    }`}
                    style={lang.label === 'العربية' ? { direction: 'rtl' } : undefined}
                  >
                    {lang.label}
                  </span>
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />}
                </button>
              );
            })}
          </div>

          {/* Right: active language sample */}
          <div className={`reveal ${isVisible ? 'is-visible' : ''} relative`}>
            <div className="sticky top-32 p-8 md:p-10 rounded-2xl bg-gradient-to-br from-white/[0.04] to-transparent border border-white/10 min-h-[200px] flex flex-col justify-center">
              <span className="text-xs tracking-[0.25em] text-cyan-400/60 uppercase mb-4">
                {LANGUAGES[activeLang].label}
              </span>
              <p
                className="text-2xl md:text-3xl font-light text-white/90 leading-relaxed transition-all duration-500"
                style={{
                  direction: ['العربية', 'हिन्दी'].includes(LANGUAGES[activeLang].label) ? 'rtl' : 'ltr',
                }}
                key={activeLang}
              >
                {LANGUAGES[activeLang].sample}
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs text-white/30">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400/50" />
                <span>Parsed as: Infrastructure demand signal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Capabilities — editorial list, not card grid */}
        <div className="border-t border-white/10">
          {CAPABILITIES.map((cap, i) => (
            <div
              key={cap.num}
              className={`reveal ${isVisible ? 'is-visible' : ''} group border-b border-white/10 py-7 md:py-8 flex items-start gap-6 md:gap-10 transition-colors duration-300 hover:bg-white/[0.02]`}
              style={{ transitionDelay: `${0.1 + i * 0.08}s` }}
            >
              <span className="text-xs text-white/30 font-mono tracking-wider pt-1 w-8 shrink-0">{cap.num}</span>
              <div className="flex-1 flex flex-col md:flex-row md:items-center md:gap-12">
                <h3 className="text-lg md:text-xl font-medium text-white mb-2 md:mb-0 md:w-2/5 group-hover:text-indigo-400 transition-colors duration-300">
                  {cap.title}
                </h3>
                <p className="text-sm md:text-base text-white/50 leading-relaxed md:w-3/5">{cap.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
