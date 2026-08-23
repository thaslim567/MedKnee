import React, { useState } from 'react';
import { ShieldAlert, Download, Filter, Search } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface AdminAuditLogPageProps {
  navigate: (path: string) => void;
}

export const AdminAuditLogPage: React.FC<AdminAuditLogPageProps> = () => {
  const { auditLogs } = useAppStore();
  const [filterAction, setFilterAction] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filteredLogs = auditLogs.filter((log) => {
    const matchAction = filterAction === 'All' || log.action === filterAction;
    const matchSearch = log.userName.toLowerCase().includes(search.toLowerCase()) || 
                        log.resource.toLowerCase().includes(search.toLowerCase()) ||
                        log.userEmail.toLowerCase().includes(search.toLowerCase());
    return matchAction && matchSearch;
  });

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Timestamp,User Name,User Email,Action,Resource,IP Address,Status\n"
      + filteredLogs.map(l => `"${l.timestamp}","${l.userName}","${l.userEmail}","${l.action}","${l.resource}","${l.ipAddress}","${l.status}"`).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `MedKnee_AuditLogs_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-med-primary tracking-tight">System Audit Log</h1>
            <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 text-xs font-mono font-bold">HIPAA Compliance</span>
          </div>
          <p className="text-xs text-slate-500">Immutable security and activity audit trail for compliance auditing</p>
        </div>

        <button 
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-xs hover:bg-slate-50 shadow-xs flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit CSV</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search audit log by user name or resource..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500">Action Type:</span>
          <select 
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium"
          >
            <option value="All">All Actions</option>
            <option value="Login">Login</option>
            <option value="Upload">Upload</option>
            <option value="Analysis Run">Analysis Run</option>
            <option value="Report Generation">Report Generation</option>
            <option value="Record Edit">Record Edit</option>
            <option value="Implant Edit">Implant Edit</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase font-sans">
            <tr>
              <th className="p-3.5">Timestamp</th>
              <th className="p-3.5">User</th>
              <th className="p-3.5">Action Event</th>
              <th className="p-3.5">Target Resource</th>
              <th className="p-3.5">IP Address</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50">
                <td className="p-3.5 font-bold text-slate-700">{log.timestamp}</td>
                <td className="p-3.5 font-sans">
                  <p className="font-bold text-med-primary">{log.userName}</p>
                  <p className="text-[10px] text-slate-400">{log.userEmail}</p>
                </td>
                <td className="p-3.5 font-bold text-med-secondary font-sans">{log.action}</td>
                <td className="p-3.5 text-slate-700 font-sans">{log.resource}</td>
                <td className="p-3.5 text-slate-500">{log.ipAddress}</td>
                <td className="p-3.5 font-sans">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    log.status === 'Success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
