import React, { useRef } from 'react';
import { Node } from '../types';
import { LANGUAGES, AI_MODELS } from '../constants';

interface PromptSynthesisNodeProps {
  data: Node['data'];
  selected?: boolean;
  locked?: boolean;
  onConnectLeft: () => void;
  onUpdateData: (key: string, value: any) => void;
  onGenerate: () => void;
  onConnectStart: (e: React.MouseEvent) => void;
  onConnectEnd: (e: React.MouseEvent) => void;
  onToggleLock: () => void;
}

const PromptSynthesisNode: React.FC<PromptSynthesisNodeProps> = ({ 
  data, 
  selected, 
  locked, 
  onConnectLeft, 
  onUpdateData, 
  onGenerate,
  onConnectStart,
  onConnectEnd,
  onToggleLock 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Strip header
        const base64Data = base64String.split(',')[1];
        onUpdateData('imageData', base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const inputCount = Object.keys(data.connectedInputs || {}).length;

  return (
    <div className={`w-96 relative ${locked ? 'opacity-90' : ''}`}>
      {/* Input Port */}
      <div 
        className="absolute left-0 top-[100px] -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-purple-500 rounded-full border-2 border-slate-800 shadow-sm z-50 cursor-crosshair hover:scale-125 transition-transform"
        onMouseUp={(e) => { e.stopPropagation(); onConnectEnd(e); }}
      ></div>
      {/* Output Port */}
      <div 
        className="absolute right-0 top-[100px] -translate-y-1/2 translate-x-1/2 w-4 h-4 bg-purple-500 rounded-full border-2 border-slate-800 shadow-sm z-50 cursor-crosshair hover:scale-125 transition-transform"
        onMouseDown={(e) => { e.stopPropagation(); onConnectStart(e); }}
      ></div>

      <div className={`w-full bg-slate-900/95 backdrop-blur-xl border-2 rounded-2xl shadow-[0_0_20px_rgba(168,85,247,0.2)] flex flex-col overflow-hidden transition-all
         ${selected ? 'border-yellow-400' : 'border-purple-500/50'}`}>
        
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
            <span className="font-bold text-white text-sm uppercase">Prompt Synthesizer</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={onConnectLeft}
              disabled={locked}
              className="bg-white/20 hover:bg-white/30 disabled:opacity-50 text-white text-xs px-2 py-1 rounded transition-colors"
              title="Connect all nodes to the left"
            >
              Auto-Link
            </button>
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

        <div className={`p-4 space-y-4 ${locked ? 'pointer-events-none' : ''}`}>
          
          {/* Connected Inputs Display */}
          <div className="bg-slate-800 rounded-lg p-3 text-xs border border-slate-700 max-h-32 overflow-y-auto">
            <div className="text-slate-400 mb-2 font-semibold flex justify-between">
              <span>Active Inputs:</span>
              <span className="text-purple-400">{inputCount} connected</span>
            </div>
            {inputCount === 0 ? (
              <div className="text-slate-600 italic text-center py-2">No inputs connected. Click 'Auto-Link' or drag connections.</div>
            ) : (
              <div className="flex flex-wrap gap-1">
                {Object.entries(data.connectedInputs || {}).map(([key, value]) => (
                  <span key={key} className="bg-slate-700 text-slate-200 px-2 py-1 rounded border border-slate-600">
                    <span className="text-slate-400 mr-1">{key}:</span>{value}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Configuration */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Target Model</label>
              <select 
                className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-purple-500 outline-none disabled:opacity-50"
                value={data.targetModel || 'Suno AI'}
                onChange={(e) => onUpdateData('targetModel', e.target.value)}
                disabled={locked}
                onMouseDown={(e) => e.stopPropagation()}
              >
                {AI_MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Keywords / Vibe</label>
              <input 
                type="text"
                className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-purple-500 outline-none placeholder-slate-600 disabled:opacity-50"
                placeholder="e.g. Cyberpunk, Melancholy, Rain"
                value={data.userKeywords || ''}
                onChange={(e) => onUpdateData('userKeywords', e.target.value)}
                disabled={locked}
                onMouseDown={(e) => e.stopPropagation()}
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-xs text-slate-400 mb-1">Lyrics Language</label>
                <select 
                  className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-purple-500 outline-none disabled:opacity-50"
                  value={data.selectedLanguage || 'English'}
                  onChange={(e) => onUpdateData('selectedLanguage', e.target.value)}
                  disabled={locked}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
              </div>

              <div className="flex-1">
                <label className="block text-xs text-slate-400 mb-1">Inspiration Image</label>
                <div 
                  className={`w-full h-[38px] border border-dashed rounded flex items-center px-2 cursor-pointer transition-colors 
                    ${data.imageData ? 'border-green-500 bg-green-900/20 justify-between' : 'border-slate-600 hover:border-slate-400 bg-slate-800 justify-center'}
                    ${locked ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                  onClick={() => !locked && fileInputRef.current?.click()}
                >
                  {data.imageData ? (
                    <>
                      <div className="flex items-center gap-2">
                         <img 
                           src={`data:image/png;base64,${data.imageData}`} 
                           alt="Preview" 
                           className="h-7 w-7 object-cover rounded border border-green-500/50"
                         />
                         <span className="text-xs text-green-400 font-medium">Loaded</span>
                      </div>
                      <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400 truncate">Upload...</span>
                  )}
                  
                  <input 
                    ref={fileInputRef} 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleImageUpload}
                    disabled={locked}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={onGenerate}
            disabled={data.isLoading || locked}
            className={`w-full py-3 rounded-lg font-bold uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2
              ${data.isLoading || locked
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-400 hover:to-pink-400 active:scale-95'}`}
          >
            {data.isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Synthesizing...
              </>
            ) : (
              'Generate Assets'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromptSynthesisNode;