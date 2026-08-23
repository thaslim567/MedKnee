import React from 'react';
import { FileText, Download, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface ReportsListPageProps {
  navigate: (path: string) => void;
}

export const ReportsListPage: React.FC<ReportsListPageProps> = ({ navigate }) => {
  const { reports, patients, currentUser } = useAppStore();

  const userPatientIds = new Set(
    patients
      .filter((p) => {
        if (currentUser?.role === 'Admin') return true;
        if (!p.createdByUserId && !p.createdByEmail) return true;
        return p.createdByUserId === currentUser?.id || p.createdByEmail === currentUser?.email;
      })
      .map(p => p.id)
  );

  const filteredReports = reports.filter(r => userPatientIds.has(r.patientId));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div>
        <h1 className="text-2xl font-bold text-med-primary tracking-tight">Clinical PDF Reports</h1>
        <p className="text-xs text-slate-500">Repository of generated decision-support reports for patient records</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredReports.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <FileText className="w-8 h-8 mx-auto" />
            <p className="text-xs font-semibold">No reports generated yet. Open an analysis workstation to export PDF reports.</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="p-4">Report ID</th>
                <th className="p-4">Patient Name / ID</th>
                <th className="p-4">Generated Date</th>
                <th className="p-4">Attending Clinician</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReports.map((r) => {
                const patient = patients.find(p => p.id === r.patientId) || patients[0];
                return (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-med-primary">{r.id}</td>
                    <td className="p-4 font-semibold text-slate-800">
                      {patient.fullName} <span className="text-[10px] text-slate-400 font-mono block">{patient.customId}</span>
                    </td>
                    <td className="p-4 font-mono text-slate-600">{r.generatedAt}</td>
                    <td className="p-4 text-slate-700">{r.clinicianName}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => navigate(`/patients/${patient.id}/reports/${r.id}`)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold flex items-center gap-1.5 inline-flex"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Preview & Print</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
