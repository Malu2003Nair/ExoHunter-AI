import React, { useState } from 'react';
import StarBackground from './components/StarBackground';
import AnalysisForm from './components/AnalysisForm';
import PredictionView from './components/PredictionView';
import DatasetTable from './components/DatasetTable';
import RecentHistory, { HistoryItem } from './components/RecentHistory';
import { analyzePlanetData } from './services/geminiService';
import { PlanetParameters, PredictionResult, DatasetItem, AgreementType, ExpertAnnotation } from './types';
import { Rocket, Github, Radar } from 'lucide-react';

export default function App() {
  const [selectedParams, setSelectedParams] = useState<PlanetParameters | undefined>(undefined);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const handleAnalysis = async (params: PlanetParameters, focus: string) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      // Small artificial delay to let the user see the "Processing" state and feel the "AI work"
      await new Promise(r => setTimeout(r, 800)); 
      
      const result = await analyzePlanetData(params, focus);
      setPrediction(result);

      // Add to history
      const newHistoryItem: HistoryItem = {
        id: Date.now(),
        timestamp: new Date(),
        result,
        params: { ...params } // Clone params
      };
      
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 4)); // Keep last 4
    } catch (err) {
      setError("Analysis failed. Please ensure the API key is valid and try again.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDatasetSelect = (item: DatasetItem) => {
    // Strip extra fields to match PlanetParameters
    const { id, name, status, discoveryYear, ...params } = item;
    setSelectedParams(params);
    setPrediction(null); // Clear previous prediction when loading new data
    
    // Scroll to top on mobile
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setSelectedParams(item.params);
    setPrediction(item.result);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveAnnotation = (note: string, agreement: AgreementType) => {
    if (!prediction) return;

    const newAnnotation: ExpertAnnotation = {
        id: Date.now().toString(),
        text: note,
        agreement,
        timestamp: Date.now()
    };
    
    // Append new annotation to existing ones (if any)
    const currentAnnotations = prediction.annotations || [];
    const updatedResult = { ...prediction, annotations: [newAnnotation, ...currentAnnotations] };
    
    setPrediction(updatedResult);

    // Update the history entry that corresponds to this prediction
    setHistory(prev => prev.map(item => {
        // Deep comparison of parameters to find the matching history entry
        const paramsMatch = JSON.stringify(item.params) === JSON.stringify(selectedParams);
        if (paramsMatch) {
            return { ...item, result: updatedResult };
        }
        return item;
    }));
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      <StarBackground />
      
      {/* Header */}
      <header className="border-b border-slate-800/50 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                    <Radar className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 font-display tracking-tight">
                    ExoHunter AI
                </h1>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                <span className="hidden md:block px-3 py-1 rounded-full bg-slate-900 border border-slate-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Model: Gemini 3 Flash
                </span>
                <a href="#" className="hover:text-white transition-colors"><Github className="w-5 h-5" /></a>
            </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 flex-grow">
        
        {/* Intro Hero (Only show if no prediction and history empty) */}
        {!prediction && !isAnalyzing && history.length === 0 && (
            <div className="mb-8 text-center max-w-2xl mx-auto animate-in fade-in duration-700">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 font-display">Discover New Worlds</h2>
                <p className="text-slate-400">
                    Utilize advanced machine learning to classify exoplanet candidates from Kepler and TESS telemetry data.
                </p>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Input Form */}
            <div className="lg:col-span-5 xl:col-span-4 h-full">
                <AnalysisForm 
                    initialValues={selectedParams} 
                    onSubmit={handleAnalysis} 
                    isAnalyzing={isAnalyzing} 
                />
            </div>

            {/* Right Column: Visualization or Dataset */}
            <div className="lg:col-span-7 xl:col-span-8 h-full min-h-[500px] flex flex-col">
                {error && (
                    <div className="mb-6 p-4 bg-red-950/30 border border-red-500/50 rounded-xl text-red-200 flex items-center gap-3">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        {error}
                    </div>
                )}

                <div className="flex-grow">
                  {prediction ? (
                      <div className="h-full">
                          <div className="mb-4 flex justify-between items-center">
                              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Analysis Report</h3>
                              <button 
                                  onClick={() => setPrediction(null)}
                                  className="text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
                              >
                                  Back to Dataset
                              </button>
                          </div>
                          <PredictionView result={prediction} onSaveAnnotation={handleSaveAnnotation} />
                      </div>
                  ) : (
                      <DatasetTable onSelect={handleDatasetSelect} />
                  )}
                </div>

                {/* Recent History Section - Always shows at bottom of right column if history exists */}
                <RecentHistory history={history} onSelect={handleHistorySelect} />
            </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/50 py-8 mt-auto">
        <div className="container mx-auto px-6 text-center text-slate-600 text-sm">
            <p className="flex items-center justify-center gap-2 mb-2">
                Powered by <span className="text-slate-400 font-bold">Google Gemini</span> & NASA Open Data
            </p>
            <p>&copy; {new Date().getFullYear()} ExoHunter AI Project. For research purposes only.</p>
        </div>
      </footer>
    </div>
  );
}