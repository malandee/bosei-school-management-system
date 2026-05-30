import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage, clearToast } = useApp();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm sm:max-w-md animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-indigo-500/30 flex items-start gap-3 backdrop-blur-md bg-opacity-95">
        <div className="p-2 bg-indigo-600 rounded-xl shrink-0 text-white shadow-md">
          <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '3s' }} />
        </div>
        <div className="flex-1 min-w-0 pr-2">
          <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wide">Live Notification Sync</h4>
          <p className="text-sm font-medium text-slate-100 mt-0.5 leading-snug">{toastMessage}</p>
        </div>
        <button 
          onClick={clearToast}
          className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
