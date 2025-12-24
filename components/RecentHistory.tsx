import React from 'react';
import { PredictionResult, PlanetStatus, PlanetParameters } from '../types';
import { CheckCircle, AlertTriangle, XCircle, HelpCircle, History, ArrowRight } from 'lucide-react';

export interface HistoryItem {
  id: number;
  timestamp: Date;
  result: PredictionResult;
  params: PlanetParameters;
}

interface RecentHistoryProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
}

const RecentHistory: React.FC<RecentHistoryProps> = ({ history, onSelect }) => {
  if (history.length === 0) return null;

  const getStatusIcon = (status: PlanetStatus) => {
    switch (status) {
      case PlanetStatus.CONFIRMED: return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case PlanetStatus.CANDIDATE: return <HelpCircle className="w-4 h-4 text-amber-400" />;
      case PlanetStatus.FALSE_POSITIVE: return <XCircle className="w-4 h-4 text-rose-400" />;
      default: return <AlertTriangle className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status: PlanetStatus) => {
    switch (status) {
      case PlanetStatus.CONFIRMED: return 'bg-emerald-500/10 border-emerald-500/20 group-hover:border-emerald-500/40';
      case PlanetStatus.CANDIDATE: return 'bg-amber-500/10 border-amber-500/20 group-hover:border-amber-500/40';
      case PlanetStatus.FALSE_POSITIVE: return 'bg-rose-500/10 border-rose-500/20 group-hover:border-rose-500/40';
      default: return 'bg-slate-800 border-slate-700';
    }
  };

  return (
    <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-4 h-4 text-slate-400" />
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Recent Analysis History</h3>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className={`group text-left p-3 rounded-xl border transition-all hover:scale-[1.02] active:scale-[0.98] ${getStatusColor(item.result.status)}`}
          >
            <div className="flex justify-between items-start mb-2">
              <div className="p-1.5 bg-slate-900/50 rounded-lg">
                {getStatusIcon(item.result.status)}
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-slate-200 truncate">
                {item.result.status}
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400">
                 <span>Confidence</span>
                 <span className="font-mono text-slate-300">{item.result.confidence}%</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default RecentHistory;