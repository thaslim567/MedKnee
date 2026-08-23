import React, { useState } from 'react';
import { 
  User, Activity, FileText, PlusCircle, ArrowLeft, Archive, 
  Calendar, Stethoscope, ChevronRight, Download, Edit3, CheckCircle2 
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

import { StatusTracker } from '../components/common/StatusTracker';

interface PatientProfilePageProps {
  patientId: string;
  navigate: (path: string) => void;
}

export const PatientProfilePage: React.FC<PatientProfilePageProps> = ({ patientId, navigate }) => {
  const { patients, analyses, reports, archivePatient, addClinicianNote } = useAppStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'reports' | 'notes'>('overview');
  const [newNote, setNewNote] = useState('');

  const patient = patients.find(p => p.id === patientId) || patients[0];
  const patientAnalyses = analyses.filter(a => a.patientId === patient.id);
  const latestAnalysis = patientAnalyses[0];
  const patientReports = reports.filter(r => r.patientId === patient.id);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !latestAnalysis) return;
    addClinicianNote(latestAnalysis.id, newNote);
    setNewNote('');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header & Breadcrumb */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/patients')}
          className="text-xs font-semibold text-slate-500 hover:text-med-primary flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Patient Registry
        </button>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => archivePatient(patient.id)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-slate-600 hover:text-med-error font-medium text-xs transition-colors flex items-center gap-1.5"
          >
            <Archive className="w-4 h-4" />
            <span>Archive Patient</span>
          </button>
          <button 
            onClick={() => navigate(`/patients/${patient.id}/analysis/new`)}
            className="px-5 py-2 rounded-xl bg-med-primary text-white font-bold text-xs hover:bg-med-primary-light transition-all shadow-md flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Start New Analysis</span>
          </button>
        </div>
      </div>

      {/* Patient Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-med-primary/10 text-med-primary flex items-center justify-center font-bold text-xl ring-4 ring-med-primary/5">
            {patient.fullName.charAt(0)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-med-primary tracking-tight">{patient.fullName}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                patient.oaStatus === 'OA' ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {patient.oaStatus} Diagnosed
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono">
              ID: <span className="font-bold text-slate-700">{patient.customId}</span> • Registered: {patient.createdAt}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 pt-1">
              <span>Age: <strong>{patient.age} yrs</strong></span>
              <span>Sex: <strong>{patient.sex}</strong></span>
              <span>Knee: <strong>{patient.affectedKnee} Knee</strong></span>
              <span>Physician: <strong>{patient.referringPhysician}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Case Status Tracking Bar */}
      <StatusTracker 
        currentStep={latestAnalysis?.trackingStep || 'Completed'} 
        status={latestAnalysis?.status || 'Completed'} 
      />

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 flex gap-6 text-sm font-semibold">
        {[
          { id: 'overview', label: 'Case Overview', icon: User },
          { id: 'sessions', label: `Analysis Sessions (${patientAnalyses.length})`, icon: Activity },
          { id: 'reports', label: `Generated Reports (${patientReports.length})`, icon: FileText },
          { id: 'notes', label: 'Clinical Notes History', icon: Edit3 },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 flex items-center gap-2 transition-all border-b-2 ${
                activeTab === tab.id 
                  ? 'border-med-primary text-med-primary font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Latest Analysis Summary Card */}
            {latestAnalysis ? (
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-med-secondary uppercase tracking-widest">Latest Imaging Session</span>
                    <h3 className="text-base font-bold text-med-primary">{latestAnalysis.modality} ({latestAnalysis.viewType} View) — {latestAnalysis.imagingDate}</h3>
                  </div>
                  <button 
                    onClick={() => navigate(`/patients/${patient.id}/analysis/${latestAnalysis.id}`)}
                    className="px-4 py-2 rounded-lg bg-med-primary text-white font-bold text-xs hover:bg-med-primary-light transition-all shadow-sm flex items-center gap-1.5"
                  >
                    <span>Open Workstation</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 font-mono text-center">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                    <p className="text-[10px] text-slate-400 font-sans font-medium">Femoral ML Width</p>
                    <p className="text-lg font-bold text-med-primary">{latestAnalysis.measurements.femoralMLWidth} mm</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                    <p className="text-[10px] text-slate-400 font-sans font-medium">Tibial ML Width</p>
                    <p className="text-lg font-bold text-med-primary-light">{latestAnalysis.measurements.tibialMLWidth} mm</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                    <p className="text-[10px] text-slate-400 font-sans font-medium">Meniscus Thickness</p>
                    <p className="text-lg font-bold text-med-accent">{latestAnalysis.measurements.meniscusThicknessMidpoint} mm</p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed font-sans">
                  <strong className="text-med-primary font-bold">GPT-4o Interpretation Narrative:</strong> {latestAnalysis.aiNarrative}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
                <Activity className="w-8 h-8 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-700">No Imaging Sessions Registered</h3>
                <p className="text-xs text-slate-400">Initiate a new AI image analysis for this patient.</p>
                <button 
                  onClick={() => navigate(`/patients/${patient.id}/analysis/new`)}
                  className="px-4 py-2 bg-med-primary text-white rounded-lg text-xs font-bold"
                >
                  Start First Analysis
                </button>
              </div>
            )}

            {/* Patient Clinical Info */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-med-primary uppercase tracking-wider border-b border-slate-100 pb-2">
                Patient Baseline Clinical Profile
              </h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-400 font-medium">BMI Index</p>
                  <p className="font-bold text-slate-800">{patient.bmi ? `${patient.bmi} kg/m²` : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Contact Phone</p>
                  <p className="font-bold text-slate-800">{patient.contactNumber || 'N/A'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-400 font-medium">Initial Symptoms / Notes</p>
                  <p className="font-medium text-slate-700 leading-relaxed pt-0.5">{patient.notes || 'None recorded.'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar Quick Launch */}
          <div className="space-y-6">
            <div className="bg-med-primary text-white p-5 rounded-xl shadow-md space-y-4">
              <h3 className="font-bold text-sm">Pre-Operative Action Checklist</h3>
              <ul className="space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-med-secondary" /> Medical Image Upload
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-med-secondary" /> AI Contour Verification
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-med-secondary" /> Implant Catalog Matching
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-med-secondary" /> Generate Clinical Report
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Sessions Tab */}
      {activeTab === 'sessions' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="p-4">Session Date</th>
                <th className="p-4">Modality</th>
                <th className="p-4">View Type</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patientAnalyses.map((an) => (
                <tr key={an.id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-800">{an.createdAt}</td>
                  <td className="p-4 font-medium text-slate-700">{an.modality}</td>
                  <td className="p-4 text-slate-600">{an.viewType} View</td>
                  <td className="p-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {an.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => navigate(`/patients/${patient.id}/analysis/${an.id}`)}
                      className="px-3 py-1.5 rounded-lg bg-med-primary text-white font-semibold hover:bg-med-primary-light"
                    >
                      Open Analysis
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-med-primary">Generated PDF Reports</h3>
          {patientReports.length === 0 ? (
            <p className="text-xs text-slate-400">No PDF reports generated yet for this patient.</p>
          ) : (
            <div className="space-y-3">
              {patientReports.map((r) => (
                <div key={r.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-med-primary" />
                    <div>
                      <p className="font-bold text-xs text-slate-800">Clinical Report #{r.id}</p>
                      <p className="text-[10px] text-slate-400">Generated: {r.generatedAt} by {r.clinicianName}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate(`/patients/${patient.id}/reports/${r.id}`)}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Preview Report
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notes Tab */}
      {activeTab === 'notes' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <form onSubmit={handleAddNote} className="space-y-3">
            <label className="block text-xs font-bold text-med-primary">Add Clinician Clinical Note</label>
            <textarea 
              rows={3}
              placeholder="Record surgical observations, patient discussion, or implant considerations..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
            />
            <button 
              type="submit"
              className="px-4 py-2 bg-med-primary text-white font-bold rounded-lg text-xs hover:bg-med-primary-light"
            >
              Save Clinical Note
            </button>
          </form>

          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Historical Notes</h4>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap">
              {latestAnalysis?.notes || 'No historical notes.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
