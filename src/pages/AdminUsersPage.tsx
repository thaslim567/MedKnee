import React, { useState } from 'react';
import { UserCog, UserPlus, Shield, Check, X, Search } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { UserRole } from '../types';

interface AdminUsersPageProps {
  navigate: (path: string) => void;
}

export const AdminUsersPage: React.FC<AdminUsersPageProps> = () => {
  const { users, updateUserRole, addUser } = useAppStore();
  const [search, setSearch] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('Clinician');
  const [inviteInstitution, setInviteInstitution] = useState('Central Orthopedics');

  const filtered = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    addUser({
      name: inviteName,
      email: inviteEmail,
      role: inviteRole,
      institution: inviteInstitution,
      title: 'Medical Specialist',
      mfaEnabled: false,
      status: 'Active',
    });
    setShowInviteModal(false);
    setInviteEmail('');
    setInviteName('');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-med-primary tracking-tight">User Management</h1>
            <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 text-xs font-mono font-bold">Admin Suite</span>
          </div>
          <p className="text-xs text-slate-500">Manage user accounts, institutional assignments, and role permissions</p>
        </div>

        <button 
          onClick={() => setShowInviteModal(true)}
          className="px-5 py-2.5 rounded-xl bg-med-primary text-white font-bold text-xs hover:bg-med-primary-light transition-all shadow-md flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite New User</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase">
            <tr>
              <th className="p-3.5">User Name / Email</th>
              <th className="p-3.5">Institution & Title</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">MFA Status</th>
              <th className="p-3.5">Last Login</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="p-3.5">
                  <p className="font-bold text-med-primary">{u.name}</p>
                  <p className="text-[11px] text-slate-400 font-mono">{u.email}</p>
                </td>
                <td className="p-3.5 text-slate-700">
                  <p className="font-semibold">{u.institution}</p>
                  <p className="text-[11px] text-slate-500">{u.title}</p>
                </td>
                <td className="p-3.5">
                  <select 
                    value={u.role}
                    onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                    className={`px-2.5 py-1 rounded text-xs font-bold font-mono border ${
                      u.role === 'Admin' ? 'bg-purple-100 text-purple-800 border-purple-300' :
                      u.role === 'Clinician' ? 'bg-blue-100 text-blue-800 border-blue-300' : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Clinician">Clinician</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    u.mfaEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {u.mfaEnabled ? 'MFA Enabled' : 'MFA Disabled'}
                  </span>
                </td>
                <td className="p-3.5 font-mono text-slate-500">{u.lastLogin || 'Never'}</td>
                <td className="p-3.5 text-right">
                  <button className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200">
                    Edit Access
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-med-primary">Invite New User</h3>
              <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleInvite} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input type="text" required value={inviteName} onChange={(e) => setInviteName(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Role Permission</label>
                <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as UserRole)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded">
                  <option value="Clinician">Clinician (Full Patient & Analysis Access)</option>
                  <option value="Admin">Admin (Full System & User Access)</option>
                  <option value="Viewer">Viewer (Read-Only Access)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setShowInviteModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-med-primary text-white font-bold rounded">Send Invitation</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
