import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, RefreshCw } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import AuthBackground from '@/components/AuthBackground';
import BrandLogo from '@/components/BrandLogo';

export default function VerifyEmailPage() {
  const { user, resetPassword } = useAuth();
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0 || !user?.email) return;
    setSending(true);
    await resetPassword(user.email);
    setSending(false);
    setCooldown(60);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#03070d] p-6">
      <AuthBackground />

      <div className="w-full max-w-md relative z-10 text-center">
        <div className="mb-10 flex justify-center">
          <BrandLogo />
        </div>

        <div className="w-16 h-16 rounded-full bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center mx-auto mb-8">
          <Mail className="text-cyan-400" size={28} />
        </div>

        <h1 className="text-3xl font-semibold text-white mb-4">Check your inbox.</h1>
        <p className="text-white/50 leading-relaxed mb-10 max-w-sm mx-auto">
          We've sent a verification link to your email address. Click the link to verify your account and continue.
        </p>

        <div className="flex flex-col items-center gap-4">
          <button
            onClick={handleResend}
            disabled={cooldown > 0 || sending}
            className="inline-flex items-center gap-2 text-sm text-cyan-400/80 hover:text-cyan-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RefreshCw size={14} className={sending ? 'animate-spin' : ''} />
            {cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend verification email'}
          </button>

          <div className="flex items-center gap-6 mt-4 text-sm">
            <Link to="/login" className="text-white/40 hover:text-white/70 transition-colors">
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
