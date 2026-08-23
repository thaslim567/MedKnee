import React, { useState } from 'react';
import { 
  Search, Filter, PlusCircle, Archive, ArrowUpDown, ChevronLeft, ChevronRight, AlertTriangle, X 
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Patient } from '../types';

interface PatientListPageProps {
  navigate: (path: string) => void;
}

type SortField = 'fullName' | 'customId' | 'age' | 'sex' | 'oaStatus';
type SortOrder = 'asc' | 'desc';

export const PatientListPage: React.FC<PatientListPageProps> = ({ navigate }) => {
  const { patients, currentUser, archivePatient } = useAppStore();
  const [search, setSearch] = useState('');
  const [filterOA, setFilterOA] = useState<string>('All');
  const [filterSex, setFilterSex] = useState<string>('All');

  // Sorting
  const [sortField, setSortField] = useState<SortField>('fullName');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Confirm Archive Modal State
  const [archiveTarget, setArchiveTarget] = useState<Patient | null>(null);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // User Privacy Isolation: Clinicians only see their own created patient records (Admins see all)
  const userPatients = patients.filter((p) => {
    if (currentUser?.role === 'Admin') return true;
    if (!p.createdByUserId && !p.createdByEmail) return true;
    return p.createdByUserId === currentUser?.id || p.createdByEmail === currentUser?.email;
  });

  const filtered = userPatients.filter((p) => {
    if (p.isArchived) return false;
    const matchSearch = p.fullName.toLowerCase().includes(search.toLowerCase()) || p.customId.toLowerCase().includes(search.toLowerCase());
    const matchOA = filterOA === 'All' || p.oaStatus === filterOA;
    const matchSex = filterSex === 'All' || p.sex === filterSex;
    return matchSearch && matchOA && matchSex;
  });

  const sorted = [...filtered].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleConfirmArchive = () => {
    if (archiveTarget) {
      archivePatient(archiveTarget.id);
      setArchiveTarget(null);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Title & Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-med-primary tracking-tight">Patient Registry</h1>
          <p className="text-xs text-slate-500">Manage patient records, clinical demographics, and imaging history</p>
        </div>
        <button 
          onClick={() => navigate('/patients/new')}
          className="px-5 py-2.5 rounded-xl bg-med-primary text-white font-bold text-xs hover:bg-med-primary-light transition-all shadow-md flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Patient</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search by patient name or ID..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/20"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-500">OA Status:</span>
            <select 
              value={filterOA}
              onChange={(e) => { setFilterOA(e.target.value); setCurrentPage(1); }}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium"
            >
              <option value="All">All Diagnoses</option>
              <option value="OA">OA Positive</option>
              <option value="Non-OA">Non-OA / Control</option>
              <option value="Unknown">Unknown</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Sex:</span>
            <select 
              value={filterSex}
              onChange={(e) => { setFilterSex(e.target.value); setCurrentPage(1); }}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium"
            >
              <option value="All">All Sexes</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Patient Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider select-none">
              <tr>
                <th className="p-3.5 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('customId')}>
                  <div className="flex items-center gap-1">
                    <span>Patient ID</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3.5 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('fullName')}>
                  <div className="flex items-center gap-1">
                    <span>Full Name</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3.5 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('age')}>
                  <div className="flex items-center gap-1">
                    <span>Age</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3.5 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('sex')}>
                  <div className="flex items-center gap-1">
                    <span>Sex</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3.5 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('oaStatus')}>
                  <div className="flex items-center gap-1">
                    <span>Diagnosis Status</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3.5">Affected Knee</th>
                <th className="p-3.5">Referring Physician</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center p-8 text-slate-400 text-xs">
                    No patient records found matching your search or filters.
                  </td>
                </tr>
              ) : (
                paginated.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors h-16">
                    <td className="p-3.5 font-mono font-semibold text-slate-600 align-middle">{p.customId}</td>
                    <td className="p-3.5 align-middle">
                      <p className="font-bold text-med-primary text-sm leading-tight">{p.fullName}</p>
                      <p className="text-[11px] text-slate-400 leading-tight">DOB: {p.dob}</p>
                    </td>
                    <td className="p-3.5 text-slate-700 font-medium align-middle">{p.age} yrs</td>
                    <td className="p-3.5 text-slate-700 font-medium align-middle">{p.sex}</td>
                    <td className="p-3.5 align-middle">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-block ${
                        p.oaStatus === 'OA' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {p.oaStatus}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-700 font-medium align-middle">{p.affectedKnee}</td>
                    <td className="p-3.5 text-slate-600 align-middle">{p.referringPhysician}</td>
                    <td className="p-3.5 text-right align-middle">
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={() => navigate(`/patients/${p.id}`)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold transition-colors"
                        >
                          Profile
                        </button>
                        <button 
                          onClick={() => navigate(`/patients/${p.id}/analysis/new`)}
                          className="px-3 py-1.5 rounded-lg bg-med-primary text-white hover:bg-med-primary-light font-semibold transition-colors"
                        >
                          New Analysis
                        </button>
                        <button 
                          onClick={() => setArchiveTarget(p)}
                          className="p-1.5 rounded text-slate-400 hover:text-med-error hover:bg-red-50 transition-colors"
                          title="Archive Patient Record"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer with Result Count & Pagination Controls */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing <strong className="text-slate-800">{paginated.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</strong> to <strong className="text-slate-800">{Math.min(currentPage * pageSize, filtered.length)}</strong> of <strong className="text-slate-800">{filtered.length}</strong> patient records
          </div>

          <div className="flex items-center gap-2">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-slate-700">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Confirm Archive Modal */}
      {archiveTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-med-error font-bold">
                <AlertTriangle className="w-5 h-5" />
                <span>Archive Patient Record</span>
              </div>
              <button onClick={() => setArchiveTarget(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to archive patient record <strong>{archiveTarget.fullName} ({archiveTarget.customId})</strong>? Archived cases will be removed from the active registry.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                onClick={() => setArchiveTarget(null)} 
                className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmArchive} 
                className="px-4 py-2 bg-med-error text-white font-bold text-xs rounded-lg hover:bg-red-700"
              >
                Confirm Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
