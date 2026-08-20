import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import AuthBackground from '@/components/AuthBackground';
import BrandLogo from '@/components/BrandLogo';
import AuthInput from '@/components/AuthInput';
import AuthButton from '@/components/AuthButton';

export default function LoginPage() {
  const { signIn, supabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      navigate('/app/dashboard');
    }
  };

  return (
    <div className="relative min-h-screen flex bg-[#03070d]">
      <AuthBackground />

      {/* Left: editorial statement */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-14 relative z-10">
        <BrandLogo />
        <div className="max-w-md">
          <h1 className="font-playfair italic text-white text-5xl xl:text-6xl leading-[1.05] mb-6" style={{ letterSpacing: '-0.03em' }}>
            Intelligence begins
            <br />
            with listening.
          </h1>
          <p className="text-white/50 text-lg leading-relaxed">
            Access the infrastructure intelligence platform.
          </p>
        </div>
        <Link to="/" className="text-white/30 text-sm hover:text-white/60 transition-colors">
          ← Back to landing page
        </Link>
      </div>

      {/* Right: auth form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative z-10">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden mb-10">
            <BrandLogo />
          </div>

          <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
            <h2 className="text-2xl font-semibold text-white mb-2">Welcome back</h2>
            <p className="text-sm text-white/50 mb-8 leading-relaxed">
              Sign in to continue to your infrastructure intelligence workspace.
            </p>

            {!supabaseConfigured && (
              <div className="mb-6 p-3 rounded-lg bg-amber-400/10 border border-amber-400/20 text-xs text-amber-200/80 leading-relaxed">
                Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.
              </div>
            )}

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
              <AuthInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="text-white/40 hover:text-white/70 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-white/5 accent-cyan-400"
                  />
                  <span className="text-sm text-white/60">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-sm text-cyan-400/80 hover:text-cyan-300 transition-colors">
                  Forgot password?
                </Link>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-400/10 border border-red-400/20 text-sm text-red-200/90">
                  {error}
                </div>
              )}

              <AuthButton type="submit" loading={loading}>
                Sign In
              </AuthButton>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-white/30 uppercase tracking-wider">OR</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <button
              disabled
              className="w-full inline-flex items-center justify-center gap-2 bg-white/[0.04] border border-white/10 text-white/40 text-sm font-medium px-6 py-3.5 rounded-lg cursor-not-allowed"
              title="Social authentication is not configured"
            >
              Continue with Google
            </button>
          </div>

          <p className="text-center mt-6 text-sm text-white/50">
            Don't have an account?{' '}
            <Link to="/signup" className="text-cyan-400/80 hover:text-cyan-300 transition-colors font-medium">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
