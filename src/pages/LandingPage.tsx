import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import ProblemSection from '@/components/ProblemSection';
import IntelligenceSection from '@/components/IntelligenceSection';
import MultilingualSection from '@/components/MultilingualSection';
import DataLayerSection from '@/components/DataLayerSection';
import DemandHotspots from '@/components/DemandHotspots';
import ImpactSection from '@/components/ImpactSection';
import FinalCTA from '@/components/FinalCTA';

function NetworkDivider() {
  return (
    <div className="relative h-24 md:h-32 overflow-hidden pointer-events-none">
      <svg
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        <defs>
          <linearGradient id="divLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="50" x2="100" y2="50" stroke="url(#divLine)" strokeWidth="0.15" />
        <circle cx="50" cy="50" r="0.8" fill="#38bdf8" opacity="0.3" />
        <circle cx="50" cy="50" r="2" fill="none" stroke="#38bdf8" strokeWidth="0.1" opacity="0.15" />
      </svg>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div
      className="min-h-screen bg-[#03070d] text-white tracking-[-0.02em]"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <Navigation />
      <main>
        <Hero />
        <ProblemSection />
        <NetworkDivider />
        <IntelligenceSection />
        <MultilingualSection />
        <NetworkDivider />
        <DataLayerSection />
        <DemandHotspots />
        <NetworkDivider />
        <ImpactSection />
        <FinalCTA />
      </main>
    </div>
  );
}
