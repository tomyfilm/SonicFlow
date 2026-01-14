import React, { useState } from 'react';
import { Node } from '../types';

interface AnalysisNodeProps {
  data: Node['data'];
  selected?: boolean;
  locked?: boolean;
  onAnalyze: (keyword: string) => void;
  onConnectStart: (e: React.MouseEvent) => void;
  onToggleLock: () => void;
}

const AnalysisNode: React.FC<AnalysisNodeProps> = ({ 
  data, 
  selected, 
  locked, 
  onAnalyze, 
  onConnectStart,
  onToggleLock 
}) => {
  const [keyword, setKeyword] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && keyword.trim() && !data.isLoading && !locked) {
      onAnalyze(keyword);
    }
  };

  const getGradient = (str: string) => {
    const hue = (str.length * 25) % 360;
    return `linear-gradient(135deg, hsl(${hue}, 60%, 20%), hsl(${hue + 40}, 60%, 40%))`;
  };

  return (
    <div className={`w-80 relative group ${locked ? 'opacity-90' : ''}`}>
       {/* Output Port */}
       <div 
         className="absolute right-0 top-[85px] -translate-y-1/2 translate-x-1/2 w-4 h-4 bg-indigo-500 rounded-full border-2 border-slate-800 shadow-sm z-50 cursor-crosshair hover:scale-125 transition-transform"
         onMouseDown={(e) => { e.stopPropagation(); onConnectStart(e); }}
       ></div>

       {/* Main Card Content */}
       <div className={`w-full bg-slate-800/90 backdrop-blur-xl border rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 
         ${selected ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]' : 'border-slate-600 hover:border-slate-400'}`}>
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white text-sm uppercase tracking-wider">Analyzer Core</span>
          </div>
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
             <button 
                onClick={(e) => { e.stopPropagation(); onToggleLock(); }}
                className={`ml-1 p-1 rounded hover:bg-white/20 transition-colors ${locked ? 'text-yellow-300' : 'text-white/50 hover:text-white'}`}
                title={locked ? "Unlock Node" : "Lock Node"}
             >
                {locked ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"></path></svg>
                )}
             </button>
          </div>
        </div>

        {/* Content */}
        <div className={`p-5 space-y-4 ${locked ? 'pointer-events-none' : ''}`}>
          
          {/* Input Section */}
          <div className="relative">
            <input
              type="text"
              className="w-full bg-slate-900/50 border border-slate-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder-slate-500 disabled:opacity-50"
              placeholder="Enter Song Name..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={data.isLoading || locked}
              onMouseDown={(e) => e.stopPropagation()} 
            />
            <button
              onClick={() => keyword.trim() && !data.isLoading && onAnalyze(keyword)}
              disabled={data.isLoading || !keyword.trim() || locked}
              className={`absolute right-1 top-1 bottom-1 px-3 rounded-md text-xs font-bold uppercase transition-colors 
                ${data.isLoading || locked
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-indigo-500 text-white hover:bg-indigo-400'}`}
            >
              {data.isLoading ? '...' : 'GO'}
            </button>
          </div>

          {/* Metadata Display */}
          {data.songMetadata && (
            <div className="animate-fade-in-up space-y-3">
              <div className="flex gap-4">
                <div 
                  className="w-20 h-20 rounded-lg shadow-lg shrink-0 flex items-center justify-center text-xs text-center p-1 text-white/50 border border-white/10"
                  style={{ background: getGradient(data.songMetadata.album) }}
                >
                   <span className="line-clamp-3 leading-tight">{data.songMetadata.album || 'Unknown Album'}</span>
                </div>
                
                <div className="flex flex-col justify-center min-w-0">
                  <h3 className="text-lg font-bold text-white truncate leading-tight" title={data.songMetadata.artist}>
                    {data.songMetadata.artist}
                  </h3>
                  <p className="text-xs text-indigo-300 font-mono mt-1">{data.songMetadata.year}</p>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-lg p-3 text-xs space-y-1 border border-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-400">Composer:</span>
                  <span className="text-slate-200 text-right truncate w-32">{data.songMetadata.composer}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Lyricist:</span>
                  <span className="text-slate-200 text-right truncate w-32">{data.songMetadata.lyricist}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisNode;