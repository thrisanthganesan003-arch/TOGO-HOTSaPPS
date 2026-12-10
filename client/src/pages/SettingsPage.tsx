import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Lock,
  User as UserIcon,
  LogOut,
  Wifi,
  Copy,
  Check,
  Shield,
  Sliders,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { NetworkInfo } from '../types';
import { copyToClipboard } from '../utils/format';

export function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  useEffect(() => {
    api.getNetworkInfo().then(setNetworkInfo).catch(() => setNetworkInfo(null));
  }, []);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('full_name', fullName.trim());
    formData.append('bio', bio.trim());

    setSavingProfile(true);
    try {
      const res = await api.updateProfile(formData);
      setUser(res.user);
      showToast('Profile settings saved!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Password updated successfully!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of TOGO.', 'info');
    navigate('/login');
  };

  const handleCopy = async (url: string) => {
    if (await copyToClipboard(url)) {
      setCopiedUrl(url);
      showToast('URL copied!', 'success');
      setTimeout(() => setCopiedUrl(null), 2000);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Control Center Header */}
        <div className="togo-card rounded-3xl p-5 flex items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
              <Sliders className="w-3.5 h-3.5" />
              Preferences &amp; Network
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight mt-0.5">
              TOGO Control Center
            </h1>
            <p className="text-xs text-purple-900/65 dark:text-purple-200/70 mt-0.5">
              Customize your theme, identity, security, and local Wi-Fi diagnostics
            </p>
          </div>
        </div>

        {/* Visual Theme Cards */}
        <section className="togo-card rounded-3xl p-5 space-y-4">
          <h2 className="font-display text-sm font-bold flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-purple-400" />
            ) : (
              <Sun className="w-4 h-4 text-rose-500" />
            )}
            Appearance Theme
          </h2>
          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`group text-left p-3.5 rounded-2xl border transition-all togo-btn ${
                theme === 'light'
                  ? 'border-rose-500 bg-rose-500/10 ring-2 ring-rose-500/25'
                  : 'border-purple-200/70 dark:border-purple-500/20 hover:border-purple-400/50'
              }`}
            >
              <div className="h-12 rounded-xl bg-gradient-to-br from-[#FAF7FF] to-[#F3E8FF] border border-purple-200 p-2 flex items-center gap-1.5 mb-2.5">
                <span className="w-4 h-4 rounded-full togo-gradient-primary" />
                <span className="h-2 w-12 rounded-full bg-purple-900/20" />
              </div>
              <div className="flex items-center gap-2 text-sm font-bold">
                <Sun className="w-4 h-4 text-rose-500" />
                Lavender Light
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`group text-left p-3.5 rounded-2xl border transition-all togo-btn ${
                theme === 'dark'
                  ? 'border-purple-400 bg-purple-500/15 ring-2 ring-purple-500/30'
                  : 'border-purple-200/70 dark:border-purple-500/20 hover:border-purple-400/50'
              }`}
            >
              <div className="h-12 rounded-xl bg-gradient-to-br from-[#120720] to-[#3A071E] border border-purple-500/30 p-2 flex items-center gap-1.5 mb-2.5">
                <span className="w-4 h-4 rounded-full togo-gradient-primary" />
                <span className="h-2 w-12 rounded-full bg-purple-200/30" />
              </div>
              <div className="flex items-center gap-2 text-sm font-bold">
                <Moon className="w-4 h-4 text-purple-400" />
                Obsidian Purple
              </div>
            </button>
          </div>
        </section>

        {/* Edit Profile */}
        <section className="togo-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-display text-sm font-bold flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-rose-500" />
              Account &amp; Profile Details
            </h2>
            <Link
              to="/profile"
              className="text-xs font-bold text-rose-600 dark:text-purple-300 hover:underline"
            >
              Change avatar on profile →
            </Link>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-3.5">
            <div className="grid sm:grid-cols-2 gap-3 text-xs text-purple-900/75 dark:text-purple-200/75 bg-purple-500/8 dark:bg-[#120720]/70 p-3.5 rounded-2xl border border-purple-200/50 dark:border-purple-500/20">
              <div>
                <span className="font-bold">Username:</span> @{user?.username}
              </div>
              <div>
                <span className="font-bold">Email:</span> {user?.email}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                maxLength={60}
                className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                maxLength={300}
                className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-2xl text-sm font-bold togo-gradient-primary text-white shadow-md shadow-rose-600/20 disabled:opacity-60 togo-btn"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="togo-card rounded-3xl p-5 space-y-4">
          <h2 className="font-display text-sm font-bold flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-600 dark:text-purple-300" />
            Security &amp; Password
          </h2>

          <form onSubmit={handlePasswordChange} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2.5 rounded-2xl text-sm font-bold bg-[#1A0B2E] dark:bg-white text-white dark:text-[#1A0B2E] hover:opacity-90 disabled:opacity-60 togo-btn"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>

        {/* Local Network Access Info */}
        <section className="togo-card rounded-3xl p-5 space-y-3">
          <h2 className="font-display text-sm font-bold flex items-center gap-2">
            <Wifi className="w-4 h-4 text-emerald-500" />
            Local Wi-Fi / Hotspot Addresses
          </h2>
          {networkInfo && networkInfo.addresses.length > 0 ? (
            <div className="space-y-2">
              {networkInfo.addresses.map((addr) => (
                <div
                  key={`${addr.interfaceName}-${addr.address}`}
                  className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-purple-500/8 dark:bg-[#120720]/70 border border-purple-200/50 dark:border-purple-500/20"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-bold text-rose-600 dark:text-rose-300 truncate">
                      {addr.url}
                    </p>
                    <p className="text-[11px] text-purple-900/55 dark:text-purple-300/60 truncate">
                      {addr.interfaceName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(addr.url)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/90 dark:bg-purple-950/80 border border-purple-200/70 dark:border-purple-500/30 shrink-0 togo-btn"
                  >
                    {copiedUrl === addr.url ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-purple-900/65 dark:text-purple-200/65">
              Share your host computer&apos;s IPv4 address on port {networkInfo?.port ?? 3000}.
            </p>
          )}
          <div className="flex items-start gap-2 text-xs text-purple-900/60 dark:text-purple-200/65 pt-1">
            <Shield className="w-4 h-4 shrink-0 mt-0.5 text-purple-500" />
            <span>
              If phones cannot connect, ensure Windows Firewall allows port {networkInfo?.port ?? 3000} and
              that your Wi-Fi router or hotspot does not have AP/Client Isolation enabled.
            </span>
          </div>
        </section>

        {/* Logout */}
        <section className="togo-card rounded-3xl p-5 border-rose-400/35 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-bold text-rose-600 dark:text-rose-400">
              Sign Out
            </h2>
            <p className="text-xs text-purple-900/60 dark:text-purple-200/65">
              End your active TOGO session on this browser
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-md shadow-rose-600/20 togo-btn"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </section>
      </div>
    </AppLayout>
  );
}
