'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, Rocket, Target, Zap } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts';

const TrendsView = React.memo(({ forecastData, topic }: any) => {
  if (!forecastData || forecastData.length === 0) {
    return (
      <div className="h-[400px] flex flex-col items-center justify-center opacity-30">
        <TrendingUp size={48} className="mb-4" />
        <p className="text-[10px] font-black uppercase tracking-widest text-center">Neural forecasting engine active...<br/>Run a search to project research trajectory</p>
      </div>
    );
  }

  // Use the first forecast item for the main chart
  const mainForecast = forecastData[0];
  const chartData = mainForecast.growth_data.map((val: number, i: number) => ({
    year: 2024 + i,
    growth: val,
    sentiment: Math.min(100, val + randomSeed(i))
  }));

  function randomSeed(i: number) { return (i * 10) % 15; }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-20">
      <div className="flex items-center justify-between mb-2">
        <div className="flex flex-col">
          <h2 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-blue-500 italic leading-none">Intelligence Horizon</h2>
          <span className="text-xs lg:text-[14px] font-black text-white mt-2 uppercase tracking-tighter">Projected Breakdown Vectors: {topic}</span>
        </div>
        <div className="bg-blue-600/10 px-4 py-2 rounded-2xl border border-blue-500/20">
          <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Confidence: 94.2%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Growth Projection (7 cols) */}
        <div className="lg:col-span-12 glass p-4 lg:p-8 rounded-[2rem] lg:rounded-[3rem] border-white/5 bg-black/40 overflow-hidden relative group">
           <div className="absolute top-4 lg:top-8 left-4 lg:left-8 z-10">
              <span className="text-[8px] lg:text-[9px] font-black text-white/30 uppercase tracking-[0.3em] block mb-1">Growth Index</span>
              <span className="text-xl lg:text-3xl font-black text-white tracking-tighter italic">Exponential Curve</span>
           </div>
           
           <div className="h-[200px] lg:h-[300px] w-full mt-16 lg:mt-10">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="horizonGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 10, fontWeight: 900}} dy={10} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a10', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                    itemStyle={{ color: '#fff', fontWeight: 900 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="growth" 
                    stroke="#3b82f6" 
                    strokeWidth={4} 
                    fillOpacity={1} 
                    fill="url(#horizonGlow)" 
                    animationDuration={2500}
                  />
                </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Breakthrough Cards (Full width below) */}
        <div className="col-span-full grid grid-cols-1 md:grid-cols-3 gap-6">
           {forecastData.map((item: any, i: number) => (
             <motion.div 
               key={i} 
               whileHover={{ y: -5 }}
               className="glass p-4 lg:p-6 rounded-[2rem] lg:rounded-[2.5rem] border-white/5 bg-white/[0.01] hover:border-blue-500/30 transition-all relative overflow-hidden"
             >
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                    i === 0 ? 'bg-blue-600/10 border-blue-500 text-blue-400' : 
                    i === 1 ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 
                    'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                  }`}>
                    {i === 0 ? <Rocket size={20} /> : i === 1 ? <Target size={20} /> : <Zap size={20} />}
                  </div>
                  <div>
                    <span className="text-[7px] font-black text-white/30 uppercase tracking-widest block">Vector 0{i+1}</span>
                    <h3 className="text-sm font-black text-white uppercase italic tracking-tighter">{item.title}</h3>
                  </div>
                </div>
                <p className="text-[11px] text-white/40 leading-relaxed font-medium mb-6 italic">{item.description}</p>
                <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                   <div className="flex flex-col">
                      <span className="text-[12px] font-black text-white">+{item.growth_data[4]}%</span>
                      <span className="text-[7px] font-black text-white/20 uppercase tracking-widest">Surge Potential</span>
                   </div>
                   <div className="w-16 h-8 opacity-40">
                      <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={item.growth_data.map((v: number) => ({ v }))}>
                            <Bar dataKey="v" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                         </BarChart>
                      </ResponsiveContainer>
                   </div>
                </div>
             </motion.div>
           ))}
        </div>
      </div>
    </motion.div>
  );
});

export default TrendsView;
