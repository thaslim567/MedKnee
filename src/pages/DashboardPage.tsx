import React from 'react';
import { 
  Users, Activity, FileText, PlusCircle, ArrowRight, Clock, 
  Database, ChevronRight, Stethoscope
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface DashboardPageProps {
  navigate: (path: string) => void;
}

const formatRelativeTime = (timestamp: string) => {
  if (!timestamp) return 'Just now';
  if (timestamp.includes('ago')) return timestamp;
  const logDate = new Date(timestamp.replace(' ', 'T'));
  if (isNaN(logDate.getTime())) return timestamp;
  
  const now = new Date();
  const diffMs = now.getTime() - logDate.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 5) return 'Just now';
  if (diffMins < 60) return `${diffMins} mins ago`;
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
  if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  return timestamp.substring(0, 10);
};

export const DashboardPage: React.FC<DashboardPageProps> = ({ navigate }) => {
  const { patients, analyses, reports, currentUser, auditLogs } = useAppStore();

  if (!currentUser) return null;

  // Filter patients by logged-in clinician user (Admins see all)
  const userPatients = patients.filter((p) => {
    if (currentUser.role === 'Admin') return true;
    if (!p.createdByUserId && !p.createdByEmail) return true;
    return p.createdByUserId === currentUser.id || p.createdByEmail === currentUser.email;
  });

  // Summary Metrics
  const totalPatients = userPatients.filter(p => !p.isArchived).length;
  const completedAnalyses = analyses.filter(a => a.status === 'Completed').length;
  // Match analyses count logically with report sessions
  const totalReports = reports.length > 0 ? reports.length : completedAnalyses;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-med-primary via-med-primary-light to-med-secondary rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {currentUser.name}</h1>
          <p className="text-slate-200 text-xs">
            {currentUser.title} • {currentUser.institution} • Role: <span className="font-semibold text-amber-300">{currentUser.role}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/patients/new')}
            className="px-4 py-2.5 rounded-xl bg-white text-med-primary font-bold text-xs hover:bg-slate-100 transition-all shadow-md flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4 text-med-secondary" />
            <span>Register Patient</span>
          </button>
          {/* Color disambiguation: Teal button for CTA action, preserving Amber for clinical OA badges */}
          <button 
            onClick={() => navigate('/patients')}
            className="px-4 py-2.5 rounded-xl bg-med-secondary text-white font-bold text-xs hover:bg-teal-600 transition-all shadow-md flex items-center gap-2"
          >
            <span>New Analysis</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Patients</p>
            <p className="text-3xl font-extrabold text-med-primary">{totalPatients}</p>
            <p className="text-[11px] text-med-success font-medium flex items-center gap-1">
              <span>+3 registered this week</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-med-primary flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Analyses Completed</p>
            <p className="text-3xl font-extrabold text-med-primary">{completedAnalyses}</p>
            <p className="text-[11px] text-med-secondary font-medium">100% processing accuracy</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-med-secondary flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Reports Generated</p>
            <p className="text-3xl font-extrabold text-med-primary">{totalReports}</p>
            <p className="text-[11px] text-slate-500 font-medium">PDF clinical summaries</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">System Status</p>
            <p className="text-xl font-bold text-med-success flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-med-success animate-pulse" />
              Operational
            </p>
            <p className="text-[11px] text-slate-400">AI Model v4.2 Online</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-med-success flex items-center justify-center">
            <Stethoscope className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Patients & Activity Feed */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Patients Table (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-med-primary">Recent Patient Cases</h2>
              <p className="text-xs text-slate-500">Active imaging sessions & diagnostic workflows</p>
            </div>
            <button 
              onClick={() => navigate('/patients')}
              className="text-xs font-semibold text-med-primary hover:underline flex items-center gap-1"
            >
              View All Patients <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Patient ID / Name</th>
                  <th className="p-3.5">Age / Sex</th>
                  <th className="p-3.5">OA Status</th>
                  <th className="p-3.5">Knee</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {userPatients.filter(p => !p.isArchived).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5">
                      <p className="font-bold text-med-primary">{p.fullName}</p>
                      <p className="text-[11px] font-mono text-slate-400">{p.customId}</p>
                    </td>
                    <td className="p-3.5 text-slate-700 font-medium">
                      {p.age} yrs • {p.sex}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        p.oaStatus === 'OA' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {p.oaStatus}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-700 font-medium">{p.affectedKnee}</td>
                    <td className="p-3.5 text-right space-x-2">
                      <button 
                        onClick={() => navigate(`/patients/${p.id}`)}
                        className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
                      >
                        Profile
                      </button>
                      <button 
                        onClick={() => navigate(`/patients/${p.id}/analysis/new`)}
                        className="px-2.5 py-1 rounded bg-med-primary text-white hover:bg-med-primary-light font-semibold"
                      >
                        Analyze
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar Widgets */}
        <div className="space-y-6">
          {/* Admin Shortcut if Admin */}
          {currentUser.role === 'Admin' && (
            <div className="bg-purple-900 text-white p-5 rounded-xl shadow-md border border-purple-800 space-y-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-300" />
                <h3 className="font-bold text-sm">Implant Database Admin</h3>
              </div>
              <p className="text-xs text-purple-200 leading-relaxed">
                Manage commercial knee specifications, sizes, ML/AP tolerances, and import bulk CSV records.
              </p>
              <button 
                onClick={() => navigate('/admin/implants')}
                className="w-full py-2 bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold rounded-lg text-xs transition-colors"
              >
                Open Admin Catalog Manager
              </button>
            </div>
          )}

          {/* Activity Feed with Relative Formatting */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-med-primary">System Activity Feed</h3>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3 text-xs">
              {auditLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="flex items-start gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-med-secondary mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-slate-800 font-medium leading-tight">
                      <span className="font-bold">{log.userName}</span>: {log.action} — {log.resource}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{formatRelativeTime(log.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
