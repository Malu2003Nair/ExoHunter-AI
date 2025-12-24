import React, { useState } from 'react';
import { MOCK_DATASET } from '../services/mockData';
import { DatasetItem, PlanetStatus } from '../types';
import { Database, Filter, ChevronRight, Eye, Calendar, Ruler, X } from 'lucide-react';

interface DatasetTableProps {
  onSelect: (item: DatasetItem) => void;
}

const DatasetTable: React.FC<DatasetTableProps> = ({ onSelect }) => {
  const [filter, setFilter] = useState<'ALL' | PlanetStatus>('ALL');
  const [showFilters, setShowFilters] = useState(false);
  
  // Advanced filters state
  const [minYear, setMinYear] = useState<string>('');
  const [maxYear, setMaxYear] = useState<string>('');
  const [minRadius, setMinRadius] = useState<string>('');
  const [maxRadius, setMaxRadius] = useState<string>('');

  const filteredData = MOCK_DATASET.filter(d => {
    // Status Filter
    if (filter !== 'ALL' && d.status !== filter) return false;

    // Year Filter
    const year = d.discoveryYear;
    if (minYear && year < parseInt(minYear)) return false;
    if (maxYear && year > parseInt(maxYear)) return false;

    // Radius Filter
    const rad = d.planetRadius;
    if (minRadius && rad < parseFloat(minRadius)) return false;
    if (maxRadius && rad > parseFloat(maxRadius)) return false;

    return true;
  });

  const clearFilters = () => {
    setFilter('ALL');
    setMinYear('');
    setMaxYear('');
    setMinRadius('');
    setMaxRadius('');
  };

  const hasActiveFilters = filter !== 'ALL' || minYear || maxYear || minRadius || maxRadius;

  return (
    <div className="glass-panel rounded-2xl border border-slate-700/50 overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-slate-700/50 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2 font-display">
                    <Database className="w-5 h-5 text-purple-400" />
                    NASA Archive Data
                </h2>
                <p className="text-sm text-slate-400 mt-1">Select an object to load parameters</p>
            </div>
            
            <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors
                    ${showFilters || hasActiveFilters
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' 
                        : 'bg-slate-900/50 text-slate-400 border-slate-700 hover:text-white'}`}
            >
                <Filter className="w-4 h-4" />
                Filters
                {hasActiveFilters && <span className="flex h-2 w-2 rounded-full bg-cyan-400 ml-1" />}
            </button>
        </div>

        {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800 animate-in slide-in-from-top-2 duration-200">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                    <select 
                        className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg p-2 focus:outline-none focus:border-cyan-500/50"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value as any)}
                    >
                        <option value="ALL">All Objects</option>
                        <option value={PlanetStatus.CONFIRMED}>Confirmed</option>
                        <option value={PlanetStatus.CANDIDATE}>Candidates</option>
                        <option value={PlanetStatus.FALSE_POSITIVE}>False Positives</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                        <Calendar className="w-3 h-3" /> Discovery Year
                    </label>
                    <div className="flex items-center gap-2">
                        <input 
                            type="number" 
                            placeholder="Min" 
                            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg p-2 focus:outline-none focus:border-cyan-500/50 placeholder-slate-600"
                            value={minYear}
                            onChange={(e) => setMinYear(e.target.value)}
                        />
                        <span className="text-slate-600">-</span>
                        <input 
                            type="number" 
                            placeholder="Max" 
                            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg p-2 focus:outline-none focus:border-cyan-500/50 placeholder-slate-600"
                            value={maxYear}
                            onChange={(e) => setMaxYear(e.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                        <Ruler className="w-3 h-3" /> Radius (R⊕)
                    </label>
                    <div className="flex items-center gap-2">
                        <input 
                            type="number" 
                            placeholder="Min" 
                            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg p-2 focus:outline-none focus:border-cyan-500/50 placeholder-slate-600"
                            value={minRadius}
                            onChange={(e) => setMinRadius(e.target.value)}
                        />
                        <span className="text-slate-600">-</span>
                        <input 
                            type="number" 
                            placeholder="Max" 
                            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg p-2 focus:outline-none focus:border-cyan-500/50 placeholder-slate-600"
                            value={maxRadius}
                            onChange={(e) => setMaxRadius(e.target.value)}
                        />
                    </div>
                </div>
                
                {hasActiveFilters && (
                    <div className="md:col-span-3 flex justify-end">
                        <button 
                            onClick={clearFilters}
                            className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                        >
                            <X className="w-3 h-3" /> Clear Filters
                        </button>
                    </div>
                )}
            </div>
        )}
      </div>

      <div className="overflow-auto flex-grow custom-scrollbar">
        <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900/80 sticky top-0 z-10 backdrop-blur-md">
                <tr>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Object Name</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Radius (R⊕)</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Year</th>
                    <th className="p-4 w-10"></th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
                {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                        <tr 
                            key={item.id} 
                            onClick={() => onSelect(item)}
                            className="group hover:bg-white/5 transition-colors cursor-pointer"
                        >
                            <td className="p-4">
                                <div className="font-medium text-slate-200 group-hover:text-cyan-300 transition-colors">{item.name}</div>
                                <div className="text-xs text-slate-600 font-mono">ID: {item.id}</div>
                            </td>
                            <td className="p-4">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border
                                    ${item.status === PlanetStatus.CONFIRMED ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                                    item.status === PlanetStatus.FALSE_POSITIVE ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                                    'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                                    {item.status === PlanetStatus.CONFIRMED ? 'Confirmed' : 
                                    item.status === PlanetStatus.FALSE_POSITIVE ? 'False Pos' : 'Candidate'}
                                </span>
                            </td>
                            <td className="p-4 text-right font-mono text-slate-400">{item.planetRadius}</td>
                            <td className="p-4 text-right font-mono text-slate-400">{item.discoveryYear}</td>
                            <td className="p-4 text-center text-slate-600">
                                <button className="p-1.5 rounded-md hover:bg-cyan-500/20 hover:text-cyan-400 transition-colors">
                                    <Eye className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500">
                            No exoplanets found matching current filters.
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default DatasetTable;