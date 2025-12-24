import React, { useState, useEffect } from 'react';
import { PlanetParameters } from '../types';
import { RotateCcw, Search, Activity, Ruler, Thermometer, Clock, HelpCircle, X, BookOpen, Orbit, Scale, Sparkles, AlertOctagon, Sliders, Hash } from 'lucide-react';

interface AnalysisFormProps {
  initialValues?: PlanetParameters;
  onSubmit: (params: PlanetParameters, focus: string) => void;
  isAnalyzing: boolean;
}

const DEFAULT_PARAMS: PlanetParameters = {
  lightCurveId: "",
  orbitalPeriod: 365,
  transitDuration: 5,
  transitDepth: 100,
  planetRadius: 1,
  equilibriumTemp: 288,
  stellarRadius: 1,
  stellarMass: 1,
  orbitSemiMajorAxis: 1
};

const CRITICAL_FIELDS = ['planetRadius', 'equilibriumTemp', 'orbitSemiMajorAxis'];

const GUIDE_CONTENT = [
    { 
        title: "Planetary Radius", 
        icon: Ruler,
        desc: "The size of the planet compared to Earth (R⊕). Radii between 0.8 and 1.6 R⊕ often indicate rocky worlds with solid surfaces, while larger radii (> 2.5 R⊕) typically suggest gaseous 'Mini-Neptunes' or gas giants." 
    },
    { 
        title: "Equilibrium Temperature", 
        icon: Thermometer,
        desc: "The theoretical average surface temperature (Kelvin). For Earth-like life, we look for the 'Habitable Zone' (roughly 200K - 320K) where liquid water could exist given the right atmosphere." 
    },
    { 
        title: "Orbital Period", 
        icon: Clock,
        desc: "The time it takes to complete one orbit (days). A short period implies the planet is very close to its star. For cooler red dwarf stars, a short period (10-20 days) can still be in the habitable zone." 
    },
    { 
        title: "Transit Depth", 
        icon: Activity,
        desc: "The fraction of starlight blocked during an eclipse (Parts Per Million). This is the raw signal used to calculate planet size. Deeper transits = larger planets relative to the star." 
    },
    {
        title: "Transit Duration",
        icon: Clock,
        desc: "The duration of the eclipse (Hours). This helps confirm the orbit is Keplerian. Anomalously long or short durations can indicate False Positives like background eclipsing binaries."
    },
    {
        title: "Semi-Major Axis",
        icon: Orbit,
        desc: "The average distance from the star (AU). 1 AU is the Earth-Sun distance. This parameter defines the orbital scale and directly impacts the thermal environment."
    },
    {
        title: "Stellar Radius",
        icon: Ruler,
        desc: "The radius of the host star (Solar Radii). Since we measure planet size relative to the star (via transit depth), knowing the star's actual size is critical for accurate planet sizing."
    },
    {
        title: "Stellar Mass",
        icon: Scale,
        desc: "The mass of the host star (Solar Mass). This determines the star's gravitational pull and luminosity, affecting both the planet's orbital mechanics and its habitable zone boundaries."
    }
];

const AnalysisForm: React.FC<AnalysisFormProps> = ({ initialValues, onSubmit, isAnalyzing }) => {
  const [params, setParams] = useState<PlanetParameters>(DEFAULT_PARAMS);
  const [showGuide, setShowGuide] = useState(false);
  const [focus, setFocus] = useState<string>("Balanced");
  const [keplerWarning, setKeplerWarning] = useState<string | null>(null);

  useEffect(() => {
    if (initialValues) {
      setParams(initialValues);
    }
  }, [initialValues]);

  // Real-time Kepler's Third Law Constraint Check
  // P^2 ~ a^3 / M (years, AU, solar masses)
  // P_days = 365.25 * sqrt(a^3 / M)
  useEffect(() => {
    const { orbitalPeriod, orbitSemiMajorAxis, stellarMass } = params;
    if (orbitalPeriod > 0 && orbitSemiMajorAxis > 0 && stellarMass > 0) {
        const calculatedPeriod = 365.25 * Math.sqrt(Math.pow(orbitSemiMajorAxis, 3) / stellarMass);
        const difference = Math.abs(calculatedPeriod - orbitalPeriod);
        const percentageDiff = (difference / orbitalPeriod) * 100;

        // If deviation is > 20%, flag it
        if (percentageDiff > 20) {
            setKeplerWarning(`Physical Inconsistency: Calculated period for this distance/mass is ~${calculatedPeriod.toFixed(1)} days, but input is ${orbitalPeriod} days.`);
        } else {
            setKeplerWarning(null);
        }
    }
  }, [params.orbitalPeriod, params.orbitSemiMajorAxis, params.stellarMass]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({
      ...prev,
      [name]: name === 'lightCurveId' ? value : (parseFloat(value) || 0)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(params, focus);
  };

  const handleRandomize = () => {
     setParams({
        lightCurveId: `KIC-${Math.floor(Math.random() * 9000000) + 1000000}`,
        orbitalPeriod: parseFloat((Math.random() * 400 + 1).toFixed(2)),
        transitDuration: parseFloat((Math.random() * 10 + 1).toFixed(2)),
        transitDepth: parseFloat((Math.random() * 2000 + 50).toFixed(0)),
        planetRadius: parseFloat((Math.random() * 12 + 0.5).toFixed(2)),
        equilibriumTemp: parseFloat((Math.random() * 1500 + 200).toFixed(0)),
        stellarRadius: parseFloat((Math.random() * 1.5 + 0.5).toFixed(2)),
        stellarMass: parseFloat((Math.random() * 1.5 + 0.5).toFixed(2)),
        orbitSemiMajorAxis: parseFloat((Math.random() * 1.5 + 0.05).toFixed(3))
     });
  };

  const InputGroup = ({ label, name, icon: Icon, unit, type = "number" }: any) => {
    const isCritical = CRITICAL_FIELDS.includes(name);
    
    return (
        <div className="relative group">
        <label className="flex items-center justify-between text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">
            {label}
            {isCritical && (
                <span className="flex items-center gap-1 text-[9px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)] transition-all group-hover:shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                    <Sparkles className="w-2.5 h-2.5" />
                    Key Factor
                </span>
            )}
        </label>
        <div className="relative">
            <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors
                ${isCritical ? 'text-emerald-500/70 group-focus-within:text-emerald-400' : 'text-slate-500 group-focus-within:text-cyan-400'}`}>
            <Icon className="w-4 h-4" />
            </div>
            <input
            type={type}
            step="any"
            name={name}
            value={params[name as keyof PlanetParameters]}
            onChange={handleChange}
            placeholder={name === 'lightCurveId' ? 'e.g. KIC-8462852' : ''}
            className={`block w-full pl-10 pr-12 py-2.5 bg-slate-900/50 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all font-mono text-sm
                ${isCritical 
                    ? 'border border-emerald-500/20 focus:border-emerald-500/50 focus:ring-emerald-500/20 bg-emerald-950/10' 
                    : 'border border-slate-700 focus:ring-cyan-500/50 focus:border-cyan-500/50'
                }`}
            />
            {unit && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-slate-600 text-xs">{unit}</span>
                </div>
            )}
        </div>
        </div>
    );
  };

  return (
    <>
        <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-2xl border border-slate-700/50 flex flex-col h-full relative">
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-700/50">
            <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2 font-display">
                <Search className="w-5 h-5" />
                Parameter Analysis
            </h2>
            <div className="flex items-center gap-2">
                <button 
                    type="button" 
                    onClick={handleRandomize}
                    className="text-xs flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors bg-slate-800/50 hover:bg-slate-700/50 px-3 py-1.5 rounded-full border border-slate-700"
                >
                    <RotateCcw className="w-3 h-3" />
                    Random
                </button>
                <button 
                    type="button"
                    onClick={() => setShowGuide(true)}
                    className="p-1.5 text-slate-400 hover:text-cyan-400 transition-colors hover:bg-cyan-950/30 rounded-full"
                    title="What do these mean?"
                >
                    <HelpCircle className="w-5 h-5" />
                </button>
            </div>
        </div>

        {keplerWarning && (
            <div className="mb-4 p-3 bg-amber-950/40 border border-amber-500/30 rounded-lg flex items-start gap-3 text-amber-200 animate-in slide-in-from-top-2">
                <AlertOctagon className="w-5 h-5 flex-shrink-0 text-amber-500" />
                <div className="text-xs leading-relaxed">
                    <span className="font-bold block mb-0.5">Astrophysical Constraint Warning</span>
                    {keplerWarning}
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6 flex-grow">
            <div className="md:col-span-2">
                 <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Hash className="w-3 h-3" />
                    Identification
                 </h3>
                 <InputGroup label="Light Curve ID" name="lightCurveId" icon={Hash} type="text" />
            </div>

            <div className="space-y-6">
                <h3 className="text-xs font-bold text-cyan-500 uppercase tracking-widest mb-4">Planetary Properties</h3>
                <InputGroup label="Planet Radius" name="planetRadius" icon={Ruler} unit="R⊕" />
                <InputGroup label="Orbital Period" name="orbitalPeriod" icon={Clock} unit="Days" />
                <InputGroup label="Transit Duration" name="transitDuration" icon={Clock} unit="Hrs" />
                <InputGroup label="Transit Depth" name="transitDepth" icon={Activity} unit="PPM" />
            </div>
            
            <div className="space-y-6">
                <h3 className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-4">Stellar Context</h3>
                <InputGroup label="Equilibrium Temp" name="equilibriumTemp" icon={Thermometer} unit="K" />
                <InputGroup label="Semi-Major Axis" name="orbitSemiMajorAxis" icon={Orbit} unit="AU" />
                <InputGroup label="Stellar Radius" name="stellarRadius" icon={Ruler} unit="R☉" />
                <InputGroup label="Stellar Mass" name="stellarMass" icon={Scale} unit="M☉" />
            </div>
        </div>
        
        <div className="mt-6 pt-4 border-t border-slate-800">
             <div className="flex items-center justify-between mb-3">
                 <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <Sliders className="w-4 h-4" />
                     Analysis Focus
                 </label>
                 <span className="text-[10px] text-slate-500">Adjust model weights</span>
             </div>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['Balanced', 'Transit Signals', 'Orbital Dynamics', 'Habitability'].map((f) => (
                    <button
                        key={f}
                        type="button"
                        onClick={() => setFocus(f)}
                        className={`px-2 py-2 rounded-lg text-xs font-medium border transition-all
                            ${focus === f 
                                ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.2)]' 
                                : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                            }`}
                    >
                        {f}
                    </button>
                ))}
             </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700/50">
            <button
            type="submit"
            disabled={isAnalyzing}
            className={`w-full py-4 rounded-xl font-bold text-lg tracking-wide transition-all shadow-lg shadow-cyan-900/20
                ${isAnalyzing 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white hover:scale-[1.02] active:scale-[0.98]'
                }`}
            >
            {isAnalyzing ? (
                <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing Telemetry...
                </span>
            ) : (
                'Analyze Exoplanet Candidate'
            )}
            </button>
        </div>
        </form>

        {/* Parameter Guide Modal */}
        {showGuide && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm anim-fade-in">
                <div 
                    className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl relative anim-zoom-in flex flex-col max-h-[85vh]"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between p-6 border-b border-slate-800">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2 font-display">
                            <BookOpen className="w-5 h-5 text-cyan-400" />
                            Parameter Guide
                        </h3>
                        <button 
                            onClick={() => setShowGuide(false)} 
                            className="text-slate-500 hover:text-white transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                    
                    <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
                        {GUIDE_CONTENT.map((item, idx) => (
                            <div key={idx} className="flex gap-4">
                                <div className="flex-shrink-0 mt-1">
                                    <div className="p-2 bg-slate-800 rounded-lg text-cyan-400 border border-slate-700">
                                        <item.icon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide mb-1">
                                        {item.title}
                                    </h4>
                                    <p className="text-sm text-slate-400 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                        
                        <div className="p-4 bg-cyan-950/20 border border-cyan-900/30 rounded-xl mt-4">
                            <p className="text-xs text-cyan-200/80 italic text-center">
                                "Accurate classification requires balancing all these factors. A planet might be the right size, but if it's too hot, it's not habitable."
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </>
  );
};

export default AnalysisForm;