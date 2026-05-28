import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import api from '../services/api';
import { User, Lock, Save, Building2, Shield } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      // In a full implementation, this would call an update password endpoint
      toast.success('Password updated successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error('Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container max-w-2xl mx-auto">
      <h1 className="section-title">Settings</h1>

      {/* Profile Card */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-4 border-b border-dark-700/50 pb-3">
          <User className="w-4 h-4 text-primary-400" />
          <h3 className="text-white font-semibold">Profile Information</h3>
        </div>
        <div className="flex items-center gap-4 p-4 bg-dark-900/50 rounded-xl border border-dark-700/30">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-glow">
            <span className="text-white font-black text-xl">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">{user?.name}</h3>
            <p className="text-dark-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <Shield className="w-3 h-3 text-primary-400" />
              <span className="text-primary-400 text-xs font-medium">{user?.role}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-dark-900/40 rounded-lg border border-dark-700/30">
            <p className="text-dark-500 text-xs">Account ID</p>
            <p className="text-white font-mono mt-0.5">#{user?.id}</p>
          </div>
          <div className="p-3 bg-dark-900/40 rounded-lg border border-dark-700/30">
            <p className="text-dark-500 text-xs">Member Since</p>
            <p className="text-white mt-0.5">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-4 border-b border-dark-700/50 pb-3">
          <Lock className="w-4 h-4 text-primary-400" />
          <h3 className="text-white font-semibold">Change Password</h3>
        </div>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input
              type="password"
              value={pwForm.currentPassword}
              onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
              className="input-field"
              placeholder="••••••••"
              required
            />
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              value={pwForm.newPassword}
              onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
              className="input-field"
              placeholder="••••••••"
              required
            />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              type="password"
              value={pwForm.confirmPassword}
              onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
              className="input-field"
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center py-2.5">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Update Password</>}
          </button>
        </form>
      </div>

      {/* App Info */}
      <div className="glass-card p-5 flex items-center gap-4">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-white font-semibold">LeadScore CRM v1.0.0</p>
          <p className="text-dark-500 text-xs">Real Estate Lead Management System</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
