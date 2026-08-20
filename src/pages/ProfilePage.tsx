import { useState, useEffect } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { supabase } from '@/lib/supabase';
import { INFRASTRUCTURE_CATEGORIES, USER_ROLES, type UserRole } from '@/types';
import AuthInput from '@/components/AuthInput';
import AuthButton from '@/components/AuthButton';

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [interests, setInterests] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFirstName(profile.first_name || '');
      setLastName(profile.last_name || '');
      setRole((profile.role || '') as UserRole | '');
      setInterests(profile.interests || []);
    }
  }, [profile]);

  const toggleInterest = (cat: string) => {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
    setSaved(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !supabase) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    const { error } = await supabase
      .from('profiles')
      .update({ first_name: firstName, last_name: lastName, role, interests })
      .eq('id', user.id);
    setSaving(false);
    if (error) {
      setError('Could not save your profile. Please try again.');
    } else {
      setSaved(true);
      await refreshProfile();
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="p-5 sm:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs tracking-[0.25em] text-cyan-400/60 uppercase font-medium mb-3">Account</p>
        <h1 className="text-3xl sm:text-4xl font-light text-white leading-tight" style={{ letterSpacing: '-0.03em' }}>
          <span className="font-playfair italic text-cyan-400">Profile</span>
        </h1>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Personal info */}
        <section>
          <h2 className="text-sm font-semibold text-white/80 tracking-wide mb-5">Personal Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <AuthInput label="First name" value={firstName} onChange={(e) => { setFirstName(e.target.value); setSaved(false); }} />
            <AuthInput label="Last name" value={lastName} onChange={(e) => { setLastName(e.target.value); setSaved(false); }} />
          </div>
          <div className="mt-4">
            <label className="block text-xs font-medium text-white/50 tracking-wide mb-2">Email</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full bg-white/[0.02] border border-white/8 rounded-lg px-4 py-3 text-sm text-white/40 cursor-not-allowed"
            />
            <p className="mt-1.5 text-xs text-white/25">Email cannot be changed here.</p>
          </div>
        </section>

        {/* Role */}
        <section>
          <h2 className="text-sm font-semibold text-white/80 tracking-wide mb-5">Role</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {USER_ROLES.map((r) => {
              const selected = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => { setRole(r); setSaved(false); }}
                  className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-200 ${
                    selected
                      ? 'bg-cyan-400/10 border-cyan-400/40 text-white'
                      : 'bg-white/[0.03] border-white/10 text-white/50 hover:border-white/20'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </section>

        {/* Interests */}
        <section>
          <h2 className="text-sm font-semibold text-white/80 tracking-wide mb-5">Interests</h2>
          <div className="flex flex-wrap gap-2">
            {INFRASTRUCTURE_CATEGORIES.map((cat) => {
              const selected = interests.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleInterest(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                    selected
                      ? 'bg-cyan-400/10 border-cyan-400/40 text-white'
                      : 'bg-white/[0.03] border-white/10 text-white/40 hover:text-white/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="p-3 rounded-lg bg-red-400/10 border border-red-400/20 text-sm text-red-200/90">
            {error}
          </div>
        )}

        {/* Save bar */}
        <div className="flex items-center gap-4 pt-4 border-t border-white/5">
          <AuthButton type="submit" loading={saving} className="w-auto px-8">
            {saving ? 'Saving…' : 'Save changes'}
          </AuthButton>
          {saved && (
            <span className="text-sm text-cyan-400/80 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
