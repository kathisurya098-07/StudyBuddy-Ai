import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useLocalStorage } from '../hooks/useLocalStorage';
import api from '../api/axios';

export const Settings = () => {
  const { logout } = useAuth();
  const [notifications, setNotifications] = useLocalStorage('sb_notifications', true);
  const [compactMode, setCompactMode] = useLocalStorage('sb_compact', false);
  const [isDangerOpen, setIsDangerOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const handleDeleteAccount = async () => {
    if (confirmText !== 'DELETE') return;
    setIsDeleting(true);
    try {
      await api.delete('/profile/delete-account');
      logout();
    } catch {
      setIsDeleting(false);
    }
  };

  const Toggle = ({ value, onChange }) => (
    <button
      onClick={() => onChange(!value)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${value ? 'bg-primary' : 'bg-border'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-300 ${value ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );

  const SettingRow = ({ label, desc, value, onChange }) => (
    <div className="flex items-center justify-between py-4 border-b border-border/40 last:border-none">
      <div className="text-left">
        <div className="text-sm font-bold text-text-primary">{label}</div>
        <div className="text-xs text-muted font-semibold mt-0.5">{desc}</div>
      </div>
      <Toggle value={value} onChange={onChange} />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-page-enter">
      {/* Preferences */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
        <h3 className="text-base font-bold text-text-primary mb-2 text-left">Preferences</h3>
        <p className="text-xs text-muted font-semibold mb-4 text-left">Stored locally in your browser.</p>
        <SettingRow label="Study Reminders" desc="Show motivational nudges on the Dashboard" value={notifications} onChange={setNotifications} />
        <SettingRow label="Compact Mode" desc="Reduce padding and spacing across all pages" value={compactMode} onChange={setCompactMode} />
      </div>

      {/* About */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-md text-left">
        <h3 className="text-base font-bold text-text-primary mb-4">About StudyBuddy AI</h3>
        <div className="space-y-2 text-xs font-semibold text-muted">
          {[['Version', '1.0.0'], ['AI Model', 'Google Gemini 1.5 Flash'], ['Backend', 'FastAPI + MongoDB'], ['Frontend', 'React 18 + Tailwind CSS v3']].map(([k, v]) => (
            <div key={k} className="flex justify-between py-2 border-b border-border/30 last:border-none">
              <span>{k}</span>
              <span className="text-text-primary font-bold">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-card border border-error/30 rounded-2xl p-6 shadow-md">
        <h3 className="text-base font-bold text-error mb-2 text-left">Danger Zone</h3>
        <p className="text-xs text-muted font-semibold mb-4 text-left">
          Permanently deletes your account, all uploaded PDFs, quizzes, flashcards, and study plans. This cannot be undone.
        </p>
        {!isDangerOpen ? (
          <button onClick={() => setIsDangerOpen(true)} className="bg-error/10 hover:bg-error/20 border border-error/30 text-error font-bold py-2.5 px-5 rounded-xl text-sm transition-all">
            Delete My Account
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-bold text-error">Type <span className="bg-error/10 px-1 rounded font-mono">DELETE</span> to confirm:</p>
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="w-full bg-surface border border-error/30 rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-error/40 font-bold"
            />
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                disabled={confirmText !== 'DELETE' || isDeleting}
                className="flex-1 bg-error hover:bg-error/90 text-white font-bold py-2.5 rounded-xl text-sm transition-all disabled:opacity-40"
              >
                {isDeleting ? 'Deleting...' : 'Permanently Delete'}
              </button>
              <button onClick={() => { setIsDangerOpen(false); setConfirmText(''); }} className="flex-1 bg-card border border-border text-muted hover:text-text-primary font-bold py-2.5 rounded-xl text-sm transition-all">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
