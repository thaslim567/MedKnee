import React, { useState } from 'react';
import { UserPlus, ArrowLeft, Save, Stethoscope } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { insforgeDb } from '../services/insforgeService';
import { OAStatus, AffectedKnee, SexCategory } from '../types';

interface NewPatientPageProps {
  navigate: (path: string) => void;
}

export const NewPatientPage: React.FC<NewPatientPageProps> = ({ navigate }) => {
  const { addPatient, currentUser } = useAppStore();

  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('1970-01-01');
  const [sex, setSex] = useState<SexCategory>('Female');
  const [oaStatus, setOaStatus] = useState<OAStatus>('OA');
  const [affectedKnee, setAffectedKnee] = useState<AffectedKnee>('Right');
  const [referringPhysician, setReferringPhysician] = useState('Dr. Sarah Jenkins');
  const [bmi, setBmi] = useState<number>(26.5);
  const [contactNumber, setContactNumber] = useState('');
  const [notes, setNotes] = useState('');

  // Calculate age dynamically
  const age = new Date().getFullYear() - new Date(dob).getFullYear();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      fullName,
      dob,
      age,
      sex,
      oaStatus,
      affectedKnee,
      referringPhysician,
      bmi,
      contactNumber,
      notes,
      createdByUserId: currentUser?.id,
      createdByEmail: currentUser?.email,
    };

    // Save to Insforge DB
    await insforgeDb.createPatient(payload);

    const created = addPatient(payload);
    navigate(`/patients/${created.id}`);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto font-sans">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/patients')}
          className="text-xs font-semibold text-slate-500 hover:text-med-primary flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Patient Registry
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-med-primary p-6 text-white flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white backdrop-blur-md">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Register New Patient Case</h1>
            <p className="text-xs text-slate-200">Input patient demographics and clinical diagnostic status</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Demographics Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-med-primary uppercase tracking-wider border-b border-slate-100 pb-2">
              Demographic Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Patient Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Johnathan Smith"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth (Calculated Age: {age} yrs)</label>
                <input 
                  type="date" 
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Biological Sex</label>
                <select 
                  value={sex}
                  onChange={(e) => setSex(e.target.value as SexCategory)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone (Optional)</label>
                <input 
                  type="text" 
                  placeholder="+1 (555) 000-0000"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                />
              </div>
            </div>
          </div>

          {/* Clinical Status Section */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-bold text-med-primary uppercase tracking-wider border-b border-slate-100 pb-2">
              Clinical Assessment & Diagnostics
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">OA Diagnosis Status</label>
                <select 
                  value={oaStatus}
                  onChange={(e) => setOaStatus(e.target.value as OAStatus)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                >
                  <option value="OA">OA Positive (Osteoarthritis)</option>
                  <option value="Non-OA">Non-OA / Normal Control</option>
                  <option value="Unknown">Under Investigation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Affected Knee Joint</label>
                <select 
                  value={affectedKnee}
                  onChange={(e) => setAffectedKnee(e.target.value as AffectedKnee)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                >
                  <option value="Right">Right Knee</option>
                  <option value="Left">Left Knee</option>
                  <option value="Bilateral">Bilateral (Both)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Patient BMI (kg/m²)</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={bmi}
                  onChange={(e) => setBmi(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Referring Physician</label>
              <input 
                type="text" 
                required
                value={referringPhysician}
                onChange={(e) => setReferringPhysician(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Clinical Notes</label>
              <textarea 
                rows={3}
                placeholder="Presenting symptoms, joint stiffness, ROM restrictions, previous surgeries..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button 
              type="button" 
              onClick={() => navigate('/patients')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-med-primary text-white font-bold text-xs hover:bg-med-primary-light transition-all shadow-md flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save & Open Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
