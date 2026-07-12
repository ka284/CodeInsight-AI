import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function Settings() {
  const { dark, toggle } = useTheme();
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', new_password2: '' });
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setPwForm(p => ({ ...p, [k]: e.target.value }));

  const changePw = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.new_password2) { toast.error('Passwords do not match.'); return; }
    setSaving(true);
    try {
      await authService.changePassword(pwForm);
      toast.success('Password changed!');
      setPwForm({ old_password: '', new_password: '', new_password2: '' });
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>

      {/* Appearance */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Theme</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Switch between light and dark mode</p>
          </div>
          <button onClick={toggle}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-white/10 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20 transition-all">
            {dark ? <><SunIcon className="w-4 h-4 text-yellow-400" /> Light Mode</> : <><MoonIcon className="w-4 h-4" /> Dark Mode</>}
          </button>
        </div>
      </div>

      {/* Account info */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Account</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-100 dark:border-dark-border">
            <span className="text-gray-500 dark:text-gray-400">Email</span>
            <span className="text-gray-900 dark:text-white font-medium">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100 dark:border-dark-border">
            <span className="text-gray-500 dark:text-gray-400">Username</span>
            <span className="text-gray-900 dark:text-white font-medium">{user?.username}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500 dark:text-gray-400">Member since</span>
            <span className="text-gray-900 dark:text-white font-medium">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-5">Change Password</h2>
        <form onSubmit={changePw} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Current Password</label>
            <input type="password" required value={pwForm.old_password} onChange={set('old_password')} className="form-input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">New Password</label>
            <input type="password" required value={pwForm.new_password} onChange={set('new_password')} className="form-input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm New Password</label>
            <input type="password" required value={pwForm.new_password2} onChange={set('new_password2')} className="form-input" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-3">
            {saving ? 'Changing…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
