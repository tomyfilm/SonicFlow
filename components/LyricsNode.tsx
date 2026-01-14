import React from 'react';
import { Node } from '../types';

interface LyricsNodeProps {
  data: Node['data'];
  selected?: boolean;
  locked?: boolean;
  onUpdateData: (key: string, value: any) => void;
  onRefine: () => void;
  onConnectEnd: (e: React.MouseEvent) => void;
  onToggleLock: () => void;
}

const LyricsNode: React.FC<LyricsNodeProps> = ({ 
  data, 
  selected, 
  locked, 
  onUpdateData, 
  onRefine,
  onConnectEnd,
  onToggleLock 
}) => {
  const handleCopy = () => {
    if (data.textContent) {
      navigator.clipboard.writeText(data.textContent);
    }
  };

  return (
    <div className={`w-80 relative ${locked ? 'opacity-90' : ''}`}>
      {/* Input Port */}
      <div 
        className="absolute left-0 top-[60px] -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-pink-400 rounded-full border-2 border-slate-800 shadow-sm z-50 cursor-crosshair hover:scale-150 transition-transform"
        onMouseUp={(e) => { e.stopPropagation(); onConnectEnd(e); }}
      ></div>

      <div className={`w-full bg-slate-900/95 backdrop-blur-md border rounded-xl shadow-lg flex flex-col overflow-hidden transition-all
         ${selected ? 'border-yellow-400' : 'border-pink-500/50'}`}>
        
        {/* Header */}
        <div className="bg-pink-900/40 p-2 px-3 border-b border-pink-500/30 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-pink-300 text-sm">Lyrics Generator</span>
          </div>
          <div className="flex items-center gap-2">
             <button 
                onClick={handleCopy}
                className="text-pink-300 hover:text-white text-xs"
                title="Copy Lyrics Text"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
              </button>
             <button 
                onClick={(e) => { e.stopPropagation(); onToggleLock(); }}
                className={`ml-1 p-0.5 rounded hover:bg-slate-700 transition-colors ${locked ? 'text-pink-300' : 'text-pink-600 hover:text-pink-300'}`}
                title={locked ? "Unlock Node" : "Lock Node"}
             >
                {locked ? (
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                ) : (
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"></path></svg>
                )}
             </button>
          </div>
        </div>

        <div className={`p-3 flex-1 flex flex-col gap-2 ${locked ? 'pointer-events-none' : ''}`}>
          <textarea
            className="w-full h-48 bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-serif leading-relaxed focus:border-pink-500 outline-none resize-none whitespace-pre-wrap disabled:opacity-50"
            value={data.textContent || ''}
            onChange={(e) => onUpdateData('textContent', e.target.value)}
            disabled={locked}
            onMouseDown={(e) => e.stopPropagation()}
          />
          
          {/* Adjustment Section */}
          <div className="flex gap-2 pt-2 border-t border-slate-700">
             <input 
                type="text"
                className="flex-1 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:border-pink-500 outline-none disabled:opacity-50"
                placeholder="Adjustment (e.g. make it sadder)"
                value={data.lyricsAdjustment || ''}
                onChange={(e) => onUpdateData('lyricsAdjustment', e.target.value)}
                disabled={locked}
                onMouseDown={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.key === 'Enter' && !data.isLoading && !locked && onRefine()}
             />
             <button 
               onClick={onRefine}
               disabled={data.isLoading || !data.lyricsAdjustment || locked}
               className={`px-3 rounded text-xs font-bold uppercase ${data.isLoading || locked ? 'bg-slate-700 text-slate-500' : 'bg-pink-600 hover:bg-pink-500 text-white'}`}
             >
               {data.isLoading ? '...' : 'Adjust'}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LyricsNode;