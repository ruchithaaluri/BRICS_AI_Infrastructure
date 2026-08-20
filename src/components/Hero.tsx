import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import InfrastructureNetwork from './InfrastructureNetwork';
import SpotlightReveal from './SpotlightReveal';

const SPOTLIGHT_R = 260;

export default function Hero() {
  const mouse = useRef({ x: -999, y: -999 });
  const smooth = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });
  const [isTouch, setIsTouch] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const bgRef = useRef<HTMLDivElement>(null);
  const netRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Detect touch / fine pointer capability.
    const mq = window.matchMedia('(hover: none), (pointer: coarse)');
    setIsTouch(mq.matches);

    if (mq.matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const tick = () => {
      smooth.current.x += (mouse.current.x - smooth.current.x) * 0.1;
      smooth.current.y += (mouse.current.y - smooth.current.y) * 0.1;
      setCursorPos({ x: smooth.current.x, y: smooth.current.y });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Subtle scroll parallax for background and network layers
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrollY(y);
      if (bgRef.current) {
        bgRef.current.style.transform = `translateY(${y * 0.3}px)`;
      }
      if (netRef.current) {
        netRef.current.style.transform = `translateY(${y * 0.15}px)`;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden bg-[#03070d] h-screen"
      style={{ height: '100dvh' }}
    >
      {/* ===== Background layer (z-10) ===== */}
      <div ref={bgRef} className="absolute inset-0 z-10 hero-zoom parallax-slow">
        {/* Base gradient — deep atmospheric depth */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 70% at 50% 25%, #081927 0%, #06111c 45%, #03070d 100%)',
          }}
        />
        {/* Distant infrastructure geometry — very subtle silhouettes */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            background:
              'linear-gradient(180deg, transparent 60%, rgba(56,189,248,0.15) 75%, transparent 90%)',
          }}
        />
        {/* Grid overlay — finer, more subtle */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />
        {/* Geographic contour suggestion */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            background:
              'radial-gradient(circle at 20% 70%, rgba(56,189,248,0.3) 0%, transparent 30%), radial-gradient(circle at 80% 30%, rgba(129,140,248,0.2) 0%, transparent 35%)',
          }}
        />
        {/* Vignette — dark edges for cinematic depth */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 100% 80% at 50% 45%, transparent 40%, rgba(3,7,13,0.6) 100%)',
          }}
        />
        {/* Bottom fade */}
        <div
          className="absolute bottom-0 left-0 right-0 h-48"
          style={{ background: 'linear-gradient(to bottom, transparent, #03070d)' }}
        />
      </div>

      {/* ===== Infrastructure network (z-20) ===== */}
      <div ref={netRef} className="absolute inset-0 z-20 parallax-slow">
        <InfrastructureNetwork />
      </div>

      {/* ===== Spotlight reveal (z-30) — desktop only ===== */}
      {!isTouch && cursorPos.x > -100 && (
        <SpotlightReveal cursorX={cursorPos.x} cursorY={cursorPos.y} radius={SPOTLIGHT_R} />
      )}

      {/* ===== Hero content (z-50) ===== */}
      <div
        className="relative z-50 h-full w-full"
        style={{ transform: `translateY(${scrollY * -0.1}px)` }}
      >
        {/* Heading — optically centered, large editorial composition */}
        <div className="absolute top-[16%] left-0 right-0 flex flex-col items-center text-center px-5 pointer-events-none">
          <h1 className="hero-anim hero-reveal" style={{ animationDelay: '0.25s' }}>
            <span
              className="font-playfair italic font-normal text-white leading-[0.95] block text-5xl sm:text-7xl md:text-[8.5rem] lg:text-[9rem]"
              style={{ letterSpacing: '-0.04em' }}
            >
              Intelligence for
            </span>
          </h1>
          <h1 className="hero-anim hero-reveal mt-2 md:mt-3" style={{ animationDelay: '0.42s' }}>
            <span
              className="text-white leading-[0.85] block text-5xl sm:text-7xl md:text-[8.5rem] lg:text-[9rem] font-semibold"
              style={{ letterSpacing: '-0.06em' }}
            >
              public infrastructure
            </span>
          </h1>
        </div>

        {/* Bottom-left supporting copy */}
        <div
          className="hidden sm:block absolute bottom-14 left-10 md:left-14 max-w-[280px] hero-anim hero-fade"
          style={{ animationDelay: '0.70s' }}
        >
          <p className="text-sm text-white/70 leading-relaxed">
            Citizens generate thousands of signals about the places they live, work, travel, and build. The challenge is turning those signals into infrastructure decisions that matter.
          </p>
        </div>

        {/* Bottom-right CTA block */}
        <div
          className="absolute bottom-10 sm:bottom-24 left-5 right-5 sm:left-auto sm:right-10 md:right-14 max-w-full sm:max-w-[300px] hero-anim hero-fade"
          style={{ animationDelay: '0.85s' }}
        >
          <p className="text-sm text-white/60 leading-relaxed mb-5">
            A multilingual AI platform that brings together citizen requests, demographic data, infrastructure indices, and public investment plans — revealing demand hotspots and helping policymakers prioritize high-impact development.
          </p>
          <a
            href="#problem"
            className="inline-flex items-center gap-2 bg-white text-gray-950 text-sm font-semibold px-7 py-3 rounded-full transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:bg-gray-100 group"
          >
            Explore the Challenge
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2 pointer-events-none">
          <span className="text-[10px] text-white/30 tracking-[0.3em] uppercase">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-white/30 to-transparent" />
        </div>
      </div>
    </section>
  );
}
