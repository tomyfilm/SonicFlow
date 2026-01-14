import React from 'react';
import { Node } from '../types';
import { AI_MODELS } from '../constants';

interface StylesNodeProps {
  data: Node['data'];
  selected?: boolean;
  locked?: boolean;
  onUpdateData: (key: string, value: any) => void;
  onReformat: (newModel: string) => void;
  onConnectEnd: (e: React.MouseEvent) => void;
  onToggleLock: () => void;
}

const StylesNode: React.FC<StylesNodeProps> = ({ 
  data, 
  selected, 
  locked, 
  onUpdateData, 
  onReformat, 
  onConnectEnd,
  onToggleLock 
}) => {
  const handleCopy = () => {
    if (data.textContent) {
      navigator.clipboard.writeText(data.textContent);
    }
  };

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newModel = e.target.value;
    onUpdateData('targetModel', newModel);
    onReformat(newModel);
  };

  return (
    <div className={`w-80 relative ${locked ? 'opacity-90' : ''}`}>
      {/* Input Port */}
      <div 
        className="absolute left-0 top-[60px] -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-cyan-400 rounded-full border-2 border-slate-800 shadow-sm z-50 cursor-crosshair hover:scale-150 transition-transform"
        onMouseUp={(e) => { e.stopPropagation(); onConnectEnd(e); }}
      ></div>

      <div className={`w-full bg-slate-900/95 backdrop-blur-md border rounded-xl shadow-lg flex flex-col overflow-hidden transition-all
         ${selected ? 'border-yellow-400' : 'border-cyan-500/50'}`}>
        
        {/* Header */}
        <div className="bg-cyan-900/40 p-2 px-3 border-b border-cyan-500/30 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-cyan-300 text-sm">Styles Prompt</span>
          </div>
          <div className="flex gap-2 items-center">
              <select 
                className="bg-slate-800 border border-slate-600 rounded text-xs text-white px-1 py-0.5 outline-none focus:border-cyan-500 disabled:opacity-50"
                value={data.targetModel || 'Suno AI'}
                onChange={handleModelChange}
                disabled={locked}
                onMouseDown={(e) => e.stopPropagation()}
              >
                 {AI_MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
              <button 
                onClick={(e) => { e.stopPropagation(); onToggleLock(); }}
                className={`ml-1 p-0.5 rounded hover:bg-slate-700 transition-colors ${locked ? 'text-cyan-300' : 'text-cyan-600 hover:text-cyan-300'}`}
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
            className="w-full h-32 bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-mono focus:border-cyan-500 outline-none resize-none disabled:opacity-50"
            value={data.textContent || ''}
            onChange={(e) => onUpdateData('textContent', e.target.value)}
            disabled={locked}
            onMouseDown={(e) => e.stopPropagation()} 
          />
          
          <button 
            onClick={handleCopy}
            className="w-full bg-cyan-600/20 hover:bg-cyan-600/40 text-cyan-300 border border-cyan-600/50 rounded py-1 text-xs font-semibold transition-colors uppercase"
          >
            Copy Prompt
          </button>
        </div>
      </div>
    </div>
  );
};

export default StylesNode;