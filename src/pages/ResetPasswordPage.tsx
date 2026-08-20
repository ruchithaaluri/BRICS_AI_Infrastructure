import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Check } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import AuthBackground from '@/components/AuthBackground';
import BrandLogo from '@/components/BrandLogo';
import AuthInput from '@/components/AuthInput';
import AuthButton from '@/components/AuthButton';

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      setSuccess(true);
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
          {success ? (
            <div>
              <div className="w-12 h-12 rounded-full bg-cyan-400/15 flex items-center justify-center mb-6">
                <Check className="text-cyan-400" size={24} />
              </div>
              <h2 className="text-2xl font-semibold text-white mb-3">Password updated</h2>
              <p className="text-sm text-white/50 leading-relaxed mb-8">
                Your password has been updated successfully. You can now sign in with your new password.
              </p>
              <button
                onClick={() => navigate('/login')}
                className="inline-flex items-center justify-center w-full bg-white text-gray-950 text-sm font-semibold px-6 py-3.5 rounded-lg hover:bg-gray-100 transition-all"
              >
                Continue to sign in
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-semibold text-white mb-2">Set a new password</h2>
              <p className="text-sm text-white/50 mb-8 leading-relaxed">
                Choose a strong password for your account.
              </p>
              <form onSubmit={handleSubmit} className="space-y-5">
                <AuthInput
                  label="New password"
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
                  Update password
                </AuthButton>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
