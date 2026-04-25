'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, Download, TrendingUp, BarChart3 } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

const DiscoveryMetrics = React.memo(({ accuracy, resultLimit, setResultLimit, paperSort, setPaperSort, onDownload, onDownloadDossier, forecastData, dossierAvailable }: any) => {
  if (!accuracy) return null;
  const { total_score, parameters } = accuracy;

  // Mock trend if no data yet
  const trendData = (forecastData && forecastData.length > 0) 
    ? forecastData[0].growth_data.map((val: number, i: number) => ({ year: 2024 + i, growth: val }))
    : [ {year: 2024, growth: 20}, {year: 2025, growth: 45}, {year: 2026, growth: 30}, {year: 2027, growth: 70}, {year: 2028, growth: 95} ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* Accuracy & Precision (6 cols) */}
      <div className="lg:col-span-6 glass p-4 lg:p-5 rounded-[2rem] bg-gradient-to-r from-blue-600/10 to-transparent border-white/10 flex flex-col sm:flex-row gap-4 lg:gap-6 items-center shadow-xl shadow-blue-500/5">
        <div className="relative w-12 h-12 lg:w-16 lg:h-16 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="16" fill="none" className="stroke-white/5" strokeWidth="2.5" />
            <motion.circle 
              cx="18" cy="18" r="16" fill="none" 
              className="stroke-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]" 
              strokeWidth="2.5" 
              strokeDasharray="100" 
              initial={{ strokeDashoffset: 100 }} 
              animate={{ strokeDashoffset: 100 - total_score }} 
              transition={{ duration: 2 }} 
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-sm font-black text-white">{total_score}%</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 lg:gap-6 flex-1 w-full">
          <div><p className="text-[6px] lg:text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">Precision</p><p className="text-xs lg:text-sm font-black text-blue-400">{parameters?.relevance || 0}%</p></div>
          <div><p className="text-[6px] lg:text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">Authority</p><p className="text-xs lg:text-sm font-black text-emerald-400">{parameters?.credibility || 0}%</p></div>
          <div><p className="text-[6px] lg:text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">Assurance</p><p className="text-xs lg:text-sm font-black text-indigo-400">{parameters?.verification || 0}%</p></div>
        </div>
      </div>

      {/* Future Growth Trend (4 cols) */}
      <div className="lg:col-span-4 glass p-4 rounded-[2rem] border-white/5 bg-white/[0.01] flex flex-col justify-between group overflow-hidden relative">
        <div className="flex items-center justify-between mb-2">
           <div className="flex items-center gap-2">
              <TrendingUp size={12} className="text-blue-500" />
              <span className="text-[7px] font-black text-white/40 uppercase tracking-widest">Future Growth Index</span>
           </div>
           <span className="text-[9px] font-black text-emerald-500 tracking-tighter">+{trendData[trendData.length-1].growth}%</span>
        </div>
        
        <div className="h-12 w-full -mx-4">
           <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="growth" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorGrowth)" />
              </AreaChart>
           </ResponsiveContainer>
        </div>
      </div>

      {/* Controls (2 cols) */}
       <div className="lg:col-span-2 flex flex-col gap-2">
          <button onClick={() => setPaperSort(paperSort === 'asc' ? 'desc' : 'asc')} className="flex items-center justify-center gap-2 flex-1 min-h-[40px] rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all text-[8px] font-black text-white/40 uppercase tracking-widest">
             <ArrowUpDown size={12} className="text-blue-500" /> {paperSort === 'asc' ? 'Oldest' : 'Newest'}
          </button>
          <button onClick={onDownload} className="flex items-center justify-center gap-2 flex-1 min-h-[40px] rounded-2xl border border-white/10 bg-white/5 hover:border-blue-500/30 transition-all text-[8px] font-black text-white/40 uppercase tracking-widest">
             <Download size={12} /> Discovery Sheet
          </button>
          <button 
             onClick={onDownloadDossier} 
             disabled={!dossierAvailable}
             className={`flex items-center justify-center gap-2 flex-1 min-h-[40px] rounded-2xl transition-all text-[8px] font-black uppercase tracking-widest ${dossierAvailable ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white shadow-lg shadow-emerald-500/10' : 'border border-white/5 bg-white/[0.02] text-white/10 cursor-not-allowed'}`}
          >
             <BarChart3 size={12} /> Insight Dossier
          </button>
       </div>

      <div className="col-span-full flex items-center justify-between px-2 pt-1 border-t border-white/5">
         <span className="text-[8px] font-black text-white/10 uppercase tracking-[0.4em]">Engine v1.50</span>
         <div className="flex bg-white/5 p-0.5 rounded-lg">
            {[3, 5, 10].map((num) => (
              <button key={num} onClick={() => setResultLimit(num as any)} className={`px-2 py-0.5 rounded-md text-[7px] font-black transition-all ${resultLimit === num ? 'bg-blue-600 text-white' : 'text-white/20'}`}>TOP {num}</button>
            ))}
         </div>
      </div>
    </div>
  );
});

export default DiscoveryMetrics;
