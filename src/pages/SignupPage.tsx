import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Check } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import AuthBackground from '@/components/AuthBackground';
import BrandLogo from '@/components/BrandLogo';
import AuthInput from '@/components/AuthInput';
import AuthButton from '@/components/AuthButton';

const PW_RULES = [
  { test: (p: string) => p.length >= 8, label: 'At least 8 characters' },
];

export default function SignupPage() {
  const { signUp, supabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordsMatch = confirm === '' || password === confirm;
  const pwValid = password.length >= 8;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!pwValid) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { error } = await signUp(email, password, firstName, lastName);
    setLoading(false);

    if (error) {
      setError(error);
    } else {
      navigate('/verify-email');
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
            Every signal
            <br />
            matters.
          </h1>
          <p className="text-white/50 text-lg leading-relaxed">
            Join the infrastructure intelligence platform.
          </p>
        </div>
        <Link to="/" className="text-white/30 text-sm hover:text-white/60 transition-colors">
          ← Back to landing page
        </Link>
      </div>

      {/* Right: auth form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative z-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-10">
            <BrandLogo />
          </div>

          <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
            <h2 className="text-2xl font-semibold text-white mb-2">Create your account</h2>
            <p className="text-sm text-white/50 mb-8 leading-relaxed">
              Join the infrastructure intelligence platform.
            </p>

            {!supabaseConfigured && (
              <div className="mb-6 p-3 rounded-lg bg-amber-400/10 border border-amber-400/20 text-xs text-amber-200/80 leading-relaxed">
                Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <AuthInput
                  label="First name"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Jane"
                />
                <AuthInput
                  label="Last name"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                />
              </div>
              <AuthInput
                label="Email"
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
                autoComplete="new-password"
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
              <ul className="space-y-1.5">
                {PW_RULES.map((rule) => (
                  <li key={rule.label} className="flex items-center gap-2 text-xs">
                    <Check
                      size={14}
                      className={rule.test(password) ? 'text-cyan-400' : 'text-white/20'}
                    />
                    <span className={rule.test(password) ? 'text-white/60' : 'text-white/30'}>
                      {rule.label}
                    </span>
                  </li>
                ))}
              </ul>
              <AuthInput
                label="Confirm password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                error={!passwordsMatch ? 'Passwords do not match' : null}
              />

              {error && (
                <div className="p-3 rounded-lg bg-red-400/10 border border-red-400/20 text-sm text-red-200/90">
                  {error}
                </div>
              )}

              <AuthButton type="submit" loading={loading}>
                Create Account
              </AuthButton>
            </form>
          </div>

          <p className="text-center mt-6 text-sm text-white/50">
            Already have an account?{' '}
            <Link to="/login" className="text-cyan-400/80 hover:text-cyan-300 transition-colors font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
