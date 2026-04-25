'use client';
import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, CheckCircle2, Cpu, ArrowRight,
  Database, Search, ShieldCheck, Zap, Layers
} from 'lucide-react';

const AGENTS = [
  { id: 'research', label: 'Research', icon: Search, color: '#3b82f6', desc: 'Scan' },
  { id: 'validation', label: 'Validation', icon: ShieldCheck, color: '#10b981', desc: 'Audit' },
  { id: 'analysis', label: 'Analysis', icon: Database, color: '#06b6d4', desc: 'Metrics' },
  { id: 'comparison', label: 'Comparison', icon: Layers, color: '#6366f1', desc: 'Matrix' },
  { id: 'ideation', label: 'Ideation', icon: Zap, color: '#a855f7', desc: 'Strategy' },
  { id: 'twin', label: 'Digital Twin', icon: Cpu, color: '#ec4899', desc: 'Persona' }
];

const PipelineBlock = React.memo(({ agent, isActive, isDone, index }: any) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative h-20 rounded-2xl neural-glass overflow-hidden px-4 py-3 flex flex-col justify-between transition-all duration-500 ${isActive ? 'ring-2 ring-blue-500/30 bg-blue-500/5 shadow-[0_0_30px_rgba(59,130,246,0.1)]' :
          isDone ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-white/5'
        }`}
    >
      <motion.div
        initial={{ height: '0%' }}
        animate={{ height: isDone ? '100%' : isActive ? '50%' : '0%' }}
        className="absolute bottom-0 left-0 right-0 opacity-[0.1] pointer-events-none"
        style={{ backgroundColor: agent.color }}
      />

      <div className="flex justify-between items-center relative z-20">
        <div className={`p-1.5 rounded-lg ${isActive ? 'bg-blue-600' : isDone ? 'bg-emerald-600/20 text-emerald-500' : 'bg-white/5 text-white/20'}`}>
          <agent.icon size={12} className={isActive ? 'animate-pulse text-white' : ''} />
        </div>
        <div className={`text-[6px] font-black uppercase tracking-widest ${isActive ? 'text-blue-400' : isDone ? 'text-emerald-500' : 'text-white/10'}`}>
          {isActive ? 'Live' : isDone ? 'Done' : 'Wait'}
        </div>
      </div>

      <div className="relative z-20">
        <h3 className={`text-[8px] font-black uppercase tracking-[0.1em] ${isActive ? 'text-white' : 'text-white/40'}`}>
          {agent.label}
        </h3>
        <p className="text-[6px] font-bold text-white/10 uppercase tracking-widest leading-none">
          {agent.desc}
        </p>
      </div>
    </motion.div>
  );
});

const SimulationFlow = React.memo(({ logs = [], isSearching = false, activeTab = 'papers' }: any) => {

  const getActiveAgentIndex = useMemo(() => {
    if (logs.length === 0) return -1;
    const lastLog = logs[logs.length - 1].toLowerCase();

    // Persistence Logic: Lock to 6 (all done) if session is secured
    if (lastLog.includes('secured') || lastLog.includes('optimized')) return 6;

    if (lastLog.includes('executive') || lastLog.includes('dossier')) return 5;
    if (lastLog.includes('twin')) return 5;
    if (lastLog.includes('ideat')) return 4;
    if (lastLog.includes('compar')) return 3;
    if (lastLog.includes('analys')) return 2;
    if (lastLog.includes('validat')) return 1;
    if (lastLog.includes('research')) return 0;
    return -1;
  }, [logs]);

  return (
    <div className="flex-1 glass rounded-[2rem] lg:rounded-[2.5rem] border-white/5 bg-[#08080a]/90 p-4 lg:p-6 flex flex-col relative overflow-hidden">
      <div className="flex items-center justify-between mb-4 lg:mb-6 relative z-10">
        <div className="flex items-center gap-2">
          <div className={`w-1 h-1 rounded-full ${isSearching ? 'bg-blue-500 animate-pulse' : 'bg-white/10'}`} />
          <h2 className="text-[7px] lg:text-[8px] font-black uppercase tracking-[0.3em] text-white/30 italic leading-none">Neural Grid v2.0</h2>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 relative z-10">
        {AGENTS.map((agent, i) => {
          // Conditional Inhibition Logic:
          // Comparison (3) and Twin (5) only activate in their specific sections
          const isInhibited = (i === 3 && activeTab !== 'comparison') || (i === 5 && activeTab !== 'twin');

          // Contextual Activation: Force active state if on the specific tab
          const isContextActive = (i === 3 && activeTab === 'comparison') || (i === 5 && activeTab === 'twin');

          // Pipeline state: either context-active or log-determined as active
          const isActive = isContextActive || (!isInhibited && getActiveAgentIndex === i);
          const isDone = !isInhibited && !isContextActive && getActiveAgentIndex > i;

          return (
            <div key={i} className={isInhibited ? 'opacity-20 grayscale' : ''}>
              <PipelineBlock
                agent={agent}
                isActive={isActive}
                isDone={isDone}
                index={i}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-8 border-t border-white/5 pt-6">
        <div className="flex flex-col gap-2 font-mono">
          {logs.slice(-2).map((log: string, idx: number) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-3 px-3 py-2 rounded-xl bg-white/[0.01] border border-white/5"
            >
              <div className={`w-1 h-1 rounded-full mt-1 ${idx === 1 ? 'bg-blue-500' : 'bg-white/5'}`} />
              <span className={`text-[8px] leading-tight font-bold italic uppercase tracking-tight line-clamp-1 ${idx === 1 ? 'text-white/60' : 'text-white/20'}`}>
                {log}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default SimulationFlow;
