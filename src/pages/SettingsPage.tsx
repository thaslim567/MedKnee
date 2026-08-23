import React, { useState } from 'react';
import { User, Shield, Bell, Sliders, CheckCircle2, Save, QrCode } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface SettingsPageProps {
  navigate: (path: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = () => {
  const { currentUser, setCurrentUser } = useAppStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifs' | 'prefs'>('profile');
  const [mfaEnabled, setMfaEnabled] = useState(currentUser?.mfaEnabled ?? false);
  const [savedToast, setSavedToast] = useState(false);

  // Form Profile State
  const [name, setName] = useState(currentUser?.name ?? '');
  const [title, setTitle] = useState(currentUser?.title ?? '');
  const [institution, setInstitution] = useState(currentUser?.institution ?? '');

  if (!currentUser) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentUser({ ...currentUser, name, title, institution, mfaEnabled });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-med-primary tracking-tight">Account & System Settings</h1>
          <p className="text-xs text-slate-500">Manage clinician profile, authentication security, and application preferences</p>
        </div>
      </div>

      {savedToast && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-slate-200 flex gap-6 text-xs font-bold">
        {[
          { id: 'profile', label: 'Clinician Profile', icon: User },
          { id: 'security', label: 'Security & MFA', icon: Shield },
          { id: 'notifs', label: 'Notification Settings', icon: Bell },
          { id: 'prefs', label: 'Workstation Preferences', icon: Sliders },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`pb-3 flex items-center gap-2 transition-all border-b-2 ${
                activeTab === t.id 
                  ? 'border-med-primary text-med-primary font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name & Credentials</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Professional Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg" />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Institution / Hospital</label>
            <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg" />
          </div>

          <div className="pt-2">
            <button type="submit" className="px-5 py-2.5 bg-med-primary text-white font-bold rounded-lg flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save Profile Changes
            </button>
          </div>
        </form>
      )}

      {activeTab === 'security' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-med-primary">Two-Factor Authentication (MFA)</h3>
            <p className="text-slate-600">Protect patient data with TOTP authenticator app verification.</p>
            
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <QrCode className="w-8 h-8 text-med-primary" />
                <div>
                  <p className="font-bold text-slate-800">Google / Authy Authenticator</p>
                  <p className="text-[11px] text-slate-500">Status: {mfaEnabled ? 'Enabled' : 'Disabled'}</p>
                </div>
              </div>
              <button 
                onClick={() => setMfaEnabled(!mfaEnabled)}
                className={`px-4 py-2 rounded-lg font-bold ${mfaEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-med-primary text-white'}`}
              >
                {mfaEnabled ? 'MFA Configured' : 'Setup MFA'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
