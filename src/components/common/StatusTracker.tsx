import React from 'react';
import { CheckCircle2, Clock, Activity, FileText, Database, Layers } from 'lucide-react';

interface StatusTrackerProps {
  currentStep?: string;
  status?: 'Completed' | 'Processing' | 'Failed';
}

const STEPS = [
  { id: 'ingest', label: '1. Image Payload Ingested', icon: Layers },
  { id: 'segment', label: '2. AI Segmentation (ResNet-101)', icon: Activity },
  { id: 'measure', label: '3. Dimensional Computation (mm)', icon: Activity },
  { id: 'implant', label: '4. Implant Catalog Matched', icon: Database },
  { id: 'report', label: '5. PDF Clinical Report Ready', icon: FileText },
];

export const StatusTracker: React.FC<StatusTrackerProps> = ({ currentStep, status = 'Completed' }) => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 font-sans">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-med-secondary" />
          <h3 className="text-xs font-bold text-med-primary uppercase tracking-wider">Clinical Case Tracking Pipeline</h3>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
          status === 'Completed' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
          status === 'Processing' ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse' : 'bg-red-100 text-red-800'
        }`}>
          {status === 'Completed' ? 'Case Analysis Complete' : status === 'Processing' ? 'AI Inference In Progress' : 'Pipeline Alert'}
        </span>
      </div>

      {/* Visual Step Progress Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
        {STEPS.map((s, idx) => {
          const Icon = s.icon;
          const isDone = status === 'Completed' || idx <= 3;
          return (
            <div 
              key={s.id}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center space-y-1.5 transition-all ${
                isDone 
                  ? 'bg-emerald-50/60 border-emerald-200 text-slate-800' 
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                isDone ? 'bg-med-secondary text-white' : 'bg-slate-200 text-slate-500'
              }`}>
                {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
              <span className="text-[11px] font-semibold leading-tight">{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
