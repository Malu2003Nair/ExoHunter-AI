import React, { useState } from 'react';
import { PlanetStatus, PredictionResult, AgreementType, LightCurvePoint } from '../types';
import { CheckCircle, AlertTriangle, XCircle, HelpCircle, Activity, Globe, Info, Thermometer, Ruler, Sun, BarChart2, AlertOctagon, Save, PenTool, ThumbsUp, ThumbsDown, Minus, Clock, ScanEye, ShieldCheck } from 'lucide-react';

interface PredictionViewProps {
  result: PredictionResult;
  onSaveAnnotation: (note: string, agreement: AgreementType) => void;
}

const PredictionView: React.FC<PredictionViewProps> = ({ result, onSaveAnnotation }) => {
  const [newNote, setNewNote] = useState("");
  const [agreement, setAgreement] = useState<AgreementType>('Neutral');

  const handleSave = () => {
    if (newNote.trim()) {
      onSaveAnnotation(newNote, agreement);
      setNewNote("");
      setAgreement('Neutral');
    }
  };

  const getStatusColor = (status: PlanetStatus) => {
    switch (status) {
      case PlanetStatus.CONFIRMED: return 'text-emerald-400 border-emerald-500/50 bg-emerald-950/30';
      case PlanetStatus.CANDIDATE: return 'text-amber-400 border-amber-500/50 bg-amber-950/30';
      case PlanetStatus.FALSE_POSITIVE: return 'text-rose-400 border-rose-500/50 bg-rose-950/30';
      default: return 'text-slate-400 border-slate-500/50 bg-slate-950/30';
    }
  };

  const getStatusIcon = (status: PlanetStatus) => {
    switch (status) {
      case PlanetStatus.CONFIRMED: return <CheckCircle className="w-8 h-8" />;
      case PlanetStatus.CANDIDATE: return <HelpCircle className="w-8 h-8" />;
      case PlanetStatus.FALSE_POSITIVE: return <XCircle className="w-8 h-8" />;
      default: return <AlertTriangle className="w-8 h-8" />;
    }
  };

  const habitabilityColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };
  
  const scoreColorText = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  const renderBreakdownItem = (label: string, score: number, icon: React.ReactNode, description: string, delayClass: string) => (
    <div className={`flex flex-col gap-2 p-3 rounded-lg bg-slate-950/30 border border-slate-800/50 anim-slide-up ${delayClass}`}>
      <div className="flex justify-between items-center text-xs">
        <span className="flex items-center gap-1.5 font-bold text-slate-300">{icon} {label}</span>
        <span className={`font-mono ${scoreColorText(score)}`}>{score}</span>
      </div>
      
      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full ${habitabilityColor(score)}`} style={{ width: `${score}%` }} />
      </div>
      
      <p className="text-[10px] text-slate-500 leading-relaxed min-h-[2.5em]">
        {description}
      </p>
    </div>
  );

  const renderUncertaintyBadge = () => {
    const level = result.uncertaintyLevel;
    if (!level) return null;

    let styles = { bg: '', border: '', text: '', icon: null as React.ReactNode, label: '' };

    if (level === 'High') {
      styles = {
        bg: 'bg-rose-500/10',
        border: 'border-rose-500/20',
        text: 'text-rose-400',
        icon: <AlertOctagon className="w-4 h-4 animate-pulse" />,
        label: 'High Uncertainty'
      };
    } else if (level === 'Medium') {
      styles = {
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/20',
        text: 'text-amber-400',
        icon: <AlertTriangle className="w-4 h-4" />,
        label: 'Moderate Uncertainty'
      };
    } else { // Low
      styles = {
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
        text: 'text-emerald-400',
        icon: <ShieldCheck className="w-4 h-4" />,
        label: 'High Reliability'
      };
    }

    return (
        <div className={`absolute top-0 right-0 px-4 py-2.5 flex items-center gap-2 border-l border-b rounded-bl-2xl backdrop-blur-sm ${styles.bg} ${styles.border}`}>
           <div className={styles.text}>{styles.icon}</div>
           <span className={`text-xs font-bold uppercase tracking-wider ${styles.text}`}>{styles.label}</span>
        </div>
    );
  };

  // --- Light Curve SVG Component ---
  const LightCurveChart = ({ data }: { data: LightCurvePoint[] }) => {
    if (!data || data.length === 0) return null;

    // Calculate dimensions
    const width = 100;
    const height = 50;
    const padding = 5;

    // Determine Min/Max for scaling
    const minPhase = Math.min(...data.map(p => p.phase));
    const maxPhase = Math.max(...data.map(p => p.phase));
    const minFlux = Math.min(...data.map(p => p.flux));
    const maxFlux = Math.max(...data.map(p => p.flux));
    
    // Y-Scale needs some buffer so lines don't hit edge
    const yBuffer = (maxFlux - minFlux) * 0.2 || 0.001;
    const yMin = minFlux - yBuffer;
    const yMax = maxFlux + yBuffer;

    const xScale = (phase: number) => ((phase - minPhase) / (maxPhase - minPhase)) * (width - 2 * padding) + padding;
    const yScale = (flux: number) => height - (((flux - yMin) / (yMax - yMin)) * (height - 2 * padding) + padding);

    // Get color based on saliency (0 to 1)
    const getSaliencyColor = (saliency: number) => {
        // Interpolate between blue (low) and red (high)
        // This simulates a "Heatmap"
        if (saliency > 0.6) return "#f43f5e"; // Rose-500 (High importance)
        if (saliency > 0.3) return "#fbbf24"; // Amber-400 (Medium)
        return "#3b82f6"; // Blue-500 (Low/Baseline)
    };

    return (
        <div className="w-full bg-slate-950/80 rounded-xl border border-slate-800 p-4 relative overflow-hidden">
            {/* Grid Lines */}
            <div className="absolute inset-0 grid grid-cols-4 grid-rows-2 opacity-10 pointer-events-none">
                <div className="border-r border-b border-slate-500"></div>
                <div className="border-r border-b border-slate-500"></div>
                <div className="border-r border-b border-slate-500"></div>
                <div className="border-b border-slate-500"></div>
                <div className="border-r border-slate-500"></div>
                <div className="border-r border-slate-500"></div>
                <div className="border-r border-slate-500"></div>
            </div>

            <div className="flex justify-between items-center mb-2 relative z-10">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Activity className="w-3 h-3 text-cyan-400" />
                    Phase Folded Light Curve
                </h4>
                <div className="flex items-center gap-2 text-[10px] bg-slate-900/80 px-2 py-1 rounded border border-slate-800">
                   <div className="flex items-center gap-1">
                       <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                       <span className="text-slate-500">Baseline</span>
                   </div>
                   <div className="flex items-center gap-1">
                       <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                       <span className="text-rose-400 font-bold">High Attention</span>
                   </div>
                </div>
            </div>

            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32 overflow-visible relative z-10">
                 {/* Draw line segments to support gradient coloring */}
                 {data.map((point, i) => {
                     if (i === 0) return null;
                     const prev = data[i - 1];
                     return (
                         <line
                            key={i}
                            x1={xScale(prev.phase)}
                            y1={yScale(prev.flux)}
                            x2={xScale(point.phase)}
                            y2={yScale(point.flux)}
                            stroke={getSaliencyColor(point.saliency)}
                            strokeWidth="0.8"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                         />
                     );
                 })}
            </svg>
            
            <div className="flex justify-between text-[10px] text-slate-600 font-mono mt-1 relative z-10">
                <span>Phase: {minPhase.toFixed(1)}h</span>
                <span>0.0h (Transit Center)</span>
                <span>{maxPhase.toFixed(1)}h</span>
            </div>
            
            {/* Overlay Gradient for "Scanning" effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent -skew-x-12 animate-[shimmer_2s_infinite] pointer-events-none" />
        </div>
    );
  };

  return (
    <div 
        key={result.confidence + result.status} // Force re-render for animation
        className="glass-panel rounded-2xl border border-slate-700/50 overflow-hidden flex flex-col h-full anim-slide-up"
    >
      {/* Header Status */}
      <div className={`p-8 border-b ${getStatusColor(result.status)} flex items-center gap-6 relative overflow-hidden`}>
        {/* Uncertainty Watermark */}
        {renderUncertaintyBadge()}

        <div className="p-3 bg-white/5 rounded-full backdrop-blur-sm shadow-xl anim-zoom-in delay-100">
          {getStatusIcon(result.status)}
        </div>
        <div className="anim-slide-up delay-100 z-10">
          <div className="text-sm font-bold opacity-80 uppercase tracking-widest mb-1">Classification Result</div>
          <h2 className="text-3xl font-bold font-display">{result.status}</h2>
        </div>
        <div className="ml-auto text-right anim-slide-up delay-200 z-10">
          <div className="text-sm font-bold opacity-80 uppercase tracking-widest mb-1">Model Confidence</div>
          <div className="text-3xl font-mono font-bold">{result.confidence}%</div>
        </div>
      </div>

      <div className="p-8 flex-grow space-y-8 overflow-y-auto custom-scrollbar">
        
        {/* Physical Consistency Warning */}
        {result.physicalConsistencyMessage && (
            <div className="p-4 rounded-xl bg-orange-950/20 border border-orange-500/30 flex gap-3 animate-in fade-in slide-in-from-left-4">
                 <Activity className="w-5 h-5 text-orange-400 flex-shrink-0" />
                 <div>
                    <h4 className="text-sm font-bold text-orange-300 uppercase mb-1">Astrophysical Note</h4>
                    <p className="text-sm text-orange-200/80">{result.physicalConsistencyMessage}</p>
                 </div>
            </div>
        )}

        {/* --- LIGHT CURVE VISUALIZATION --- */}
        {result.lightCurveData && (
            <div className="anim-slide-up delay-300 space-y-2">
                 <div className="flex items-center justify-between">
                     <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                         <ScanEye className="w-4 h-4 text-rose-400" />
                         Feature Attribution (Saliency Map)
                     </h3>
                     <span className="text-[10px] text-slate-500 font-mono">ID: {result.similarKeplerObject || 'Simulated'}</span>
                 </div>
                 <LightCurveChart data={result.lightCurveData} />
                 <p className="text-[10px] text-slate-500 italic">
                     * Visualizing model attention. Red segments indicate high contribution to the classification (e.g., transit depth, ingress/egress shape).
                 </p>
            </div>
        )}

        {/* Feature Importance Chart (Explainability) */}
        {result.featureImportance && (
             <div className="anim-slide-up delay-300">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-4">
                    <BarChart2 className="w-4 h-4 text-cyan-400" />
                    Scalar Feature Importance
                </h3>
                <div className="space-y-3 bg-slate-900/30 p-4 rounded-xl border border-slate-800">
                    {Object.entries(result.featureImportance).map(([key, value], idx) => (
                        <div key={key} className="flex items-center gap-4">
                             <div className="w-24 text-xs text-slate-400 text-right font-medium capitalize truncate">
                                 {key.replace(/([A-Z])/g, ' $1').trim()}
                             </div>
                             <div className="flex-grow h-2 bg-slate-800 rounded-full overflow-hidden">
                                 <div 
                                    className="h-full bg-cyan-500/70 rounded-full" 
                                    style={{ width: `${value}%`, transitionDelay: `${idx * 100}ms` }} 
                                 />
                             </div>
                             <div className="w-8 text-xs text-slate-500 font-mono text-right">{value}</div>
                        </div>
                    ))}
                    <p className="text-[10px] text-slate-500 text-center mt-2 italic">
                        * Estimated contribution of each parameter to the final classification
                    </p>
                </div>
             </div>
        )}

        {/* Habitability Section */}
        {result.habitabilityScore !== undefined && (
          <div className="space-y-4">
            <div className="flex justify-between items-end anim-slide-up delay-200">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-400" />
                Habitability Index
              </h3>
              <span className={`font-mono text-xl font-bold ${scoreColorText(result.habitabilityScore)}`}>{result.habitabilityScore}/100</span>
            </div>
            
            {/* Main Bar */}
            <div className="h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700 anim-slide-up delay-300">
              <div 
                className={`h-full ${habitabilityColor(result.habitabilityScore)} transition-all duration-1000 ease-out`}
                style={{ width: `${result.habitabilityScore}%` }}
              />
            </div>

            {/* Detailed Breakdown */}
            {result.habitabilityBreakdown && (
                <div className="mt-4 bg-slate-900/30 rounded-xl border border-slate-700/30 p-4 anim-fade-in delay-300">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                        {renderBreakdownItem(
                            'Insolation Flux', 
                            result.habitabilityBreakdown.fluxScore, 
                            <Sun className="w-3 h-3 text-amber-400" />, 
                            "Solar energy received relative to Earth. Critical for liquid water.",
                            "delay-300"
                        )}
                        {renderBreakdownItem(
                            'Planetary Radius', 
                            result.habitabilityBreakdown.radiusScore, 
                            <Ruler className="w-3 h-3 text-cyan-400" />, 
                            "Determines surface gravity and likelihood of being rocky vs gaseous.",
                            "delay-400"
                        )}
                        {renderBreakdownItem(
                            'Equilibrium Temp', 
                            result.habitabilityBreakdown.tempScore, 
                            <Thermometer className="w-3 h-3 text-rose-400" />, 
                            "Surface temperature excluding greenhouse effects.",
                            "delay-500"
                        )}
                    </div>
                    
                    {/* Overall Explanation from AI */}
                    <div className="flex gap-3 items-start p-3 bg-blue-950/10 rounded-lg border border-blue-900/20">
                        <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-blue-200/80 italic leading-relaxed">
                             "{result.habitabilityBreakdown.explanation}"
                        </p>
                    </div>
                </div>
            )}
          </div>
        )}

        {/* Reasoning Grid */}
        <div className="anim-slide-up delay-500">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-purple-400" />
            AI Reasoning
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {result.reasoning.map((reason, idx) => (
              <div 
                key={idx} 
                className="flex items-start gap-3 p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800/60 transition-colors anim-slide-up"
                style={{ animationDelay: `${600 + (idx * 150)}ms` }}
              >
                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                <p className="text-slate-300 text-sm leading-relaxed">{reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Expert Annotation Section - ENHANCED */}
        <div className="anim-slide-up delay-700 border-t border-slate-800 pt-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-emerald-400" />
                    Expert Annotations
                </h3>
                <span className="text-[10px] text-slate-500 bg-slate-900 px-2 py-1 rounded-full border border-slate-800">
                    {result.annotations?.length || 0} Notes
                </span>
            </div>

            {/* List of Annotations */}
            {result.annotations && result.annotations.length > 0 && (
                <div className="space-y-3 mb-6">
                    {result.annotations.map((note) => (
                        <div key={note.id} className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl relative animate-in fade-in slide-in-from-bottom-2">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                                        ${note.agreement === 'Agree' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30' : 
                                          note.agreement === 'Disagree' ? 'bg-rose-950/40 text-rose-400 border-rose-500/30' : 
                                          'bg-slate-800 text-slate-400 border-slate-600'}`}>
                                        {note.agreement === 'Agree' && <ThumbsUp className="w-3 h-3" />}
                                        {note.agreement === 'Disagree' && <ThumbsDown className="w-3 h-3" />}
                                        {note.agreement === 'Neutral' && <Minus className="w-3 h-3" />}
                                        {note.agreement}
                                    </div>
                                    <span className="text-slate-500 text-xs">Expert User</span>
                                </div>
                                <div className="flex items-center gap-1 text-[10px] text-slate-600">
                                    <Clock className="w-3 h-3" />
                                    {new Date(note.timestamp).toLocaleDateString()}
                                </div>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed">{note.text}</p>
                        </div>
                    ))}
                </div>
            )}
            
            {/* Input Form */}
            <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-4">
                <textarea 
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add expert analysis note..."
                    className="w-full bg-slate-950/50 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 min-h-[80px] mb-3"
                />
                
                <div className="flex flex-col sm:flex-row justify-between gap-3">
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setAgreement('Agree')}
                            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all border
                                ${agreement === 'Agree' 
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]' 
                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-emerald-950/30 hover:text-emerald-400 hover:border-emerald-500/30'}`}
                        >
                            <ThumbsUp className="w-3 h-3" /> Agree
                        </button>
                        <button 
                            onClick={() => setAgreement('Disagree')}
                            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all border
                                ${agreement === 'Disagree' 
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.2)]' 
                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-rose-950/30 hover:text-rose-400 hover:border-rose-500/30'}`}
                        >
                            <ThumbsDown className="w-3 h-3" /> Disagree
                        </button>
                        <button 
                            onClick={() => setAgreement('Neutral')}
                            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all border
                                ${agreement === 'Neutral' 
                                ? 'bg-slate-600/30 text-white border-slate-500 shadow-[0_0_10px_rgba(148,163,184,0.2)]' 
                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-white'}`}
                        >
                            <Minus className="w-3 h-3" /> Ambiguous
                        </button>
                    </div>

                    <button 
                        onClick={handleSave}
                        disabled={!newNote.trim()}
                        className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-wider shadow-lg flex items-center justify-center gap-2"
                    >
                        <Save className="w-4 h-4" /> Save Note
                    </button>
                </div>
            </div>
        </div>

        {/* Similar Object */}
        {result.similarKeplerObject && (
          <div className="anim-slide-up delay-700 mt-4">
            <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-900/30 flex items-center gap-4">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                <Info className="w-5 h-5" />
                </div>
                <div>
                <div className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-0.5">Reference Object</div>
                <div className="text-lg font-display font-medium text-blue-100">
                    Similar to <span className="text-white font-bold border-b border-blue-500/30">{result.similarKeplerObject}</span>
                </div>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PredictionView;