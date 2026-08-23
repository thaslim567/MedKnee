import React, { useState } from 'react';
import { Database, PlusCircle, Upload, Search, Edit2, Power, Check, X, FileSpreadsheet } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ImplantSpec } from '../types';

interface AdminImplantsPageProps {
  navigate: (path: string) => void;
}

export const AdminImplantsPage: React.FC<AdminImplantsPageProps> = ({ navigate }) => {
  const { implants, addImplant, updateImplant, toggleImplantStatus, bulkImportImplants, currentUser } = useAppStore();

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [editingImplant, setEditingImplant] = useState<ImplantSpec | null>(null);

  // Form State for Add / Edit
  const [manufacturer, setManufacturer] = useState('Stryker');
  const [modelName, setModelName] = useState('');
  const [componentType, setComponentType] = useState<'Femoral' | 'Tibial' | 'Both'>('Both');
  const [sizeLabel, setSizeLabel] = useState('');
  const [femoralMLWidth, setFemoralMLWidth] = useState<number>(75.0);
  const [femoralAPDimension, setFemoralAPDimension] = useState<number>(60.0);
  const [tibialMLWidth, setTibialMLWidth] = useState<number>(70.0);
  const [tibialAPDimension, setTibialAPDimension] = useState<number>(46.0);
  const [material, setMaterial] = useState('CoCr Alloy');
  const [notes, setNotes] = useState('');

  const filteredImplants = implants.filter((i) =>
    i.manufacturer.toLowerCase().includes(search.toLowerCase()) ||
    i.modelName.toLowerCase().includes(search.toLowerCase()) ||
    i.sizeLabel.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingImplant) {
      updateImplant(editingImplant.id, {
        manufacturer, modelName, componentType, sizeLabel,
        femoralMLWidth, femoralAPDimension, tibialMLWidth, tibialAPDimension, material, notes
      });
    } else {
      addImplant({
        manufacturer, modelName, componentType, sizeLabel,
        femoralMLWidth, femoralAPDimension, tibialMLWidth, tibialAPDimension, material, notes,
        status: 'Active'
      });
    }
    setShowAddModal(false);
    setEditingImplant(null);
  };

  const handleBulkCsv = () => {
    // Generate sample bulk data
    const sampleBulk: Omit<ImplantSpec, 'id'>[] = [
      { manufacturer: 'Zimmer Biomet', modelName: 'Persona Personalized', componentType: 'Both', sizeLabel: 'Size 8 Large', femoralMLWidth: 80.0, femoralAPDimension: 66.0, tibialMLWidth: 76.0, tibialAPDimension: 51.0, material: 'CoCr / Ti-6Al-4V', status: 'Active' },
      { manufacturer: 'Smith & Nephew', modelName: 'Legion Primary', componentType: 'Femoral', sizeLabel: 'Size 6', femoralMLWidth: 78.0, femoralAPDimension: 64.0, tibialMLWidth: 74.0, tibialAPDimension: 49.0, material: 'Oxinium', status: 'Active' },
    ];
    bulkImportImplants(sampleBulk);
    setShowCsvModal(false);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-med-primary tracking-tight">Implant Catalog Database</h1>
            <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 text-xs font-mono font-bold">Admin Only</span>
          </div>
          <p className="text-xs text-slate-500">Manage 15 commercial knee implant dimensional specifications & compatibility ranges connected to InsForge DB</p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowCsvModal(true)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-xs hover:bg-slate-50 shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Import CSV</span>
          </button>
          <button 
            onClick={() => { setEditingImplant(null); setShowAddModal(true); }}
            className="px-5 py-2.5 rounded-xl bg-med-primary text-white font-bold text-xs hover:bg-med-primary-light transition-all shadow-md flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Implant</span>
          </button>
        </div>
      </div>

      {/* InsForge Live Backend Connection & SQL Schema Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-med-primary rounded-2xl p-6 text-white shadow-xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">InsForge Live Database Connection</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Connected: 6hwufx3i.us-east.insforge.app
                </span>
              </div>
              <p className="text-xs text-slate-300">15 Commercial Implant Systems Catalog stored in InsForge DB table <code className="font-mono text-purple-300">implant_catalog</code></p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const sql = `CREATE TABLE IF NOT EXISTS public.implant_catalog (\n    id TEXT PRIMARY KEY,\n    manufacturer TEXT NOT NULL,\n    model_name TEXT NOT NULL,\n    component_type TEXT NOT NULL,\n    size_label TEXT NOT NULL,\n    femoral_ml_width NUMERIC NOT NULL,\n    femoral_ap_dimension NUMERIC NOT NULL,\n    tibial_ml_width NUMERIC NOT NULL,\n    tibial_ap_dimension NUMERIC NOT NULL,\n    material TEXT NOT NULL,\n    notes TEXT,\n    status TEXT DEFAULT 'Active'\n);`;
                navigator.clipboard.writeText(sql);
                alert("InsForge SQL Schema copied to clipboard! Paste it into InsForge Dashboard -> Database Studio.");
              }}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>Copy InsForge SQL Schema</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-sans">InsForge Project ID:</span>
            <p className="text-purple-300 font-bold text-[11px] truncate">08bc1fbb-0b95-498e-8283-efc425316ade</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-sans">Catalog Size:</span>
            <p className="text-emerald-400 font-bold">15 Commercial Systems</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-sans">Matching Engine:</span>
            <p className="text-amber-400 font-bold">3-Class Distance Metric (Femur, Tibia, Meniscus)</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search catalog by manufacturer, model, or size label..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/20"
          />
        </div>
      </div>

      {/* Catalog Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="p-3.5">Manufacturer</th>
                <th className="p-3.5">Model Name</th>
                <th className="p-3.5">Component</th>
                <th className="p-3.5">Size Label</th>
                <th className="p-3.5 font-mono">Femoral ML (mm)</th>
                <th className="p-3.5 font-mono">Tibial ML (mm)</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {filteredImplants.map((imp) => (
                <tr key={imp.id} className="hover:bg-slate-50">
                  <td className="p-3.5 font-bold font-sans text-med-primary">{imp.manufacturer}</td>
                  <td className="p-3.5 font-sans font-medium text-slate-800">{imp.modelName}</td>
                  <td className="p-3.5 font-sans text-slate-600">{imp.componentType}</td>
                  <td className="p-3.5 font-bold text-med-secondary">{imp.sizeLabel}</td>
                  <td className="p-3.5 text-slate-700">{imp.femoralMLWidth} mm</td>
                  <td className="p-3.5 text-slate-700">{imp.tibialMLWidth} mm</td>
                  <td className="p-3.5 font-sans">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      imp.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {imp.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right font-sans space-x-2">
                    <button 
                      onClick={() => {
                        setEditingImplant(imp);
                        setManufacturer(imp.manufacturer);
                        setModelName(imp.modelName);
                        setComponentType(imp.componentType);
                        setSizeLabel(imp.sizeLabel);
                        setFemoralMLWidth(imp.femoralMLWidth);
                        setFemoralAPDimension(imp.femoralAPDimension);
                        setTibialMLWidth(imp.tibialMLWidth);
                        setTibialAPDimension(imp.tibialAPDimension);
                        setMaterial(imp.material);
                        setShowAddModal(true);
                      }}
                      className="p-1.5 text-slate-500 hover:text-med-primary rounded hover:bg-slate-100"
                      title="Edit Entry"
                    >
                      <Edit2 className="w-4 h-4 inline" />
                    </button>
                    <button 
                      onClick={() => toggleImplantStatus(imp.id)}
                      className={`p-1.5 rounded ${imp.status === 'Active' ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                      title={imp.status === 'Active' ? 'Deactivate' : 'Activate'}
                    >
                      <Power className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-med-primary">
                {editingImplant ? 'Edit Implant Specification' : 'Add New Implant Specification'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Manufacturer</label>
                  <input 
                    type="text" 
                    required
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Model Name</label>
                  <input 
                    type="text" 
                    required
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Component Type</label>
                  <select 
                    value={componentType}
                    onChange={(e) => setComponentType(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                  >
                    <option value="Both">Both (Femoral + Tibial Set)</option>
                    <option value="Femoral">Femoral Component</option>
                    <option value="Tibial">Tibial Component</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Size Label</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Size 5"
                    value={sizeLabel}
                    onChange={(e) => setSizeLabel(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono">
                <div>
                  <label className="block font-sans font-semibold text-slate-700 mb-1">Femoral ML Width (mm)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={femoralMLWidth}
                    onChange={(e) => setFemoralMLWidth(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="block font-sans font-semibold text-slate-700 mb-1">Tibial ML Width (mm)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={tibialMLWidth}
                    onChange={(e) => setTibialMLWidth(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-slate-100 rounded text-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-med-primary text-white rounded font-bold">
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Bulk Importer Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-med-primary">Bulk CSV Implant Import</h3>
              <button onClick={() => setShowCsvModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">Upload a structured CSV containing manufacturer, model, size label, ML, and AP dimensions.</p>
            <div className="border-2 border-dashed border-slate-300 p-6 rounded-xl text-center bg-slate-50">
              <FileSpreadsheet className="w-8 h-8 text-med-primary mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">Drop implant_catalog.csv here</p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowCsvModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg">Cancel</button>
              <button onClick={handleBulkCsv} className="px-4 py-2 bg-med-primary text-white font-bold text-xs rounded-lg">Simulate Bulk Import</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
