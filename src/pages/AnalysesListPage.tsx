import React, { useState } from 'react';
import { Activity, ChevronRight, AlertTriangle, Search, Filter, HelpCircle, Layers } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface AnalysesListPageProps {
  navigate: (path: string) => void;
}

export const AnalysesListPage: React.FC<AnalysesListPageProps> = ({ navigate }) => {
  const { analyses, patients, currentUser } = useAppStore();
  const [search, setSearch] = useState('');
  const [modalityFilter, setModalityFilter] = useState('All');

  // Filter patients owned by currentUser (Admins see all)
  const userPatientIds = new Set(
    patients
      .filter((p) => {
        if (currentUser?.role === 'Admin') return true;
        if (!p.createdByUserId && !p.createdByEmail) return true;
        return p.createdByUserId === currentUser?.id || p.createdByEmail === currentUser?.email;
      })
      .map(p => p.id)
  );

  const filteredAnalyses = analyses.filter((an) => {
    if (!userPatientIds.has(an.patientId)) return false;
    const patient = patients.find(p => p.id === an.patientId) || patients[0];
    const matchSearch = patient.fullName.toLowerCase().includes(search.toLowerCase()) || 
                        patient.customId.toLowerCase().includes(search.toLowerCase()) ||
                        an.id.toLowerCase().includes(search.toLowerCase());
    const matchModality = modalityFilter === 'All' || an.modality === modalityFilter;
    return matchSearch && matchModality;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-med-primary tracking-tight">Imaging Analysis Sessions</h1>
          <p className="text-xs text-slate-500">Global registry of computed AI segmentation & measurement runs across patients</p>
        </div>

        {/* Global Registry Summary Badge */}
        <div className="flex items-center gap-3 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs text-xs">
          <Layers className="w-4 h-4 text-med-primary" />
          <span className="font-medium text-slate-600">Total Analyzed: <strong className="text-med-primary font-bold">{analyses.length} Sessions</strong></span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search by analysis ID, patient name or custom ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500">Modality:</span>
          <select 
            value={modalityFilter}
            onChange={(e) => setModalityFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium"
          >
            <option value="All">All Modalities</option>
            <option value="X-Ray">X-Ray (CR/DX)</option>
            <option value="MRI">MRI Scan</option>
            <option value="CT">CT Scan</option>
          </select>
        </div>
      </div>

      {/* Table Display */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="p-4">Analysis ID</th>
                <th className="p-4">Patient Name / ID</th>
                <th className="p-4">Modality</th>
                <th className="p-4 font-mono">Femoral ML</th>
                <th className="p-4 font-mono">
                  <div className="flex items-center gap-1.5">
                    <span>Meniscus Height</span>
                    <span title="Values highlighted in Amber indicate height reduction (<4.5mm control baseline) or low confidence segmentation.">
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                    </span>
                  </div>
                </th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {filteredAnalyses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center p-12 text-slate-400 text-xs font-sans space-y-2">
                    <Activity className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-semibold text-slate-600">No analysis sessions match search criteria.</p>
                    <p className="text-[11px] text-slate-400">Initiate a new AI analysis from any patient profile card.</p>
                  </td>
                </tr>
              ) : (
                filteredAnalyses.map((an) => {
                  const patient = patients.find(p => p.id === an.patientId) || patients[0];
                  const isLowOrReduced = an.measurements.meniscusThicknessMidpoint < 4.5 || an.confidenceScores.medialMeniscus < 90;

                  return (
                    <tr key={an.id} className="hover:bg-slate-50">
                      <td className="p-4 font-bold text-med-primary">{an.id}</td>
                      <td className="p-4 font-sans font-semibold text-slate-800">
                        {patient.fullName} <span className="text-[10px] text-slate-400 block font-mono">{patient.customId}</span>
                      </td>
                      <td className="p-4 font-sans text-slate-700">{an.modality} ({an.viewType})</td>
                      <td className="p-4 text-slate-700">{an.measurements.femoralMLWidth} mm</td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-bold ${isLowOrReduced ? 'text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200' : 'text-slate-800'}`}>
                            {an.measurements.meniscusThicknessMidpoint} mm
                          </span>
                          {isLowOrReduced && (
                            <span title="Reduced meniscus height (<4.5mm baseline) & low confidence flag (<90%). Clinical review advised.">
                              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 cursor-help" />
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 font-sans">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {an.status}
                        </span>
                      </td>
                      <td className="p-4 text-right font-sans">
                        <button 
                          onClick={() => navigate(`/patients/${patient.id}/analysis/${an.id}`)}
                          className="px-3 py-1.5 rounded-lg bg-med-primary text-white font-semibold hover:bg-med-primary-light flex items-center gap-1 inline-flex shadow-xs"
                        >
                          <span>Open Workstation</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Global Registry Sparse State Footer */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-sans">
          <span>Showing <strong>{filteredAnalyses.length}</strong> of <strong>{analyses.length}</strong> total analysis sessions</span>
          <span className="text-[11px] text-slate-400">All session records encrypted and stored with DICOM metadata</span>
        </div>
      </div>
    </div>
  );
};
