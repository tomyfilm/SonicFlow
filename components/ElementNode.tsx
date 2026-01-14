import React from 'react';
import { Node } from '../types';
import { CATEGORIES } from '../constants';

interface ElementNodeProps {
  data: Node['data'];
  selected?: boolean;
  locked?: boolean;
  onChange?: (newValue: string) => void;
  onConnectStart: (e: React.MouseEvent) => void;
  onConnectEnd: (e: React.MouseEvent) => void;
  onToggleLock: () => void;
}

const ElementNode: React.FC<ElementNodeProps> = ({ 
  data, 
  selected, 
  locked, 
  onChange, 
  onConnectStart, 
  onConnectEnd,
  onToggleLock 
}) => {
  const categoryInfo = data.category ? CATEGORIES[data.category as keyof typeof CATEGORIES] : null;

  return (
    <div className={`w-64 relative group ${locked ? 'opacity-90' : ''}`}>
      {/* Input Port */}
      <div 
        className="absolute left-0 top-[68px] -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-indigo-400 rounded-full border-2 border-slate-800 shadow-sm z-50 cursor-crosshair hover:scale-150 transition-transform"
        onMouseUp={(e) => { e.stopPropagation(); onConnectEnd(e); }}
      ></div>
      
      {/* Output Port */}
      <div 
        className="absolute right-0 top-[68px] -translate-y-1/2 translate-x-1/2 w-3 h-3 bg-indigo-400 rounded-full border-2 border-slate-800 shadow-sm z-50 cursor-crosshair hover:scale-150 transition-transform"
        onMouseDown={(e) => { e.stopPropagation(); onConnectStart(e); }}
      ></div>

      <div className={`w-full bg-slate-800/95 backdrop-blur-md border rounded-xl shadow-xl flex flex-col overflow-hidden transition-all duration-200 
         ${selected ? 'border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.3)]' : 'border-slate-600 hover:border-indigo-400'}`}>
        
        {/* Header */}
        <div className="bg-slate-900/80 p-2 px-3 border-b border-slate-700 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-indigo-300 text-sm">
              {categoryInfo?.label || 'Parameter'}
            </span>
          </div>
          <div className="flex items-center gap-2">
             <span className="text-xs text-slate-500 font-normal">
               {categoryInfo?.zh}
             </span>
             <button 
                onClick={(e) => { e.stopPropagation(); onToggleLock(); }}
                className={`ml-1 p-0.5 rounded hover:bg-slate-700 transition-colors ${locked ? 'text-slate-400' : 'text-slate-600 hover:text-slate-400'}`}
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

        {/* Body */}
        <div className={`p-3 ${locked ? 'pointer-events-none' : ''}`}>
          <div className="relative">
            <select
              className="w-full bg-slate-700 border border-slate-600 text-white text-sm rounded px-2 py-2 appearance-none focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer disabled:opacity-50"
              value={data.value || ''}
              onChange={(e) => onChange && onChange(e.target.value)}
              disabled={locked}
              onMouseDown={(e) => e.stopPropagation()} 
            >
              {data.value && !data.options?.some(opt => opt.value === data.value) && (
                 <option value={data.value}>{data.value} (Detected)</option>
              )}

              {data.options?.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} — {opt.zh}
                </option>
              ))}
            </select>
            
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElementNode;