'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ToastProvider';
import { api, Profile } from '@/lib/api';

export default function SettingsPage() {
  const { token, updateUserName } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [buffer, setBuffer] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    api.getProfile(token).then((p) => {
      setProfile(p);
      setName(p.name);
      setBuffer(String(p.monthlySafetyBuffer || 0));
    });
  }, [token]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!name.trim()) {
      showToast('Name cannot be empty.', 'error');
      return;
    }
    setSaving(true);
    try {
      const updated = await api.updateProfile(token, {
        name: name.trim(),
        monthlySafetyBuffer: Number(buffer) || 0,
      });
      setProfile(updated);
      updateUserName(updated.name);
      showToast('Settings saved.', 'success');
    } catch {
      showToast('Could not save settings. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="text-muted text-sm mt-1">Manage your profile and your safe-to-spend buffer.</p>
      </div>

      <form onSubmit={onSubmit} className="bg-panel border border-mist rounded-2xl p-6 shadow-card space-y-4">
        <div>
          <label className="block text-xs text-muted mb-1">Email</label>
          <input
            disabled
            value={profile?.email || ''}
            className="w-full rounded-lg bg-panel2/60 border border-mist px-3 py-2 text-sm text-muted"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1" htmlFor="settings-name">Name</label>
          <input
            id="settings-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1" htmlFor="settings-buffer">
            Monthly safe-to-spend buffer (₹)
          </label>
          <input
            id="settings-buffer"
            type="number"
            min="0"
            step="0.01"
            value={buffer}
            onChange={(e) => setBuffer(e.target.value)}
            className="w-full rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none font-mono"
          />
          <p className="text-xs text-muted mt-1">
            We&apos;ll set this much aside on the Overview page so you always know what&apos;s actually safe to spend.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-gold text-night font-semibold px-5 py-2 text-sm hover:brightness-110 transition disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
