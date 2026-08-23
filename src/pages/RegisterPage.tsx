import React, { useState } from 'react';
import { Stethoscope, User, Mail, Lock, Building, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { insforgeAuth } from '../services/insforgeService';

interface RegisterPageProps {
  navigate: (path: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ navigate }) => {
  const { addUser, setCurrentUser } = useAppStore();
  const [fullName, setFullName] = useState('');
  const [title, setTitle] = useState('Surgeon');
  const [institution, setInstitution] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acknowledged) return;

    const redirectTo = `${window.location.origin}/verify-email`;

    // Register via official InsForge Auth SDK with verification link redirect
    await insforgeAuth.signUp(email, password, fullName, redirectTo);

    const newUser = {
      name: fullName,
      email,
      role: 'Clinician' as const,
      institution: institution || 'General Medical Center',
      title: title || 'Orthopedic Surgeon',
      mfaEnabled: false,
      status: 'Active' as const,
    };

    addUser(newUser);
    // Navigate to verify-email screen with instructions to check inbox
    navigate(`/verify-email?email=${encodeURIComponent(email)}`);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-8">
        <div className="bg-med-primary p-6 text-center text-white space-y-2">
          <div 
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 text-white backdrop-blur-md cursor-pointer hover:scale-105 transition-transform"
          >
            <Stethoscope className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Clinician Account Registration</h1>
          <p className="text-xs text-slate-300">Join the MedKnee AI Decision-Support Network</p>
        </div>

        <form onSubmit={handleRegister} className="p-8 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name & Credentials</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                required
                placeholder="Dr. Jane Doe, MD"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Professional Title</label>
              <select 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
              >
                <option value="Orthopedic Surgeon">Orthopedic Surgeon</option>
                <option value="Radiologist">Radiologist</option>
                <option value="Sports Medicine Physician">Sports Medicine Physician</option>
                <option value="Clinical Researcher">Clinical Researcher</option>
                <option value="Other">Other Medical Specialist</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hospital / Institution</label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  required
                  placeholder="St. Mary Hospital"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Institutional Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="email" 
                required
                placeholder="j.doe@hospital.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="password" 
                required
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
              />
            </div>
          </div>

          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
            <div className="flex items-start gap-2">
              <input 
                type="checkbox" 
                id="ack"
                required
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 rounded border-amber-300 text-med-primary focus:ring-med-primary"
              />
              <label htmlFor="ack" className="leading-tight font-medium cursor-pointer">
                I acknowledge that MedKnee is a clinical decision-support tool designed for licensed medical professionals and does not replace diagnostic assessment.
              </label>
            </div>
          </div>

          <button 
            type="submit"
            disabled={!acknowledged}
            className="w-full py-3 bg-med-primary hover:bg-med-primary-light disabled:opacity-50 text-white font-bold rounded-lg text-sm transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span>Create Clinician Account</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-center text-xs text-slate-500 pt-2">
            Already have an account?{' '}
            <button 
              type="button" 
              onClick={() => navigate('/login')} 
              className="text-med-primary font-semibold hover:underline"
            >
              Sign In
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};
