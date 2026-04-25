'use client';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Zap,
  Library,
  Flame,
  Download,
  ShieldCheck,
  TrendingUp,
  Layout,
  ScrollText,
  Flag,
  Calendar,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function DigitalTwinPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [userLogs, setUserLogs] = useState<string[]>([]);
  const [twinLogs, setTwinLogs] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);
  const [simulationComplete, setSimulationComplete] = useState(false);

  const userTerminalRef = useRef<HTMLDivElement>(null);
  const twinTerminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (userTerminalRef.current) userTerminalRef.current.scrollTop = userTerminalRef.current.scrollHeight;
  }, [userLogs]);

  useEffect(() => {
    if (twinTerminalRef.current) twinTerminalRef.current.scrollTop = twinTerminalRef.current.scrollHeight;
  }, [twinLogs]);

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setUserLogs([]);
    setTwinLogs([]);
    setResult(null);
    setSimulationComplete(false);

    try {
      const res = await axios.post(`${API_BASE}/twin/research`, { topic: query });
      setLoading(false);
      setResult(res.data);
      replayLogs(res.data.user_logs, res.data.twin_logs);
    } catch (err) {
      console.error("Twin research failed", err);
      setLoading(false);
    }
  };

  const replayLogs = (uLogs: string[], tLogs: string[]) => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < uLogs.length) setUserLogs(prev => [...prev, uLogs[i]]);
      if (i < tLogs.length) setTwinLogs(prev => [...prev, tLogs[i]]);
      i++;
      if (i >= Math.max(uLogs.length, tLogs.length)) {
        clearInterval(interval);
        setTimeout(() => setSimulationComplete(true), 1500);
      }
    }, 800);
  };

  const downloadTwinPDF = () => {
    if (!result) return;
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;

      const addHeader = (pdf: any, title: string) => {
        pdf.setFillColor(5, 5, 7);
        pdf.rect(0, 0, pageWidth, 40, 'F');
        pdf.setTextColor(59, 130, 246);
        pdf.setFontSize(18);
        pdf.setFont("helvetica", "bold");
        pdf.text("SynapseAI Intelligence Dossier", margin, 18);
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(10);
        pdf.text(title.toUpperCase(), margin, 32);
      };

      // Table Comparison
      addHeader(doc, "Comparative Technical Matrix");
      const tableBody = result.comparison_matrix.map((row: any) => [
        row.dimension,
        row.scholar_points.join("\n"),
        row.radical_points.join("\n")
      ]);

      (doc as any).autoTable({
        startY: 50,
        head: [['Dimension', 'Scholar (Proven)', 'Radical (Disruptive)']],
        body: tableBody,
        theme: 'grid',
        headStyles: { fillColor: [5, 5, 7] },
        styles: { fontSize: 8, cellPadding: 5 }
      });

      // Recommendation
      doc.addPage();
      addHeader(doc, "Recommended Strategic Approach");
      doc.setTextColor(30);
      doc.setFontSize(11);
      const recText = doc.splitTextToSize(result.recommended_approach, pageWidth - 40);
      doc.text(recText, margin, 50);

      // Roadmap
      (doc as any).autoTable({
        startY: 120,
        head: [['Phase', 'Strategic Action Item']],
        body: result.strategic_roadmap.map((r: any) => [r.phase, r.step]),
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] }
      });

      doc.save(`Synapse_Simplified_Dossier_${query.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error("PDF Error", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-slate-300 selection:bg-blue-500/30 overflow-x-hidden pb-12 font-sans">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent_50%)] pointer-events-none" />
      <div className="fixed inset-0 bg-grid-white/[0.02] pointer-events-none" />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/40 backdrop-blur-xl px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <a href="/" className="group p-2 hover:bg-white/5 rounded-xl transition-all border border-transparent hover:border-white/10">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          </a>
          <span className="text-xs font-black tracking-[0.3em] uppercase italic flex items-center gap-2 text-white/50">
            Digital Twin <span className="text-blue-500">Research</span> for Comparison
          </span>
        </div>

        {simulationComplete && (
          <motion.button
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={downloadTwinPDF}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-full text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-blue-500/20 group"
          >
            <Download size={14} /> Export Intelligence
          </motion.button>
        )}
      </nav>

      <main className="pt-28 px-4 lg:px-12 max-w-[1400px] mx-auto">
        <AnimatePresence mode="wait">
          {!result && !loading && (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mx-auto py-20 text-center"
            >
              <div className="relative inline-block mb-10">
                <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                  className="w-24 h-24 rounded-3xl border border-blue-500/30 bg-black flex items-center justify-center relative z-10"
                >
                  <BrainCircuit size={48} className="text-blue-500" />
                </motion.div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white border-4 border-[#050507] z-20">
                  <Zap size={14} fill="currentColor" />
                </div>
              </div>

              <h1 className="text-6xl font-black text-white tracking-tighter mb-6 leading-none">
                Digital Twin <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 italic">Research for Comparison</span>
              </h1>
              <p className="text-lg text-slate-500 mb-12 max-w-xl mx-auto font-medium leading-relaxed">
                Enter your research topic to generate a dual-mode point-wise summary and a strategic implementation roadmap.
              </p>

              <form onSubmit={handleResearch} className="relative group max-w-2xl mx-auto z-20">
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="E.g. mRNA delivery system for cancer..."
                  className="w-full bg-white/5 border border-white/10 px-8 py-6 rounded-3xl text-xl font-medium text-white placeholder:text-slate-600 outline-none focus:ring-2 focus:ring-blue-500/40 transition-all pr-24"
                />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-4 bg-blue-600 rounded-2xl text-white hover:bg-blue-500 transition-all group">
                  <ArrowRight size={28} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </form>
            </motion.div>
          )}

          {(loading || (result && !simulationComplete)) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[60vh]">
              <div className="rounded-3xl bg-emerald-500/5 border border-emerald-500/20 p-8 flex flex-col relative overflow-hidden">
                <div className="flex items-center gap-3 mb-6">
                  <Library className="text-emerald-500" size={20} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Scholar Pipeline</span>
                </div>
                <div ref={userTerminalRef} className="flex-1 space-y-2 overflow-y-auto custom-scroll font-mono text-xs text-emerald-500/60">
                  {userLogs.map((log, i) => <div key={i}> {log}</div>)}
                </div>
              </div>
              <div className="rounded-3xl bg-indigo-500/5 border border-indigo-500/20 p-8 flex flex-col relative overflow-hidden">
                <div className="flex items-center gap-3 mb-6">
                  <Flame className="text-indigo-500" size={20} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Radical Pipeline</span>
                </div>
                <div ref={twinTerminalRef} className="flex-1 space-y-2 overflow-y-auto custom-scroll font-mono text-xs text-indigo-500/60">
                  {twinLogs.map((log, i) => <div key={i}>✦ {log}</div>)}
                </div>
              </div>
            </div>
          )}

          {simulationComplete && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12 pb-20"
            >
              {/* Main Comparison Matrix */}
              <section className="space-y-6">
                <div className="flex items-center gap-3">
                  <Layout className="text-blue-500" size={20} />
                  <h2 className="text-xl font-black text-white uppercase tracking-tighter">Point-wise Research Analysis</h2>
                </div>

                <div className="rounded-[2.5rem] border border-white/10 overflow-hidden bg-white/[0.01]">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        <th className="px-8 py-6 text-left border-r border-white/10 w-1/4">Dimension</th>
                        <th className="px-8 py-6 text-left border-r border-white/10 w-[37.5%] text-emerald-400">Scholar Perspective</th>
                        <th className="px-8 py-6 text-left w-[37.5%] text-indigo-400">Radical Twin Pivot</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {result.comparison_matrix.map((row: any, i: number) => (
                        <tr key={i} className="group hover:bg-white/[0.02] transition-all">
                          <td className="px-8 py-8 border-r border-white/10 text-sm font-black text-white uppercase tracking-wider">{row.dimension}</td>
                          <td className="px-8 py-8 border-r border-white/10 align-top">
                            <ul className="space-y-3">
                              {row.scholar_points.map((p: string, idx: number) => (
                                <li key={idx} className="flex gap-3 text-xs text-slate-400 leading-relaxed group-hover:text-slate-300">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                                  {p}
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td className="px-8 py-8 align-top">
                            <ul className="space-y-3">
                              {row.radical_points.map((p: string, idx: number) => (
                                <li key={idx} className="flex gap-3 text-xs text-indigo-100/50 leading-relaxed italic group-hover:text-indigo-100/70">
                                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                                  {p}
                                </li>
                              ))}
                            </ul>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Recommendation & Roadmap */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Recommendation */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="text-emerald-500" size={20} />
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter">Recommended Best Approach</h3>
                  </div>
                  <div className="p-10 rounded-[3rem] bg-emerald-500/5 border border-emerald-500/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[80px] -mr-16 -mt-16" />
                    <ScrollText className="absolute bottom-4 right-6 text-emerald-500 opacity-5" size={120} />
                    <p className="text-lg font-bold text-slate-300 leading-relaxed italic relative z-10">
                      {result.recommended_approach}
                    </p>
                  </div>
                </div>

                {/* Roadmap */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <Flag className="text-blue-500" size={20} />
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter">Strategic Implementation Roadmap</h3>
                  </div>
                  <div className="space-y-4">
                    {result.strategic_roadmap.map((r: any, i: number) => (
                      <div key={i} className="flex items-center gap-6 p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-blue-500/20 transition-all group">
                        <div className="w-16 h-16 rounded-2xl bg-blue-600/10 flex flex-col items-center justify-center border border-blue-500/20 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <Calendar size={20} />
                          <span className="text-[8px] font-black uppercase mt-1">Phase</span>
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-1">{r.phase}</h4>
                          <p className="text-sm font-bold text-white uppercase tracking-tight">{r.step}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Reset Action */}
              <div className="text-center pt-24">
                <button
                  onClick={() => {
                    setResult(null);
                    setSimulationComplete(false);
                    setQuery('');
                  }}
                  className="px-10 py-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-[0.4em] transition-all"
                >
                  Terminate Simulation Cycle
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
