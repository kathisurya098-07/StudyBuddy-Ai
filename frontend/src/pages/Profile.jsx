import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export const Profile = () => {
  const { user, updateUserProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [stats, setStats] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Password change state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [isSavingPwd, setIsSavingPwd] = useState(false);

  useEffect(() => {
    api.get('/profile/stats').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.length < 2) { setError('Name must be at least 2 characters.'); return; }
    setIsSaving(true); setError(''); setSuccess('');
    try {
      const res = await api.patch('/profile/update', { name });
      updateUserProfile(res.data);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.detail || 'Update failed.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPwd || !newPwd) { setPwdError('Both fields are required.'); return; }
    if (newPwd.length < 8) { setPwdError('New password must be at least 8 characters.'); return; }
    setIsSavingPwd(true); setPwdError(''); setPwdSuccess('');
    try {
      await api.patch('/profile/change-password', { current_password: currentPwd, new_password: newPwd });
      setPwdSuccess('Password changed successfully!');
      setCurrentPwd(''); setNewPwd('');
    } catch (err) {
      setPwdError(err.response?.data?.detail || 'Password change failed.');
    } finally {
      setIsSavingPwd(false);
    }
  };

  const initials = user?.name ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : 'SB';

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-page-enter">
      {/* Avatar + Stats */}
      <div className="bg-card border border-border rounded-2xl p-8 shadow-md flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-3xl font-black shadow-lg border border-white/10 flex-shrink-0">
          {initials}
        </div>
        <div className="text-center sm:text-left flex-1">
          <h2 className="text-xl font-bold text-text-primary">{user?.name}</h2>
          <p className="text-sm text-muted font-semibold mt-1">{user?.email}</p>
          {stats && (
            <div className="flex flex-wrap gap-4 mt-4">
              {[['📄', stats.documents, 'PDFs'], ['🧠', stats.quizzes, 'Quizzes'], ['🃏', stats.flashcards, 'Flashcards'], ['📅', stats.studyPlans, 'Plans']].map(([icon, val, label]) => (
                <div key={label} className="bg-surface border border-border rounded-xl px-4 py-2 text-center">
                  <div className="text-lg font-black text-text-primary">{icon} {val}</div>
                  <div className="text-[10px] text-muted font-bold uppercase tracking-wider">{label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
        <h3 className="text-base font-bold text-text-primary mb-5 text-left">Edit Profile</h3>
        {success && <div className="mb-4 p-3 bg-success/10 border border-success/20 text-success rounded-xl text-xs font-semibold">✓ {success}</div>}
        {error && <div className="mb-4 p-3 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold">⚠️ {error}</div>}
        <form onSubmit={handleProfileSave} className="space-y-4 text-left">
          <div>
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2 block">Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 font-semibold" />
          </div>
          <div>
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2 block">Email Address</label>
            <input value={user?.email} disabled className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-muted opacity-60 cursor-not-allowed font-semibold" />
          </div>
          <button type="submit" disabled={isSaving} className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md shadow-primary/20 disabled:opacity-40">
            {isSaving ? <LoadingSpinner size="sm" color="text-white" /> : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
        <h3 className="text-base font-bold text-text-primary mb-5 text-left">Change Password</h3>
        {pwdSuccess && <div className="mb-4 p-3 bg-success/10 border border-success/20 text-success rounded-xl text-xs font-semibold">✓ {pwdSuccess}</div>}
        {pwdError && <div className="mb-4 p-3 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold">⚠️ {pwdError}</div>}
        <form onSubmit={handlePasswordChange} className="space-y-4 text-left">
          <div>
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2 block">Current Password</label>
            <input type="password" value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} placeholder="••••••••" className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 font-semibold" />
          </div>
          <div>
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2 block">New Password</label>
            <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Min 8 characters" className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 font-semibold" />
          </div>
          <button type="submit" disabled={isSavingPwd} className="bg-secondary hover:bg-secondary/90 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md shadow-secondary/20 disabled:opacity-40">
            {isSavingPwd ? <LoadingSpinner size="sm" color="text-white" /> : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
