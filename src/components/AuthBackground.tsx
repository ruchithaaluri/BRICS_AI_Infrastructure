/**
 * Shared atmospheric background for auth pages.
 * Reuses the infrastructure network visual language from the landing page
 * so authentication feels like entering the same world.
 */
export default function AuthBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 30%, #081927 0%, #06111c 50%, #03070d 100%)',
        }}
      />
      {/* Grid */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />
      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 100% 80% at 50% 50%, transparent 40%, rgba(3,7,13,0.7) 100%)',
        }}
      />
      {/* Subtle network lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-30"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="authEdge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g stroke="url(#authEdge)" strokeWidth="0.1" fill="none">
          <path d="M 5 20 L 25 15 L 45 25 L 65 12 L 85 22" />
          <path d="M 10 70 L 30 80 L 50 65 L 70 78 L 90 68" />
          <path d="M 15 45 L 35 50 L 55 40 L 75 48" />
        </g>
        {[[8, 18], [25, 12], [45, 28], [65, 10], [85, 24], [12, 72], [32, 82], [52, 62], [72, 80], [92, 66], [18, 48], [38, 52], [58, 42], [78, 50]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="0.5" fill="#38bdf8" opacity="0.2" />
        ))}
      </svg>
    </div>
  );
}
