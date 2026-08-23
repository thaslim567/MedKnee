import React, { useRef } from 'react';
import { Download, Printer, ArrowLeft, Stethoscope, CheckCircle2, ShieldAlert } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useAppStore } from '../store/useAppStore';

interface ReportPreviewPageProps {
  patientId: string;
  reportId: string;
  navigate: (path: string) => void;
}

export const ReportPreviewPage: React.FC<ReportPreviewPageProps> = ({ patientId, reportId, navigate }) => {
  const { patients, analyses, reports, currentUser } = useAppStore();
  const reportRef = useRef<HTMLDivElement>(null);

  if (!currentUser) return null;

  const patient = patients.find(p => p.id === patientId) || patients[0];
  const report = reports.find(r => r.id === reportId) || reports[0];
  const analysis = analyses.find(a => a.patientId === patient.id) || analyses[0];

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    const canvas = await html2canvas(reportRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`MedKnee_Clinical_Report_${patient.customId}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto font-sans">
      {/* Top Controls */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(`/patients/${patient.id}/analysis/${analysis.id}`)}
          className="text-xs font-semibold text-slate-500 hover:text-med-primary flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workstation
        </button>

        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrint}
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold text-xs transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
          <button 
            onClick={handleDownloadPDF}
            className="px-5 py-2.5 rounded-xl bg-med-primary text-white font-bold text-xs hover:bg-med-primary-light transition-all shadow-md flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-med-accent" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Structured PDF Document Shell */}
      <div 
        ref={reportRef} 
        className="bg-white rounded-2xl border border-slate-300 shadow-2xl p-10 space-y-8 text-slate-800"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-med-primary pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-med-primary text-white flex items-center justify-center font-bold">
              <Stethoscope className="w-7 h-7 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-med-primary tracking-tight">MedKnee Clinical AI Report</h1>
              <p className="text-xs text-slate-500 font-mono">Structured Decision-Support Analysis</p>
            </div>
          </div>

          <div className="text-right text-xs font-mono">
            <p className="font-bold text-med-primary">REPORT ID: {report?.id || 'REP-8901'}</p>
            <p className="text-slate-500">Date: {report?.generatedAt || new Date().toLocaleDateString()}</p>
            <p className="text-slate-500">Clinician: {currentUser.name}</p>
          </div>
        </div>

        {/* Demographics Block */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-4 gap-4 text-xs font-mono">
          <div><span className="text-slate-400 font-sans block">Patient Name</span> <strong>{patient.fullName}</strong></div>
          <div><span className="text-slate-400 font-sans block">Patient ID</span> <strong>{patient.customId}</strong></div>
          <div><span className="text-slate-400 font-sans block">Age / Sex</span> <strong>{patient.age}y / {patient.sex}</strong></div>
          <div><span className="text-slate-400 font-sans block">OA Status</span> <strong className="text-med-primary">{patient.oaStatus}</strong></div>
        </div>

        {/* Section 1: Radiograph & Contour */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-med-primary uppercase tracking-wider border-b border-slate-100 pb-1">
            Section 1: AI Anatomical Segmentation Overlay
          </h3>
          <div className="flex items-center gap-6 bg-med-pacs p-4 rounded-xl border border-slate-800 text-white">
            <img 
              src={analysis.imageUrls[0]} 
              alt="Medical Image" 
              className="w-48 h-48 object-cover rounded-lg border border-slate-700"
            />
            <div className="space-y-2 text-xs">
              <p className="font-bold text-med-secondary">Segmentation Metrics & Confidence:</p>
              <p>• Femoral Condyle: <strong className="text-emerald-400">{analysis.confidenceScores.femur}%</strong></p>
              <p>• Tibial Plateau: <strong className="text-emerald-400">{analysis.confidenceScores.tibia}%</strong></p>
              <p>• Medial Meniscus Body: <strong className="text-amber-400">{analysis.confidenceScores.medialMeniscus}%</strong></p>
              <p className="text-slate-400 pt-2">Imaging Modality: {analysis.modality} ({analysis.viewType} Projection)</p>
            </div>
          </div>
        </div>

        {/* Section 2: Measurements Table */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-med-primary uppercase tracking-wider border-b border-slate-100 pb-1">
            Section 2: Computed Anatomical Dimensions
          </h3>
          <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-100 font-semibold">
              <tr>
                <th className="p-2.5">Structure</th>
                <th className="p-2.5">Parameter</th>
                <th className="p-2.5 font-mono">Value (mm)</th>
                <th className="p-2.5">Reference Range</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              <tr>
                <td className="p-2.5 font-sans font-bold">Medial Meniscus</td>
                <td className="p-2.5 font-sans">Thickness (Midpoint)</td>
                <td className="p-2.5 font-bold text-amber-600">{analysis.measurements.meniscusThicknessMidpoint} mm</td>
                <td className="p-2.5 text-slate-500">4.50 - 6.20 mm</td>
              </tr>
              <tr>
                <td className="p-2.5 font-sans font-bold">Femur</td>
                <td className="p-2.5 font-sans">Condylar Width (ML)</td>
                <td className="p-2.5 font-bold text-med-primary">{analysis.measurements.femoralMLWidth} mm</td>
                <td className="p-2.5 text-slate-500">70.00 - 82.00 mm</td>
              </tr>
              <tr>
                <td className="p-2.5 font-sans font-bold">Tibia</td>
                <td className="p-2.5 font-sans">Plateau Width (ML)</td>
                <td className="p-2.5 font-bold text-med-secondary">{analysis.measurements.tibialMLWidth} mm</td>
                <td className="p-2.5 text-slate-500">66.00 - 78.00 mm</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 3: Implant Recommendations */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-med-primary uppercase tracking-wider border-b border-slate-100 pb-1">
            Section 3: Implant Size Recommendations
          </h3>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
            <p className="font-bold text-med-primary">Top Match Choice:</p>
            <p className="font-mono text-sm text-slate-800 font-bold">Stryker Triathlon TKA — Size 5 (Femoral ML: 76.50mm, Tibial ML: 72.00mm)</p>
            <p className="text-slate-600 pt-1">Compatibility Score: <strong>96.8% Fit Confidence</strong></p>
          </div>
        </div>

        {/* Disclaimer & Signature */}
        <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs">
          <div className="space-y-1 max-w-lg text-[10px] text-slate-400">
            <p className="font-bold text-slate-600">Clinical Disclaimer</p>
            <p>MedKnee AI outputs are decision-support aids for qualified medical personnel. Ultimate clinical responsibility remains with the attending physician.</p>
          </div>

          <div className="text-right border-t border-slate-400 pt-2 px-6">
            <p className="font-bold text-slate-800">{currentUser.name}</p>
            <p className="text-[10px] text-slate-400">Electronically Signed & Verified</p>
          </div>
        </div>
      </div>
    </div>
  );
};
