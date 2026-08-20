import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import AuthInput from '@/components/AuthInput';
import AuthButton from '@/components/AuthButton';
import { fetchNotificationPreferences, saveNotificationPreferences } from '@/services/notifications';
import type { NotificationPreferences } from '@/types';

// ---------------------------------------------------------------
// Toggle component — controlled, not self-managed
// ---------------------------------------------------------------
type ToggleProps = {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (val: boolean) => void;
  saving?: boolean;
};

function SettingToggle({ label, desc, checked, onChange, saving }: ToggleProps) {
  return (
    <div className="flex items-center justify-between py-4">
      <div className="flex-1">
        <p className="text-sm font-medium text-white/80">{label}</p>
        <p className="text-xs text-white/40 mt-0.5">{desc}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        disabled={saving}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 disabled:opacity-50 ${
          checked ? 'bg-cyan-400/40' : 'bg-white/10'
        }`}
        aria-label={`Toggle ${label}`}
        aria-pressed={checked}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200 ${
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------
// SettingsPage
// ---------------------------------------------------------------
export default function SettingsPage() {
  const { user, signOut, updatePassword } = useAuth();
  const navigate = useNavigate();

  // Password section
  const [newPassword, setNewPassword] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);

  // Notification preferences
  const [prefs, setPrefs] = useState<Pick<
    NotificationPreferences,
    'email_notifications' | 'infrastructure_alerts' | 'ai_insight_notifications'
  >>({
    email_notifications: true,
    infrastructure_alerts: true,
    ai_insight_notifications: false,
  });
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [prefsSaving, setPrefsSaving] = useState(false);
  const [prefsSaved, setPrefsSaved] = useState(false);
  const [prefsError, setPrefsError] = useState<string | null>(null);

  // Load preferences on mount
  const loadPrefs = useCallback(async () => {
    if (!user) return;
    setPrefsLoading(true);
    const { data, error } = await fetchNotificationPreferences(user.id);
    setPrefsLoading(false);
    if (error) {
      setPrefsError(error);
    } else if (data) {
      setPrefs({
        email_notifications: data.email_notifications,
        infrastructure_alerts: data.infrastructure_alerts,
        ai_insight_notifications: data.ai_insight_notifications,
      });
    }
  }, [user]);

  useEffect(() => {
    loadPrefs();
  }, [loadPrefs]);

  const handleToggle = async (
    key: keyof typeof prefs,
    value: boolean,
  ) => {
    if (!user) return;
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    setPrefsSaving(true);
    setPrefsSaved(false);
    setPrefsError(null);
    const { error } = await saveNotificationPreferences(user.id, updated);
    setPrefsSaving(false);
    if (error) {
      setPrefsError(error);
      // Revert optimistic update
      setPrefs(prefs);
    } else {
      setPrefsSaved(true);
      setTimeout(() => setPrefsSaved(false), 2000);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(false);
    if (newPassword.length < 8) {
      setPwError('Password must be at least 8 characters.');
      return;
    }
    setPwLoading(true);
    const { error } = await updatePassword(newPassword);
    setPwLoading(false);
    if (error) {
      setPwError(error);
    } else {
      setPwSuccess(true);
      setNewPassword('');
      setTimeout(() => setPwSuccess(false), 3000);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="p-5 sm:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs tracking-[0.25em] text-cyan-400/60 uppercase font-medium mb-3">Account</p>
        <h1 className="text-3xl sm:text-4xl font-light text-white leading-tight" style={{ letterSpacing: '-0.03em' }}>
          <span className="font-playfair italic text-cyan-400">Settings</span>
        </h1>
      </div>

      {/* Account */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold text-white/80 tracking-wide mb-4">Account</h2>
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/8">
          <p className="text-sm text-white/50">{user?.email}</p>
        </div>
      </section>

      {/* Security */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold text-white/80 tracking-wide mb-4">Security</h2>
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/8">
          <form onSubmit={handleChangePassword} className="space-y-4">
            <AuthInput
              label="New password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              error={pwError}
            />
            {pwSuccess && (
              <p className="text-sm text-cyan-400/80 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Password updated
              </p>
            )}
            <AuthButton type="submit" loading={pwLoading} className="w-auto px-6 py-2.5 text-xs">
              Change password
            </AuthButton>
          </form>
          <div className="mt-6 pt-6 border-t border-white/5">
            <button
              onClick={handleSignOut}
              className="text-sm text-red-300/70 hover:text-red-300 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white/80 tracking-wide">Notifications</h2>
          {prefsSaved && (
            <span className="text-xs text-cyan-400/70 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Saved
            </span>
          )}
          {prefsError && (
            <span className="text-xs text-red-300/70">{prefsError}</span>
          )}
        </div>
        <div className="px-5 rounded-xl bg-white/[0.03] border border-white/8 divide-y divide-white/5">
          {prefsLoading ? (
            <div className="py-6 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <SettingToggle
                label="Email notifications"
                desc="Receive updates about your account and platform changes"
                checked={prefs.email_notifications}
                onChange={(val) => handleToggle('email_notifications', val)}
                saving={prefsSaving}
              />
              <SettingToggle
                label="Infrastructure alerts"
                desc="Get notified when new demand hotspots are identified"
                checked={prefs.infrastructure_alerts}
                onChange={(val) => handleToggle('infrastructure_alerts', val)}
                saving={prefsSaving}
              />
              <SettingToggle
                label="AI insight notifications"
                desc="Be notified when new insights are generated"
                checked={prefs.ai_insight_notifications}
                onChange={(val) => handleToggle('ai_insight_notifications', val)}
                saving={prefsSaving}
              />
            </>
          )}
        </div>
      </section>

      {/* Appearance */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold text-white/80 tracking-wide mb-4">Appearance</h2>
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white/80">Theme</p>
              <p className="text-xs text-white/40 mt-0.5">The platform uses a dark theme by design.</p>
            </div>
            <span className="text-xs text-white/30 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8">Dark</span>
          </div>
        </div>
      </section>
    </div>
  );
}
