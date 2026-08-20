import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import AuthBackground from '@/components/AuthBackground';
import BrandLogo from '@/components/BrandLogo';
import AuthInput from '@/components/AuthInput';
import AuthButton from '@/components/AuthButton';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#03070d] p-6">
      <AuthBackground />

      <div className="w-full max-w-sm relative z-10">
        <div className="mb-10">
          <BrandLogo />
        </div>

        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {sent ? (
            <div>
              <h2 className="text-2xl font-semibold text-white mb-3">Check your inbox.</h2>
              <p className="text-sm text-white/50 leading-relaxed mb-8">
                If an account exists for this email, you'll receive instructions to reset your password.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center justify-center w-full bg-white text-gray-950 text-sm font-semibold px-6 py-3.5 rounded-lg hover:bg-gray-100 transition-all"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-semibold text-white mb-2">Reset your password</h2>
              <p className="text-sm text-white/50 mb-8 leading-relaxed">
                Enter your email address and we'll send you a reset link.
              </p>
              <form onSubmit={handleSubmit} className="space-y-5">
                <AuthInput
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
                {error && (
                  <div className="p-3 rounded-lg bg-red-400/10 border border-red-400/20 text-sm text-red-200/90">
                    {error}
                  </div>
                )}
                <AuthButton type="submit" loading={loading}>
                  Send reset link
                </AuthButton>
              </form>
              <p className="text-center mt-6 text-sm text-white/50">
                <Link to="/login" className="text-cyan-400/80 hover:text-cyan-300 transition-colors">
                  ← Back to sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
