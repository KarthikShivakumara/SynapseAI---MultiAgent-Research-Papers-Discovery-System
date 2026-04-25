'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, CheckCircle2, TrendingUp, Users, ExternalLink } from 'lucide-react';

const PaperGrid = React.memo(({ papers, paperSort, resultLimit, onSelect, isDeepFetching }: any) => {
  const getSourceStyle = (source: string) => {
    if (source?.includes('IEEE')) return 'bg-blue-600/10 border-blue-500/50 text-blue-400';
    if (source?.includes('arXiv')) return 'bg-orange-600/10 border-orange-500/50 text-orange-400';
    if (source?.includes('PubMed')) return 'bg-red-600/10 border-red-500/50 text-red-400';
    return 'bg-white/5 border-white/20 text-white/40';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative pb-20">
      <AnimatePresence>
        {isDeepFetching && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 bg-[#050507]/80 backdrop-blur-xl rounded-[2rem] lg:rounded-[4rem] flex flex-col items-center justify-center border border-blue-500/20 shadow-[0_0_50px_rgba(59,130,246,0.1)]">
            <div className="relative">
              <Cpu className="text-blue-500 animate-spin mb-6" size={48} />
              <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.6em] text-blue-400 animate-pulse text-center">Expanding Intelligence Sweep...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {[...papers].sort((a, b) => paperSort === 'desc' ? b.year - a.year : a.year - b.year).slice(0, resultLimit).map((paper, i) => (
        <motion.div
          key={i}
          className="glass-card p-4 lg:p-6 rounded-[2rem] lg:rounded-[2.5rem] group relative bg-black/40 border border-white/5 transition-all hover:scale-[1.01] cursor-pointer"
          whileHover={{ y: -5 }}
          onClick={() => onSelect(paper)}
        >
          <div className="flex items-start justify-between mb-4 relative z-10">
            <div className="flex flex-wrap gap-2 max-w-[80%]">
              <span className={`text-[7px] font-black px-2.5 py-1 rounded-lg border italic tracking-widest uppercase transition-all duration-300 ${getSourceStyle(paper.source)}`}>
                {paper.source || 'Standard'}
              </span>
              {paper.verified && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  <CheckCircle2 size={8} /><span className="text-[7px] font-black uppercase tracking-widest">Verified</span>
                </div>
              )}
            </div>
            <span className="text-[10px] font-black text-white px-2 py-0.5 rounded bg-white/10 border border-white/20 shadow-[0_0_10px_rgba(255,255,255,0.2)] font-mono tracking-tighter italic transition-all duration-300">
              {paper.year}
            </span>
          </div>

          <h3 className="text-sm font-black text-white mb-4 leading-tight group-hover:text-blue-400 transition-colors uppercase italic tracking-tighter break-words line-clamp-2">
            {paper.title}
          </h3>

          <p className="text-[11px] text-white/40 leading-relaxed line-clamp-2 mb-6 font-medium italic">
            {paper.abstract}
          </p>

          <div className="flex items-center gap-4 pt-6 border-t border-white/5 relative z-10 mt-auto">
            <div className="flex items-center gap-2 group/cite px-2.5 py-1.5 bg-white/5 border border-white/10 rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-all duration-300">
              <TrendingUp size={12} className="text-blue-500 group-hover/cite:scale-110 transition-transform" />
              <span className="text-[11px] font-black uppercase tracking-widest text-white/50 group-hover:text-white">Citations: {paper.citations}</span>
            </div>

            {/* Authors Count - Green Glow Badge */}
            <div className="flex items-center gap-2 px-2.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <Users size={10} className="text-emerald-500" />
              <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest whitespace-nowrap">
                Authors : {paper.authors?.length || 0}
              </span>
            </div>

            <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
              <ExternalLink size={14} className="text-blue-500" />
            </div>
          </div>

          {/* Background Glow Effect */}
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-500/5 blur-[40px] rounded-full group-hover:bg-blue-500/10 transition-colors" />
        </motion.div>
      ))}
    </div>
  );
});

export default PaperGrid;
