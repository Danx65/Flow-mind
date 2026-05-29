'use client';

import React from 'react';
import { useFlow } from '@/context/FlowContext';
import { templates } from '@/templates';
import { Sparkles, TrendingUp, ArrowRight } from 'lucide-react';

interface FunnelModeProps {
  setView: (v: string) => void;
}

export const FunnelMode: React.FC<FunnelModeProps> = ({ setView }) => {
  const { loadTemplateOnCanvas, activeProjectId, projects } = useFlow();
  const activeProject = projects.find(p => p.id === activeProjectId);

  const stats = [
    { label: 'Target conversion rate', value: '4.2%-8.5%' },
    { label: 'Optimized traffic nodes', value: '11 unique paths' },
    { label: 'Realtime synchronizations', value: 'Active autosave' },
  ];

  const handleApplyTemplate = (key: 'instagram' | 'whatsapp' | 'paid_traffic') => {
    loadTemplateOnCanvas(key);
    setView('canvas');
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-zinc-950 text-zinc-300 font-sans overflow-hidden">
      <header className="px-5 py-4 bg-zinc-900/40 border-b border-zinc-900 shrink-0 select-none flex items-center justify-between">
        <div>
          <h2 className="text-zinc-100 font-semibold text-sm">Growth Funnel Library</h2>
          <p className="text-xs text-zinc-500">Inject pre-architected marketing funnels into your canvas boards to streamline marketing positioning.</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/20 via-zinc-900 to-zinc-900/30 border border-zinc-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-zinc-100 font-bold text-sm tracking-tight flex items-center gap-1.5 leading-snug">
              <Sparkles size={14} className="text-violet-400" />
              <span>FlowMind SaaS Architectural Models</span>
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-xl">
              Templates automatically draw visual nodes, connections, and outline corresponding checklist tasks inside your active campaign workspace. All elements can be edited or restructured visually.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {stats.map((s, idx) => (
              <div key={idx} className="bg-zinc-950 border border-zinc-900 py-2 px-3 rounded-xl select-none">
                <p className="text-[10px] text-zinc-500 font-mono text-center leading-none">{s.label}</p>
                <p className="text-[14px] text-zinc-100 font-bold tracking-tight text-center mt-1.5">{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(templates).map(([key, temp]) => {
            const isInstagram = key === 'instagram';
            const isWhatsapp = key === 'whatsapp';

            return (
              <div
                key={key}
                className="bg-zinc-900/10 border border-zinc-900 hover:border-zinc-800 transition-colors rounded-2xl p-5 flex flex-col h-[340px] justify-between relative overflow-hidden"
              >
                <div className={`absolute top-0 right-0 w-24 h-24 rounded-full filter blur-[40px] opacity-[0.06] pointer-events-none ${isInstagram ? 'bg-rose-500' : isWhatsapp ? 'bg-emerald-500' : 'bg-indigo-500'}`} />

                <div>
                  <div className="flex items-center justify-between mb-3 shrink-0">
                    <span className={`text-[9px] font-bold tracking-widest font-mono uppercase px-2 py-0.5 rounded ${
                      isInstagram ? 'bg-rose-950/20 text-rose-400' : isWhatsapp ? 'bg-emerald-950/20 text-emerald-400' : 'bg-indigo-950/20 text-indigo-400'
                    }`}>
                      {isInstagram ? 'Organic Social' : isWhatsapp ? 'High-Ticket CRM' : 'Split-Test Scale'}
                    </span>
                    <TrendingUp size={14} className="text-zinc-650" />
                  </div>

                  <h3 className="text-zinc-100 font-bold text-xs mb-1.5 leading-snug">{temp.name}</h3>
                  <p className="text-zinc-400 text-[11px] leading-relaxed line-clamp-3">{temp.description}</p>

                  <div className="mt-4 pt-3 border-t border-zinc-900 space-y-1.5">
                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Flow Nodes structure:</p>
                    <div className="flex flex-wrap gap-1">
                      {temp.nodes.slice(0, 4).map((node, index) => (
                        <span key={index} className="text-[8px] bg-zinc-900 text-zinc-400 border border-zinc-850 px-1.5 py-0.5 rounded font-mono">
                          {node.label}
                        </span>
                      ))}
                      {temp.nodes.length > 4 && (
                        <span className="text-[8px] text-indigo-400 px-1 font-mono font-bold">+ {temp.nodes.length - 4} more</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-zinc-900 shrink-0">
                  <button
                    onClick={() => handleApplyTemplate(key as any)}
                    className="w-full bg-zinc-950 hover:bg-indigo-600 border border-zinc-800 hover:border-transparent text-zinc-300 hover:text-white font-medium text-xs py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm group"
                  >
                    <span>Import to Canvas</span>
                    <ArrowRight size={13} className="text-zinc-500 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
