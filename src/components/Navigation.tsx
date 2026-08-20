import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Challenge', href: '#problem' },
  { label: 'Innovation', href: '#intelligence' },
  { label: 'AI Infrastructure', href: '#multilingual' },
  { label: 'Data', href: '#data' },
  { label: 'Impact', href: '#impact' },
];

function BrandMark() {
  return (
    <a href="#top" className="flex items-center gap-3 group" aria-label="BRICS Innovation home">
      <svg width="34" height="34" viewBox="0 0 40 40" fill="none" className="text-cyan-400 transition-transform duration-300 group-hover:scale-110">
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
        <line x1="7" y1="20" x2="33" y2="20" stroke="currentColor" strokeWidth="1" opacity="0.2" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="text-white font-semibold text-sm tracking-[0.15em]">BRICS</span>
        <span className="text-white/40 text-[10px] tracking-[0.25em] mt-0.5">INNOVATION</span>
      </div>
    </a>
  );
}

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
      const sections = NAV_ITEMS.map((item) => item.href.slice(1));
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120 && rect.bottom >= 120) {
            setActiveSection(id);
            return;
          }
        }
      }
      setActiveSection('');
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] flex items-center justify-between p-4 sm:p-5 transition-all duration-500 ${
          scrolled ? 'bg-[#03070d]/80 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'
        }`}
      >
        <BrandMark />

        {/* Desktop center nav */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-1 bg-white/[0.06] backdrop-blur-xl border border-white/10 rounded-full px-2 py-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.href.slice(1);
            return (
              <a
                key={item.label}
                href={item.href}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-white text-black'
                    : 'text-white/65 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/login"
            className="text-white/65 hover:text-white text-sm font-medium px-4 py-2.5 transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            className="inline-flex bg-white text-gray-950 text-sm font-semibold px-6 py-2.5 rounded-full hover:bg-gray-100 transition-all duration-300 hover:scale-[1.03] active:scale-95"
          >
            Build the Future
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(true)}
          className="md:hidden text-white p-2 -mr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 rounded-lg"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
        >
          <Menu size={24} />
        </button>
      </nav>

      {/* Mobile full-screen overlay */}
      <div
        className={`fixed inset-0 z-[200] bg-[#03070d] md:hidden transition-all duration-500 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between p-4 sm:p-5">
          <BrandMark />
          <button
            onClick={() => setMobileOpen(false)}
            className="text-white p-2 -mr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 rounded-lg"
            aria-label="Close navigation menu"
          >
            <X size={24} />
          </button>
        </div>
        <div className="flex flex-col items-center justify-center gap-2 mt-20 px-6">
          {NAV_ITEMS.map((item, i) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="text-3xl sm:text-4xl font-light text-white/80 hover:text-white transition-colors duration-300 py-3 tracking-tight"
              style={{
                opacity: mobileOpen ? 1 : 0,
                transform: mobileOpen ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 0.5s ${0.1 + i * 0.07}s, transform 0.5s ${0.1 + i * 0.07}s`,
              }}
            >
              {item.label}
            </a>
          ))}
          <div className="flex flex-col items-center gap-4 mt-8">
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="text-white/65 hover:text-white text-base font-medium transition-all"
              style={{
                opacity: mobileOpen ? 1 : 0,
                transform: mobileOpen ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.5s 0.5s, transform 0.5s 0.5s',
              }}
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              onClick={() => setMobileOpen(false)}
              className="bg-white text-gray-950 text-base font-semibold px-8 py-3.5 rounded-full hover:bg-gray-100 transition-all"
              style={{
                opacity: mobileOpen ? 1 : 0,
                transform: mobileOpen ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.5s 0.55s, transform 0.5s 0.55s',
              }}
            >
              Build the Future
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
