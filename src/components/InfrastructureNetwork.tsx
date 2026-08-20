import { useEffect, useRef, useState } from 'react';

type NodeTier = 'primary' | 'secondary' | 'tertiary';

interface NodeDef {
  x: number;
  y: number;
  r: number;
  tier: NodeTier;
  label?: string;
  delay: number;
}

// Primary nodes: important infrastructure signals (larger, labeled, with bloom)
// Secondary nodes: supporting data (medium, no labels)
// Tertiary nodes: tiny low-opacity activity
const NODES: NodeDef[] = [
  { x: 15, y: 22, r: 3.5, tier: 'primary', label: 'CITIZEN SIGNAL', delay: 0 },
  { x: 32, y: 14, r: 2, tier: 'secondary', delay: 0.5 },
  { x: 48, y: 28, r: 4, tier: 'primary', label: 'PUBLIC DATA', delay: 1.0 },
  { x: 68, y: 18, r: 2.5, tier: 'secondary', delay: 0.3 },
  { x: 82, y: 32, r: 3.5, tier: 'primary', label: 'INFRASTRUCTURE', delay: 0.8 },
  { x: 22, y: 48, r: 2, tier: 'secondary', delay: 1.2 },
  { x: 42, y: 55, r: 4, tier: 'primary', label: 'DEMAND', delay: 0.6 },
  { x: 60, y: 50, r: 2, tier: 'secondary', delay: 1.5 },
  { x: 78, y: 58, r: 2.5, tier: 'secondary', delay: 0.4 },
  { x: 12, y: 68, r: 3.5, tier: 'primary', label: 'IMPACT', delay: 1.0 },
  { x: 38, y: 78, r: 2, tier: 'secondary', delay: 0.7 },
  { x: 58, y: 72, r: 2.5, tier: 'secondary', delay: 1.3 },
  { x: 88, y: 75, r: 2, tier: 'secondary', delay: 0.2 },
  // Tertiary nodes — tiny scattered activity
  { x: 28, y: 32, r: 1, tier: 'tertiary', delay: 0.9 },
  { x: 72, y: 42, r: 1, tier: 'tertiary', delay: 1.1 },
  { x: 52, y: 12, r: 1, tier: 'tertiary', delay: 0.4 },
  { x: 8, y: 40, r: 1, tier: 'tertiary', delay: 1.4 },
  { x: 92, y: 50, r: 1, tier: 'tertiary', delay: 0.6 },
  { x: 45, y: 88, r: 1, tier: 'tertiary', delay: 1.6 },
  { x: 68, y: 88, r: 1, tier: 'tertiary', delay: 0.3 },
];

// Only animate signal particles on select directional paths
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [6, 10], [8, 12], [10, 11], [11, 12],
  [2, 6], [3, 7],
];

// Only a few edges get animated signal particles — calm, not busy
const ANIMATED_EDGES = [0, 4, 5, 9, 13, 14];

const TIER_STYLES: Record<NodeTier, { opacity: number; fill: string; glowR: number; pulseAnim: string }> = {
  primary: { opacity: 0.9, fill: '#38bdf8', glowR: 2.5, pulseAnim: 'nodePulsePrimary' },
  secondary: { opacity: 0.5, fill: '#38bdf8', glowR: 1.5, pulseAnim: 'nodePulse' },
  tertiary: { opacity: 0.25, fill: '#818cf8', glowR: 0, pulseAnim: 'none' },
};

export default function InfrastructureNetwork() {
  const [mounted, setMounted] = useState(false);
  const [signalProgress, setSignalProgress] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setSignalProgress((p) => (p + dt * 0.18) % 1);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      {/* Distant background network — very low opacity, no animation. Hidden on mobile for simplicity. */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full hidden md:block"
        style={{ opacity: mounted ? 0.3 : 0, transition: 'opacity 2s ease' }}
     >
        <defs>
          <linearGradient id="bgEdgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Distant thin connections */}
        <g stroke="url(#bgEdgeGrad)" strokeWidth="0.08" fill="none">
          <path d="M 5 10 L 25 20 L 45 8 L 65 15 L 85 5" />
          <path d="M 10 90 L 30 80 L 50 92 L 70 82 L 90 90" />
          <path d="M 3 45 L 20 40 L 35 50" />
          <path d="M 65 50 L 80 45 L 97 40" />
        </g>
        {/* Distant tiny nodes */}
        {[[8, 12], [25, 8], [45, 5], [65, 10], [85, 6], [10, 92], [35, 88], [55, 95], [75, 85], [95, 92], [3, 45], [97, 40]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="0.6" fill="#38bdf8" opacity="0.15" />
        ))}
      </svg>

      {/* Main foreground network */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        style={{ opacity: mounted ? 1 : 0, transition: 'opacity 1.5s ease' }}
      >
        <defs>
          <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.03" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* Edges — static, low opacity */}
        {EDGES.map(([a, b], i) => {
          const na = NODES[a];
          const nb = NODES[b];
          return (
            <line
              key={i}
              x1={na.x}
              y1={na.y}
              x2={nb.x}
              y2={nb.y}
              stroke="url(#edgeGrad)"
              strokeWidth="0.12"
            />
          );
        })}

        {/* Moving signal particles — only on select paths */}
        {ANIMATED_EDGES.map((edgeIdx) => {
          const [a, b] = EDGES[edgeIdx];
          const na = NODES[a];
          const nb = NODES[b];
          const t = (signalProgress + edgeIdx * 0.12) % 1;
          const px = na.x + (nb.x - na.x) * t;
          const py = na.y + (nb.y - na.y) * t;
          return (
            <circle
              key={`p-${edgeIdx}`}
              cx={px}
              cy={py}
              r="0.35"
              fill="#38bdf8"
              opacity="0.6"
            />
          );
        })}

        {/* Nodes */}
        {NODES.map((node, i) => {
          const style = TIER_STYLES[node.tier];
          return (
            <g key={i} className={node.tier === 'tertiary' ? 'hidden md:block' : undefined}>
              {/* Bloom only on primary nodes */}
              {node.tier === 'primary' && (
                <circle cx={node.x} cy={node.y} r={node.r * style.glowR} fill="url(#nodeGlow)" opacity="0.25" />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={node.r * 0.5}
                fill={style.fill}
                opacity={style.opacity}
                style={
                  style.pulseAnim !== 'none'
                    ? {
                        animation: `${style.pulseAnim} 3s ease-in-out infinite`,
                        animationDelay: `${node.delay}s`,
                        transformOrigin: `${node.x}px ${node.y}px`,
                      }
                    : undefined
                }
              />
              {node.label && (
                <text
                  x={node.x}
                  y={node.y - node.r - 1.5}
                  textAnchor="middle"
                  fill="white"
                  opacity="0.12"
                  fontSize="1"
                  letterSpacing="0.15"
                  fontFamily="Inter, sans-serif"
                  fontWeight="500"
                  className="hidden md:block"
                >
                  {node.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
