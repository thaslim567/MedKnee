import React, { useState, useRef } from 'react';
import { 
  ZoomIn, ZoomOut, RotateCcw, Sun, Contrast, Eye, EyeOff, 
  Edit3, Check, RefreshCw, Ruler, Layers, Move
} from 'lucide-react';
import { SegmentationPolygon, MeasurementResult } from '../../types';

interface PacsViewerProps {
  imageUrl: string;
  polygons: SegmentationPolygon[];
  measurements: MeasurementResult;
  onUpdatePolygons?: (polygons: SegmentationPolygon[]) => void;
  confidenceScores: {
    femur: number;
    tibia: number;
    medialMeniscus: number;
  };
}

export const PacsViewer: React.FC<PacsViewerProps> = ({
  imageUrl,
  polygons: initialPolygons,
  measurements,
  onUpdatePolygons,
  confidenceScores,
}) => {
  const [polygons, setPolygons] = useState<SegmentationPolygon[]>(initialPolygons);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [invert, setInvert] = useState<boolean>(false);

  // View Mode: Original MRI, Segmented MRI, Side-by-Side
  const [viewMode, setViewMode] = useState<'original' | 'segmented' | 'sideBySide'>('segmented');

  // Overlay toggles
  const [showFemur, setShowFemur] = useState(true);
  const [showTibia, setShowTibia] = useState(true);
  const [showMeniscus, setShowMeniscus] = useState(true);
  const [showMeasurements, setShowMeasurements] = useState(true);

  // Edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [activePoint, setActivePoint] = useState<{ polyId: string; pointIdx: number } | null>(null);
  const isDraggingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle zooming
  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.min(Math.max(0.5, prev + delta), 3.0));
  };

  // Reset controls
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setBrightness(100);
    setContrast(100);
    setInvert(false);
  };

  // Node dragging for manual segmentation correction
  const handleMouseDownNode = (e: React.MouseEvent, polyId: string, pointIdx: number) => {
    e.stopPropagation();
    if (!isEditing) return;
    setActivePoint({ polyId, pointIdx });
    isDraggingRef.current = true;
  };

  const handleMouseMoveContainer = (e: React.MouseEvent) => {
    if (!isEditing || !isDraggingRef.current || !activePoint || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    // Calculate position relative to container, taking zoom & pan into account
    const rawX = (e.clientX - rect.left - pan.x) / zoom;
    const rawY = (e.clientY - rect.top - pan.y) / zoom;

    setPolygons((prev) =>
      prev.map((poly) => {
        if (poly.id !== activePoint.polyId) return poly;
        const newPoints = [...poly.points];
        newPoints[activePoint.pointIdx] = { x: Math.round(rawX), y: Math.round(rawY) };
        return { ...poly, points: newPoints };
      })
    );
  };

  const handleMouseUpContainer = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setActivePoint(null);
      if (onUpdatePolygons) {
        onUpdatePolygons(polygons);
      }
    }
  };

  // Convert polygon points to SVG path / points string
  const getPointsString = (points: { x: number; y: number }[]) => {
    return points.map((p) => `${p.x},${p.y}`).join(' ');
  };

  return (
    <div className="flex flex-col h-full bg-med-pacs rounded-xl overflow-hidden shadow-2xl border border-slate-800">
      {/* PACS Toolbar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 select-none text-white text-xs">
        {/* Left: Viewport Controls & View Mode Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-lg border border-slate-800">
            <button 
              onClick={() => handleZoom(0.2)} 
              className="p-1.5 hover:bg-slate-800 rounded transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4 text-slate-300" />
            </button>
            <button 
              onClick={() => handleZoom(-0.2)} 
              className="p-1.5 hover:bg-slate-800 rounded transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4 text-slate-300" />
            </button>
            <button 
              onClick={handleReset} 
              className="p-1.5 hover:bg-slate-800 rounded transition-colors"
              title="Reset Viewport"
            >
              <RotateCcw className="w-4 h-4 text-slate-300" />
            </button>
            <span className="text-[11px] font-mono text-slate-400 px-2 border-l border-slate-800">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          {/* View Mode Switches: Original MRI | Segmented MRI | Side-by-Side */}
          <div className="flex items-center p-1 bg-slate-950/80 rounded-lg border border-slate-800 font-semibold text-[11px]">
            <button
              onClick={() => setViewMode('original')}
              className={`px-2.5 py-1 rounded transition-colors ${
                viewMode === 'original' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Original MRI
            </button>
            <button
              onClick={() => setViewMode('segmented')}
              className={`px-2.5 py-1 rounded transition-colors ${
                viewMode === 'segmented' ? 'bg-med-primary text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Segmented MRI
            </button>
            <button
              onClick={() => setViewMode('sideBySide')}
              className={`px-2.5 py-1 rounded transition-colors ${
                viewMode === 'sideBySide' ? 'bg-med-secondary text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Side-by-Side
            </button>
          </div>
        </div>

        {/* Center: Image Processing Tools */}
        <div className="flex items-center gap-4 bg-slate-950/60 px-3 py-1 rounded-lg border border-slate-800">
          <div className="flex items-center gap-2">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <input 
              type="range" 
              min="50" 
              max="150" 
              value={brightness} 
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-20 accent-med-secondary h-1 bg-slate-700 rounded cursor-pointer"
              title="Brightness"
            />
          </div>

          <div className="flex items-center gap-2">
            <Contrast className="w-3.5 h-3.5 text-blue-400" />
            <input 
              type="range" 
              min="50" 
              max="150" 
              value={contrast} 
              onChange={(e) => setContrast(Number(e.target.value))}
              className="w-20 accent-med-secondary h-1 bg-slate-700 rounded cursor-pointer"
              title="Contrast"
            />
          </div>

          <button 
            onClick={() => setInvert(!invert)}
            className={`px-2 py-1 rounded font-mono text-[10px] uppercase font-bold transition-colors ${
              invert ? 'bg-med-accent text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Invert
          </button>
        </div>

        {/* Right: Structure Layer Toggles */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowFemur(!showFemur)}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 transition-colors font-medium ${
              showFemur ? 'bg-[#0F9B8E]/20 text-[#0F9B8E] border border-[#0F9B8E]/40' : 'bg-slate-800 text-slate-500'
            }`}
          >
            {showFemur ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Femur ({confidenceScores.femur}%)
          </button>

          <button 
            onClick={() => setShowTibia(!showTibia)}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 transition-colors font-medium ${
              showTibia ? 'bg-[#2E6DA4]/20 text-[#2E6DA4] border border-[#2E6DA4]/40' : 'bg-slate-800 text-slate-500'
            }`}
          >
            {showTibia ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Tibia ({confidenceScores.tibia}%)
          </button>

          <button 
            onClick={() => setShowMeniscus(!showMeniscus)}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 transition-colors font-medium ${
              showMeniscus ? 'bg-[#F5A623]/20 text-[#F5A623] border border-[#F5A623]/40' : 'bg-slate-800 text-slate-500'
            }`}
          >
            {showMeniscus ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Meniscus ({confidenceScores.medialMeniscus}%)
          </button>

          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`px-3 py-1 rounded-md flex items-center gap-1.5 font-semibold transition-all ${
              isEditing ? 'bg-med-accent text-slate-950 shadow-md' : 'bg-slate-800 text-white hover:bg-slate-700'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            {isEditing ? 'Done Editing' : 'Edit Segmentation'}
          </button>
        </div>
      </div>

      {/* Main PACS Canvas Display Area */}
      <div 
        ref={containerRef}
        onMouseMove={handleMouseMoveContainer}
        onMouseUp={handleMouseUpContainer}
        className="relative flex-1 overflow-hidden flex items-center justify-center pacs-canvas-grid min-h-[480px] cursor-crosshair select-none"
      >
        {/* Low Confidence Warning Banner */}
        {confidenceScores.medialMeniscus < 90 && (
          <div className="absolute top-4 left-4 z-20 bg-amber-500/90 text-slate-950 px-3 py-1.5 rounded-lg font-medium text-xs flex items-center gap-2 backdrop-blur-xs shadow-lg border border-amber-300">
            <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping" />
            <span>Low confidence segmentation warning (&lt; 90%). Manual verification suggested.</span>
          </div>
        )}

        {/* Viewport Info & Hugging Face Model Badge Overlay */}
        <div className="absolute top-4 right-4 z-20 bg-slate-900/90 text-slate-300 px-3.5 py-2.5 rounded-xl font-mono text-[11px] space-y-1 border border-slate-700 backdrop-blur-md shadow-lg pointer-events-none">
          <div className="flex items-center gap-1.5 font-bold text-med-secondary">
            <Layers className="w-3.5 h-3.5 text-med-accent" />
            <span>MODEL: Krithika1409/knee-mask2former</span>
          </div>
          <p className="text-slate-400">Architecture: Mask2Former Pixel-to-Pixel</p>
          <p className="text-emerald-400 font-semibold">Detected: Femur, Tibia, Medial Meniscus</p>
          <p className="text-[10px] text-slate-500">DICOM Window: W:400 L:200 • 0.143 mm/px</p>
        </div>

        {/* Side-by-Side Mode Container vs Single Viewport Container */}
        {viewMode === 'sideBySide' ? (
          <div className="grid grid-cols-2 gap-4 w-full h-full p-4 overflow-hidden">
            {/* Panel 1: Original Raw MRI */}
            <div className="relative border border-slate-800 rounded-xl overflow-hidden bg-slate-950 flex flex-col items-center justify-center p-2">
              <span className="absolute top-2 left-2 bg-slate-900/90 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded border border-slate-700 font-bold z-10">
                1. Original MRI (Raw Scan)
              </span>
              <img 
                src={imageUrl} 
                alt="Original MRI" 
                className="max-h-[420px] w-auto rounded shadow-inner block"
                style={{
                  filter: `brightness(${brightness}%) contrast(${contrast}%) ${invert ? 'invert(1)' : ''}`
                }}
              />
            </div>

            {/* Panel 2: Segmented MRI (Mask2Former Overlay) */}
            <div className="relative border border-med-primary/40 rounded-xl overflow-hidden bg-slate-950 flex flex-col items-center justify-center p-2">
              <span className="absolute top-2 left-2 bg-med-primary text-white text-[10px] font-mono px-2 py-0.5 rounded font-bold z-10">
                2. Segmented MRI (Mask2Former Mask)
              </span>
              <div 
                className="relative"
                style={{
                  filter: `brightness(${brightness}%) contrast(${contrast}%) ${invert ? 'invert(1)' : ''}`
                }}
              >
                <img 
                  src={imageUrl} 
                  alt="Segmented MRI" 
                  className="max-h-[420px] w-auto rounded shadow-inner block"
                />
                <svg className="absolute inset-0 w-full h-full">
                  {polygons.map((poly) => {
                    if (poly.label === 'Femur' && !showFemur) return null;
                    if (poly.label === 'Tibia' && !showTibia) return null;
                    if (poly.label === 'Medial Meniscus' && !showMeniscus) return null;

                    return (
                      <polygon
                        key={poly.id}
                        points={getPointsString(poly.points)}
                        fill={poly.color}
                        fillOpacity={0.35}
                        stroke={poly.color}
                        strokeWidth="2.5"
                      />
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>
        ) : (
          /* Single Viewport Container (Original MRI or Segmented MRI) */
          <div 
            className="relative transition-transform duration-75 origin-center"
            style={{
              transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
              filter: `brightness(${brightness}%) contrast(${contrast}%) ${invert ? 'invert(1)' : ''}`
            }}
          >
            {/* Base Knee Medical Image */}
            <img 
              src={imageUrl} 
              alt="Knee Radiograph" 
              className="max-w-[650px] h-auto rounded shadow-inner block"
              draggable={false}
            />

            {/* SVG Overlay layer rendered ONLY if viewMode is 'segmented' */}
            {viewMode === 'segmented' && (
              <svg className="absolute inset-0 w-full h-full pointer-events-auto">
                {/* Render Segmentation Polygons */}
                {polygons.map((poly) => {
                  if (poly.label === 'Femur' && !showFemur) return null;
                  if (poly.label === 'Tibia' && !showTibia) return null;
                  if (poly.label === 'Medial Meniscus' && !showMeniscus) return null;

                  return (
                    <g key={poly.id}>
                      {/* Filled polygon mask */}
                      <polygon
                        points={getPointsString(poly.points)}
                        fill={poly.color}
                        fillOpacity={isEditing ? 0.35 : 0.25}
                        stroke={poly.color}
                        strokeWidth="2.5"
                        strokeDasharray={isEditing ? "4 2" : "none"}
                        className="transition-all"
                      />

                      {/* Render Editable Handle Nodes if in Editing Mode */}
                      {isEditing && poly.points.map((pt, idx) => (
                        <circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r="5.5"
                          fill="#FFFFFF"
                          stroke={poly.color}
                          strokeWidth="2.5"
                          className="cursor-grab active:cursor-grabbing hover:scale-150 transition-transform"
                          onMouseDown={(e) => handleMouseDownNode(e, poly.id, idx)}
                        />
                      ))}
                    </g>
                  );
                })}

                {/* Measurement Annotations Overlay */}
                {showMeasurements && (
                  <g className="font-mono text-[11px] font-bold">
                    {/* Femoral ML Width Line */}
                    <line x1="170" y1="280" x2="430" y2="280" stroke="#0F9B8E" strokeWidth="2" strokeDasharray="3 3" />
                    <rect x="270" y="265" width="80" height="20" rx="4" fill="#0D1117" opacity="0.85" stroke="#0F9B8E" />
                    <text x="310" y="279" fill="#0F9B8E" textAnchor="middle">
                      {measurements.femoralMLWidth} mm
                    </text>

                    {/* Tibial ML Width Line */}
                    <line x1="160" y1="350" x2="440" y2="350" stroke="#2E6DA4" strokeWidth="2" strokeDasharray="3 3" />
                    <rect x="270" y="340" width="80" height="20" rx="4" fill="#0D1117" opacity="0.85" stroke="#2E6DA4" />
                    <text x="310" y="354" fill="#2E6DA4" textAnchor="middle">
                      {measurements.tibialMLWidth} mm
                    </text>

                    {/* Meniscus Thickness Marker */}
                    <line x1="205" y1="310" x2="205" y2="335" stroke="#F5A623" strokeWidth="2" />
                    <circle cx="205" cy="310" r="3" fill="#F5A623" />
                    <circle cx="205" cy="335" r="3" fill="#F5A623" />
                    <rect x="215" y="312" width="70" height="18" rx="3" fill="#0D1117" opacity="0.85" stroke="#F5A623" />
                    <text x="250" y="325" fill="#F5A623" textAnchor="middle">
                      {measurements.meniscusThicknessMidpoint} mm
                    </text>
                  </g>
                )}
              </svg>
            )}
          </div>
        )}

        {/* Bottom Annotation Legend */}
        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-4 bg-slate-900/90 px-4 py-2 rounded-xl border border-slate-800 text-xs font-medium text-slate-300 backdrop-blur-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#0F9B8E]" />
            <span>Femoral Region</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#2E6DA4]" />
            <span>Tibial Plateau</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#F5A623]" />
            <span>Medial Meniscus</span>
          </div>
        </div>
      </div>
    </div>
  );
};
