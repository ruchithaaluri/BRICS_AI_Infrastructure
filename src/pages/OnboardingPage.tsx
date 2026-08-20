import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { supabase } from '@/lib/supabase';
import { INFRASTRUCTURE_CATEGORIES, USER_ROLES, type UserRole } from '@/types';
import AuthBackground from '@/components/AuthBackground';
import BrandLogo from '@/components/BrandLogo';

export default function OnboardingPage() {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>([]);
  const [role, setRole] = useState<UserRole | ''>('');
  const [loading, setLoading] = useState(false);

  const toggleInterest = (cat: string) => {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleFinish = async () => {
    if (!user || !supabase) return;
    setLoading(true);
    await supabase.from('profiles').update({
      interests,
      role,
      onboarded: true,
    }).eq('id', user.id);
    await refreshProfile();
    setLoading(false);
    navigate('/app/dashboard');
  };

  const canProceed = step === 0 || (step === 1 && interests.length > 0) || (step === 2 && role !== '');

  return (
    <div className="relative min-h-screen flex flex-col bg-[#03070d]">
      <AuthBackground />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-6 sm:p-10">
        <BrandLogo />
        <div className="flex items-center gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-500 ${
                i === step ? 'w-8 bg-cyan-400' : i < step ? 'w-4 bg-cyan-400/40' : 'w-4 bg-white/10'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-6 pb-16">
        <div className="w-full max-w-2xl">
          {step === 0 && (
            <div className="text-center">
              <h1 className="font-playfair italic text-white text-4xl sm:text-5xl md:text-6xl leading-[1.1] mb-6" style={{ letterSpacing: '-0.03em' }}>
                Let's understand what
                <br />
                you want to explore.
              </h1>
              <p className="text-white/50 text-lg leading-relaxed mb-12 max-w-md mx-auto">
                We'll tailor your workspace to the infrastructure domains you care about most.
              </p>
              <button
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 bg-white text-gray-950 text-sm font-semibold px-8 py-3.5 rounded-full hover:bg-gray-100 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] group"
              >
                Get started
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-3">Select your interests</h2>
              <p className="text-white/50 mb-10">Choose the infrastructure domains you want to monitor.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-12">
                {INFRASTRUCTURE_CATEGORIES.map((cat) => {
                  const selected = interests.includes(cat);
                  return (
                    <button
                      key={cat}
                      onClick={() => toggleInterest(cat)}
                      className={`relative flex items-center gap-3 px-5 py-4 rounded-xl border text-left transition-all duration-200 ${
                        selected
                          ? 'bg-cyan-400/10 border-cyan-400/40'
                          : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        selected ? 'bg-cyan-400 border-cyan-400' : 'border-white/20'
                      }`}>
                        {selected && <Check size={14} className="text-gray-950" />}
                      </div>
                      <span className={`text-sm font-medium ${selected ? 'text-white' : 'text-white/60'}`}>
                        {cat}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  disabled={!canProceed}
                  className="inline-flex items-center gap-2 bg-white text-gray-950 text-sm font-semibold px-8 py-3.5 rounded-full hover:bg-gray-100 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed group"
                >
                  Continue
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-3">Choose your role</h2>
              <p className="text-white/50 mb-10">How will you use this platform?</p>
              <div className="space-y-3 mb-12">
                {USER_ROLES.map((r) => {
                  const selected = role === r;
                  return (
                    <button
                      key={r}
                      onClick={() => setRole(r)}
                      className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl border text-left transition-all duration-200 ${
                        selected
                          ? 'bg-cyan-400/10 border-cyan-400/40'
                          : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 shrink-0 transition-all ${
                        selected ? 'border-cyan-400 bg-cyan-400' : 'border-white/20'
                      }`}>
                        {selected && <div className="w-2 h-2 rounded-full bg-gray-950 m-auto mt-[3px]" />}
                      </div>
                      <span className={`text-base font-medium ${selected ? 'text-white' : 'text-white/60'}`}>
                        {r}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="text-sm text-white/40 hover:text-white/70 transition-colors"
                >
                  ← Back
                </button>
                <button
                  onClick={handleFinish}
                  disabled={!canProceed || loading}
                  className="inline-flex items-center gap-2 bg-white text-gray-950 text-sm font-semibold px-8 py-3.5 rounded-full hover:bg-gray-100 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-gray-400/40 border-t-gray-700 rounded-full animate-spin" />
                  ) : (
                    <>
                      Enter the Platform
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
