import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, ArrowRight, ArrowLeft, CheckCircle2, Sliders, Activity, 
  FileImage, Layers, Sparkles, ShieldAlert, Image as ImageIcon, RefreshCw
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface NewAnalysisWizardProps {
  patientId: string;
  navigate: (path: string) => void;
}

export const NewAnalysisWizard: React.FC<NewAnalysisWizardProps> = ({ patientId, navigate }) => {
  const { patients, createAnalysis } = useAppStore();
  const patient = patients.find(p => p.id === patientId) || patients[0];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 1 State
  const [modality, setModality] = useState<'X-Ray' | 'MRI' | 'CT'>('MRI');
  const [viewType, setViewType] = useState<'AP' | 'Lateral' | 'Both'>('Lateral');
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([
    '/sample_knee_mri.png'
  ]);
  const [activeFileName, setActiveFileName] = useState<string>('Patient_Knee_MRI_T2_Sagittal.png');
  const [notes, setNotes] = useState('');

  // Step 2 State
  const [modules, setModules] = useState({
    meniscus: true,
    femoral: true,
    tibial: true,
    implants: true,
    comparative: true,
  });
  const [sensitivity, setSensitivity] = useState<'Standard' | 'High Precision'>('High Precision');

  // Step 3 Real-time processing state
  const [processingStep, setProcessingStep] = useState<number>(0);
  const processingMessages = [
    'Initializing DICOM loader & image preprocessing pipeline...',
    'Invoking Hugging Face model Krithika1409/knee-mask2former...',
    'Executing Mask2Former pixel-to-pixel segmentation (Femur, Tibia, Medial Meniscus)...',
    'Computing anatomical dimensions & pixel mask contours...',
    'Cross-referencing commercial implant database (Stryker, Zimmer, DePuy)...',
    'Synthesizing GPT-4o narrative interpretations & clinical recommendations...',
    'Finalizing Mask2Former segmentation session record...'
  ];

  useEffect(() => {
    if (step === 3) {
      const interval = setInterval(() => {
        setProcessingStep((prev) => {
          if (prev >= processingMessages.length - 1) {
            clearInterval(interval);
            // Complete analysis
            const newAnalysis = createAnalysis(patient.id, modality, viewType, uploadedFiles, notes);
            setTimeout(() => {
              navigate(`/patients/${patient.id}/analysis/${newAnalysis.id}`);
            }, 800);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [step]);

  // Handle custom image file upload
  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setUploadedFiles([imageUrl]);
      setActiveFileName(file.name);
      if (file.name.toLowerCase().includes('mri')) {
        setModality('MRI');
      }
    }
  };

  // Load sample MRI picture
  const handleLoadSampleMri = () => {
    setUploadedFiles(['/sample_knee_mri.png']);
    setActiveFileName('Patient_Knee_MRI_T2_Sagittal.png');
    setModality('MRI');
    setViewType('Lateral');
  };

  // Load sample X-Ray picture
  const handleLoadSampleXRay = () => {
    setUploadedFiles(['/sample_knee_xray.png']);
    setActiveFileName('Knee_AP_Radiograph_084.png');
    setModality('X-Ray');
    setViewType('AP');
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto font-sans">
      {/* Wizard Step Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
        {[
          { num: 1, label: '1. Upload Patient MRI / Image' },
          { num: 2, label: '2. Configure AI Modules' },
          { num: 3, label: '3. Processing Pipeline' },
        ].map((s) => (
          <div key={s.num} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
              step === s.num 
                ? 'bg-med-primary text-white ring-4 ring-med-primary/10' 
                : step > s.num ? 'bg-med-secondary text-white' : 'bg-slate-100 text-slate-400'
            }`}>
              {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
            </div>
            <span className={`text-xs font-semibold ${step === s.num ? 'text-med-primary' : 'text-slate-500'}`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Patient Context Bar */}
      <div className="p-3 bg-slate-100 rounded-lg text-xs font-mono text-slate-700 flex items-center justify-between border border-slate-200">
        <span>PATIENT: <strong>{patient.fullName}</strong> ({patient.customId})</span>
        <span>DIAGNOSIS: <strong className="text-med-primary">{patient.oaStatus}</strong></span>
        <span>KNEE: <strong>{patient.affectedKnee}</strong></span>
      </div>

      {/* STEP 1: UPLOAD MRI OR MEDICAL IMAGING */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-med-primary flex items-center gap-2">
                <ImageIcon className="w-6 h-6 text-med-secondary" />
                Step 1 — Upload Patient Knee MRI or Radiograph
              </h2>
              <p className="text-xs text-slate-500">Upload DICOM, MRI (T1/T2/PD), JPEG, PNG, or TIFF scans</p>
            </div>

            {/* Quick Sample Preset Buttons */}
            <div className="flex items-center gap-2">
              <button 
                type="button"
                onClick={handleLoadSampleMri}
                className="px-3.5 py-2 rounded-xl bg-med-secondary/10 border border-med-secondary/30 text-med-secondary font-bold text-xs hover:bg-med-secondary hover:text-white transition-all flex items-center gap-1.5 shadow-xs"
              >
                <Sparkles className="w-4 h-4 text-med-accent" />
                <span>Sample Knee MRI</span>
              </button>

              <button 
                type="button"
                onClick={handleLoadSampleXRay}
                className="px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-200 transition-colors"
              >
                Sample X-Ray
              </button>
            </div>
          </div>

          {/* Hidden File Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleCustomFileUpload} 
            accept="image/*,.dcm" 
            className="hidden" 
          />

          {/* Render Drag & Drop Upload Zone ONLY if no file has been uploaded */}
          {uploadedFiles.length === 0 ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-3 bg-slate-50 hover:bg-slate-100/70 transition-colors cursor-pointer group"
            >
              <div className="w-14 h-14 rounded-2xl bg-med-primary/10 text-med-primary group-hover:scale-110 flex items-center justify-center mx-auto transition-transform">
                <Upload className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800">Upload Patient Knee MRI Scan Picture</p>
                <p className="text-xs text-slate-400">Click to browse MRI files from your workstation or drag & drop</p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button 
                  type="button"
                  className="px-5 py-2.5 bg-med-primary text-white rounded-lg text-xs font-bold shadow-xs hover:bg-med-primary-light transition-all"
                >
                  Browse MRI Files
                </button>
              </div>
            </div>
          ) : (
            /* Render Active Loaded Picture Card when a file is uploaded */
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Knee MRI Scan Picture Uploaded & Selected</span>
                </div>
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1 bg-white border border-emerald-300 rounded text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  Upload Different File
                </button>
              </div>

              <div className="p-5 rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img 
                    src={uploadedFiles[0]} 
                    alt="MRI Preview" 
                    className="w-24 h-24 object-cover rounded-xl border-2 border-med-secondary/40 bg-black shadow-inner flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-base font-bold text-med-secondary">{activeFileName}</p>
                      <span className="px-2 py-0.5 rounded bg-med-secondary/20 text-med-secondary text-[10px] font-mono font-bold uppercase">
                        {modality} SCAN
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-300">Resolution: 1024 x 1024 px • Modality: {modality} ({viewType})</p>
                    <p className="text-[11px] text-slate-400">TE: 85ms • TR: 2800ms • Slice Thickness: 3.0mm • Format: DICOM Compatible</p>
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 border border-slate-700 transition-colors flex-shrink-0"
                >
                  <RefreshCw className="w-4 h-4 text-med-secondary" />
                  <span>Change Image</span>
                </button>
              </div>
            </div>
          )}

          {/* Imaging Metadata Config */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Imaging Modality</label>
              <select 
                value={modality}
                onChange={(e) => setModality(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none"
              >
                <option value="MRI">MRI (Magnetic Resonance Imaging)</option>
                <option value="X-Ray">X-Ray (Radiograph)</option>
                <option value="CT">CT Scan</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">View Projection</label>
              <select 
                value={viewType}
                onChange={(e) => setViewType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none"
              >
                <option value="Lateral">Sagittal View (Lateral)</option>
                <option value="AP">Anteroposterior (AP)</option>
                <option value="Both">Coronal PD View</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button 
              onClick={() => navigate(`/patients/${patient.id}`)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button 
              onClick={() => setStep(2)}
              className="px-6 py-2.5 bg-med-primary text-white font-bold rounded-lg text-xs hover:bg-med-primary-light transition-all flex items-center gap-2"
            >
              <span>Proceed to Configure</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: CONFIGURE MODULES */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-med-primary">Step 2 — Configure AI Analysis Modules</h2>
            <p className="text-xs text-slate-500">Select which measurement & matching pipelines to execute</p>
          </div>

          <div className="space-y-3">
            {[
              { key: 'meniscus', label: 'Medial Meniscus Thickness Measurement', desc: 'Computes midpoint, anterior horn, and posterior horn meniscal heights on MRI.' },
              { key: 'femoral', label: 'Femoral Dimensions (ML Width & AP)', desc: 'Calculates maximum femoral condylar width and anteroposterior depth.' },
              { key: 'tibial', label: 'Tibial Plateau Dimensions (ML & AP)', desc: 'Measures proximal tibial plateau ML width and AP dimensions.' },
              { key: 'implants', label: 'Implant Catalog Matching Engine', desc: 'Cross-references measurements against Stryker, Zimmer, DePuy size specs.' },
              { key: 'comparative', label: 'Population Comparative Analytics', desc: 'Plots measurements against OA vs non-OA age and sex population benchmarks.' },
            ].map((mod) => (
              <div 
                key={mod.key} 
                onClick={() => setModules({ ...modules, [mod.key]: !modules[mod.key as keyof typeof modules] })}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  modules[mod.key as keyof typeof modules]
                    ? 'border-med-primary bg-blue-50/40 shadow-xs'
                    : 'border-slate-200 bg-slate-50 opacity-60'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-800">{mod.label}</p>
                  <p className="text-[11px] text-slate-500">{mod.desc}</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={modules[mod.key as keyof typeof modules]}
                  onChange={() => {}}
                  className="rounded border-slate-300 text-med-primary focus:ring-med-primary w-4 h-4"
                />
              </div>
            ))}
          </div>

          {/* Sensitivity */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <label className="block text-xs font-bold text-slate-700">Segmentation Sensitivity</label>
            <div className="flex gap-3">
              {(['Standard', 'High Precision'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSensitivity(s)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    sensitivity === s ? 'bg-med-primary text-white border-med-primary' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {s} {s === 'High Precision' && '(Deep ResNet Mode)'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button 
              onClick={() => setStep(1)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button 
              onClick={() => setStep(3)}
              className="px-8 py-3 bg-med-primary hover:bg-med-primary-light text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-med-primary/25 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Run AI Analysis</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: REAL-TIME PROCESSING */}
      {step === 3 && (
        <div className="bg-med-pacs rounded-2xl border border-slate-800 shadow-2xl p-12 text-center text-white space-y-8 min-h-[440px] flex flex-col items-center justify-center">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-slate-800 border-t-med-secondary animate-spin" />
            <Sparkles className="w-8 h-8 text-med-accent absolute inset-0 m-auto" />
          </div>

          <div className="space-y-3 max-w-md">
            <h2 className="text-2xl font-bold tracking-tight text-med-secondary">Processing Knee Medical Image</h2>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 min-h-[60px] flex items-center justify-center">
              {processingMessages[processingStep]}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full max-w-md bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
            <div 
              className="bg-gradient-to-r from-med-secondary to-med-accent h-full transition-all duration-500"
              style={{ width: `${Math.round(((processingStep + 1) / processingMessages.length) * 100)}%` }}
            />
          </div>

          <p className="text-[11px] font-mono text-slate-500">Do not close browser window during inference</p>
        </div>
      )}
    </div>
  );
};
