import React from 'react';
import { 
  Stethoscope, ShieldCheck, Activity, BarChart3, Database, 
  ArrowRight, FileText, CheckCircle2, ChevronRight, Sparkles 
} from 'lucide-react';

interface LandingPageProps {
  navigate: (path: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ navigate }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      {/* Header Bar */}
      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 px-6 lg:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-10 h-10 rounded-xl bg-med-primary flex items-center justify-center text-white shadow-md">
            <Stethoscope className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-xl font-bold text-med-primary tracking-tight block leading-tight">MedKnee</span>
            <span className="text-[10px] font-mono tracking-widest text-med-secondary uppercase font-bold">Clinical AI Workstation</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-med-primary transition-colors">Key Features</a>
          <a href="#workflow" className="hover:text-med-primary transition-colors">Clinical Workflow</a>
          <a href="#implants" className="hover:text-med-primary transition-colors">Implant Matching</a>
          <a href="#research" className="hover:text-med-primary transition-colors">Target Audience</a>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/login')}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-med-primary hover:bg-slate-100 transition-colors"
          >
            Sign In
          </button>
          <button 
            onClick={() => navigate('/register')}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-med-primary text-white hover:bg-med-primary-light transition-all shadow-md shadow-med-primary/20 flex items-center gap-2"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-6 lg:px-12 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
        <div className="flex-1 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-med-secondary/10 text-med-secondary font-medium text-xs border border-med-secondary/20">
            <Sparkles className="w-4 h-4" />
            <span>AI Decision-Support System for Orthopedics & Radiology</span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-extrabold text-med-primary leading-tight tracking-tight">
            Precision Knee Medical Image Analysis & Implant Sizing
          </h1>

          <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
            Automate anatomical segmentation of the femur, tibia, and medial meniscus. Cross-reference patient measurements against commercial implant catalogs and population cohorts for optimized surgical planning.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
            <button 
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-med-primary text-white font-bold text-base hover:bg-med-primary-light transition-all shadow-lg shadow-med-primary/25 flex items-center justify-center gap-3"
            >
              <span>Launch Clinical Workspace</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold text-base hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
            >
              <span>Create Account</span>
            </button>
          </div>

          <div className="pt-6 border-t border-slate-200/80 flex items-center justify-center lg:justify-start gap-8 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-med-success" /> HIPAA Compliant Architecture</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-med-success" /> DICOM / PNG / JPEG Compatible</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-med-success" /> GPT-4o Narrative AI</span>
          </div>
        </div>

        {/* Hero Visual Mockup */}
        <div className="flex-1 w-full max-w-xl">
          <div className="relative rounded-2xl bg-med-pacs p-4 shadow-2xl border border-slate-800 text-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3 text-xs">
              <span className="font-mono text-med-secondary font-semibold">PATIENT: MK-2026-084</span>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold text-[10px]">CONFIDENCE: 94.8%</span>
            </div>
            <div className="relative rounded-lg overflow-hidden border border-slate-800">
              <img 
                src="/sample_knee_xray.png" 
                alt="Medical Visual" 
                className="w-full h-72 object-cover opacity-90"
              />
              <svg className="absolute inset-0 w-full h-full">
                <polygon points="120,40 280,40 320,120 250,180 140,180" fill="#0F9B8E" fillOpacity="0.3" stroke="#0F9B8E" strokeWidth="2" />
                <polygon points="110,200 290,200 310,260 100,260" fill="#2E6DA4" fillOpacity="0.3" stroke="#2E6DA4" strokeWidth="2" />
                <line x1="120" y1="180" x2="280" y2="180" stroke="#F5A623" strokeWidth="2" strokeDasharray="4 2" />
              </svg>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-900 p-2 rounded border border-slate-800">
                <p className="text-slate-400 text-[10px]">Femoral ML</p>
                <p className="text-med-secondary font-bold text-sm">76.85 mm</p>
              </div>
              <div className="bg-slate-900 p-2 rounded border border-slate-800">
                <p className="text-slate-400 text-[10px]">Tibial ML</p>
                <p className="text-med-primary-light font-bold text-sm">72.10 mm</p>
              </div>
              <div className="bg-slate-900 p-2 rounded border border-slate-800">
                <p className="text-slate-400 text-[10px]">Meniscus</p>
                <p className="text-med-accent font-bold text-sm">3.42 mm</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section id="features" className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <h2 className="text-3xl font-bold text-med-primary">Core Clinical Capabilities</h2>
            <p className="text-slate-600">Built specifically for orthopedic surgeons, radiologists, and musculoskeletal researchers.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-xl bg-med-primary/10 text-med-primary flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-med-primary">AI Anatomical Segmentation</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Automated detection of distal femur, proximal tibia, and medial meniscus compartment with editable polygon boundaries and confidence metrics.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-xl bg-med-secondary/10 text-med-secondary flex items-center justify-center">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-med-primary">Comparative Analytics</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Benchmark patient anatomical dimensions against OA vs non-OA population reference ranges, age cohorts, and sex-specific distributions.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-xl bg-med-accent/10 text-med-accent flex items-center justify-center">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-med-primary">Implant Size Recommendation</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Cross-reference anatomical dimensions against major commercial knee implant catalogs (Stryker, Zimmer, DePuy, Smith & Nephew) with match scores.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="workflow" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <h2 className="text-3xl font-bold text-med-primary">Streamlined 4-Step Workflow</h2>
            <p className="text-slate-600">From medical image upload to structured PDF clinical report generation.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Upload Imaging', desc: 'Drag and drop DICOM, X-Ray, MRI, or PNG files for patient analysis.' },
              { step: '02', title: 'AI Segmentation', desc: 'Automated contouring and measurement of femoral, tibial, and meniscal structures.' },
              { step: '03', title: 'Review & Match', desc: 'Inspect overlay accuracy, review comparative plots, and evaluate implant fits.' },
              { step: '04', title: 'Export PDF Report', desc: 'Generate structured clinical reports with image overlays and clinician notes.' },
            ].map((s, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 relative space-y-3 shadow-xs">
                <span className="text-3xl font-extrabold text-med-secondary font-mono">{s.step}</span>
                <h4 className="text-lg font-bold text-med-primary">{s.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Medical Disclaimer Footer */}
      <footer className="mt-auto bg-med-primary text-white pt-12 pb-8 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="p-4 rounded-xl bg-white/10 border border-white/20 text-xs text-slate-200 leading-relaxed">
            <strong className="text-med-accent">Medical Use Disclaimer:</strong> MedKnee is an AI-powered clinical decision-support tool intended for qualified healthcare professionals. It does not replace professional medical judgment, diagnosis, or treatment planning. Surgeons must verify all AI-generated measurements and recommendations prior to clinical procedures.
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 border-t border-slate-700 pt-6">
            <p>© 2026 MedKnee Clinical AI Systems. All rights reserved.</p>
            <div className="flex items-center gap-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Support & Documentation</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
