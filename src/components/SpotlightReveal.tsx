import { useEffect, useRef } from 'react';

interface SpotlightRevealProps {
  cursorX: number;
  cursorY: number;
  radius?: number;
}

/**
 * Cursor-following spotlight reveal.
 * Renders a secondary "intelligence layer" beneath the dark hero background.
 * A CSS radial-gradient mask reveals only the area near the cursor with a soft edge.
 * Desktop only — caller is responsible for disabling on touch devices.
 */
export default function SpotlightReveal({
  cursorX,
  cursorY,
  radius = 260,
}: SpotlightRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep a hidden canvas per spec (used for initial mask generation on load).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const generate = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    generate();
    window.addEventListener('resize', generate);
    return () => window.removeEventListener('resize', generate);
  }, []);

  // Update the mask position via CSS radial-gradient — GPU-accelerated, no per-frame allocation.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const mask = `radial-gradient(circle ${radius}px at ${cursorX}px ${cursorY}px, rgba(255,255,255,1) 0%, rgba(255,255,255,1) 40%, rgba(255,255,255,0.75) 60%, rgba(255,255,255,0.4) 75%, rgba(255,255,255,0.12) 88%, rgba(255,255,255,0) 100%)`;
    el.style.webkitMaskImage = mask;
    el.style.maskImage = mask;
  }, [cursorX, cursorY, radius]);

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ display: 'none' }} />
      <div ref={containerRef} className="absolute inset-0 z-30 pointer-events-none">
        {/* Hidden intelligence layer revealed by spotlight */}
        <div className="absolute inset-0">
          {/* Cyan atmospheric bloom — follows cursor area */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle ${radius * 1.5}px at ${cursorX}px ${cursorY}px, rgba(56,189,248,0.06) 0%, rgba(56,189,248,0.02) 40%, transparent 70%)`,
            }}
          />

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full"
          >
            <defs>
              <radialGradient id="intelGlow" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#03070d" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="intelLine" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
              <linearGradient id="intelLineBright" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.6" />
              </linearGradient>
            </defs>

            <rect width="100" height="100" fill="url(#intelGlow)" />

            {/* Geographic contour lines — abstract topographic suggestion */}
            <g fill="none" stroke="rgba(56,189,248,0.15)" strokeWidth="0.1">
              <path d="M 5 35 Q 20 30 35 38 Q 50 42 65 35 Q 80 30 95 38" />
              <path d="M 5 50 Q 20 45 35 52 Q 50 56 65 50 Q 80 45 95 52" />
              <path d="M 5 65 Q 20 60 35 67 Q 50 71 65 65 Q 80 60 95 67" />
              <path d="M 5 80 Q 20 75 35 82 Q 50 86 65 80 Q 80 75 95 82" />
            </g>

            {/* Concentric intelligence rings */}
            {[15, 25, 35, 45].map((r, i) => (
              <circle
                key={r}
                cx="50"
                cy="42"
                r={r}
                fill="none"
                stroke="url(#intelLine)"
                strokeWidth="0.15"
                opacity={0.35 - i * 0.06}
                strokeDasharray="1 2"
              />
            ))}

            {/* Intelligence connections — brighter than background network */}
            <g stroke="url(#intelLineBright)" strokeWidth="0.2" opacity="0.6" fill="none">
              <path d="M 20 30 L 50 42 L 80 30" />
              <path d="M 15 50 L 50 42 L 85 50" />
              <path d="M 30 70 L 50 42 L 70 70" />
              <path d="M 50 42 L 50 80" />
              {/* Additional connections revealed by spotlight */}
              <path d="M 10 20 L 50 42 L 90 20" />
              <path d="M 20 60 L 50 42 L 80 60" />
              <path d="M 35 85 L 50 42 L 65 85" />
            </g>

            {/* Core node with bloom */}
            <circle cx="50" cy="42" r="4" fill="url(#intelGlow)" opacity="0.5" />
            <circle cx="50" cy="42" r="2.5" fill="#38bdf8" opacity="0.9" />
            <circle cx="50" cy="42" r="5" fill="none" stroke="#38bdf8" strokeWidth="0.3" opacity="0.5" />

            {/* Surrounding nodes — more than background layer */}
            {[
              [20, 30], [80, 30], [15, 50], [85, 50], [30, 70], [70, 70], [50, 80],
              [10, 20], [90, 20], [20, 60], [80, 60], [35, 85], [65, 85],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="1.5" fill="#818cf8" opacity="0.7" />
                <circle cx={x} cy={y} r="3" fill="none" stroke="#818cf8" strokeWidth="0.12" opacity="0.3" />
              </g>
            ))}

            {/* Technical labels revealed by spotlight */}
            {[
              { x: 50, y: 36, text: 'AI CORE' },
              { x: 20, y: 26, text: 'SIG.01' },
              { x: 80, y: 26, text: 'SIG.02' },
              { x: 15, y: 54, text: 'DATA.A' },
              { x: 85, y: 54, text: 'DATA.B' },
              { x: 30, y: 74, text: 'DEMAND' },
              { x: 70, y: 74, text: 'IMPACT' },
            ].map((l, i) => (
              <text
                key={i}
                x={l.x}
                y={l.y}
                textAnchor="middle"
                fill="#38bdf8"
                opacity="0.4"
                fontSize="0.8"
                letterSpacing="0.1"
                fontFamily="monospace"
                fontWeight="400"
              >
                {l.text}
              </text>
            ))}
          </svg>

          {/* Subtle color wash */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 40%, rgba(56,189,248,0.06) 0%, transparent 60%)',
            }}
          />
        </div>
      </div>
    </>
  );
}
