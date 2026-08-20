import { Link } from 'react-router-dom';

export default function BrandLogo({ size = 34 }: { size?: number }) {
  return (
    <Link to="/" className="flex items-center gap-3 group" aria-label="BRICS Innovation home">
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className="text-cyan-400 transition-transform duration-300 group-hover:scale-110">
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
    </Link>
  );
}
