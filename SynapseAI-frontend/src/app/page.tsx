'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit, Zap, Activity, ArrowRight, Download,
  Cpu, X, Menu, Database, ChevronRight, ExternalLink,
  Search, Code, Globe, ShieldCheck, Sparkles, Filter,
  ArrowUpDown, Layers, Command, Radio, Table, TrendingUp, Shield
} from 'lucide-react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// Atomic Components
import SimulationFlow from '@/components/SimulationFlow';
import DiscoveryMetrics from '@/components/DiscoveryMetrics';
import PaperGrid from '@/components/PaperGrid';
import GraphView from '@/components/GraphView';
import MemoryVault from '@/components/MemoryVault';
import ComparisonView from '@/components/ComparisonView';
import ShinyText from '@/components/ShinyText';
import TrendsView from '@/components/TrendsView';
import TrustReport from '@/components/TrustReport';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const NeuralAdPlaceholder = React.memo(() => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative h-[450px] rounded-[4rem] overflow-hidden border border-white/5 flex flex-col items-center justify-center bg-[#050507] will-change-composite">
    {/* Cinematic Background - Neural Orb & Rings */}
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* Background Glow */}
      <div className="absolute w-[300px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full will-change-opacity" />

      {/* Neural Orb */}
      <motion.div
        animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="w-40 h-40 rounded-full bg-gradient-to-tr from-blue-600/20 to-indigo-500/20 border border-blue-500/30 shadow-[0_0_80px_rgba(59,130,246,0.3)] flex items-center justify-center relative z-10 will-change-composite"
      >
        <div className="w-12 h-12 rounded-full bg-blue-500 blur-xl opacity-50" />
      </motion.div>

      {/* Orbital Rings */}
      {[1, 1.5, 2].map((scale, i) => (
        <motion.div
          key={i}
          animate={{ rotate: 360 }}
          transition={{ duration: 10 + i * 5, repeat: Infinity, ease: "linear" }}
          className="absolute border border-dashed border-white/10 rounded-full"
          style={{ width: `${160 * scale}px`, height: `${160 * scale}px` }}
        />
      ))}

      {/* Data Particles */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: [-20, 20, -20],
            x: [-10, 10, -10],
            opacity: [0.1, 0.3, 0.1]
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            delay: i * 0.5
          }}
          className="absolute w-1 h-1 bg-blue-400 rounded-full blur-[1px]"
          style={{
            top: `${20 + Math.random() * 60}%`,
            left: `${20 + Math.random() * 60}%`
          }}
        />
      ))}
    </div>

    {/* Typography layer */}
    <div className="relative z-20 flex flex-col items-center text-center px-10">
      <div className="flex overflow-hidden mb-6">
        <ShinyText
          text="UNLEASH DISCOVERY"
          speed={2.5}
          color="#FFFFFF"
          shineColor="#3b82f6"
          className="text-4xl font-black italic tracking-[0.15em] uppercase leading-none"
        />
      </div>

      <div className="max-w-md space-y-4">
        <p className="text-[10px] font-black uppercase tracking-[0.6em] text-white/30 leading-relaxed italic">
          Neural Synthesis Engine<br />
          Mapping the frontiers of global research.
        </p>
        <div className="h-[1px] w-12 bg-blue-500/30 mx-auto" />
      </div>
    </div>

    {/* Backdrop Blur Mesh */}
    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050507]/20 to-[#050507]/80 pointer-events-none" />
  </motion.div>
));

const SearchingAnimation = React.memo(() => (
  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="h-[350px] rounded-[3rem] overflow-hidden border border-blue-500/20 bg-[#0a0a0f] flex flex-col items-center justify-center relative shadow-[0_0_50px_rgba(59,130,246,0.1)] will-change-composite">
    <div className="relative group">
      <div className="w-24 h-24 border-t-2 border-r-2 border-blue-500 rounded-full animate-spin transition-all will-change-transform" />
      <div className="absolute inset-0 flex items-center justify-center"><Radio className="text-blue-500 animate-pulse" size={32} /></div>
    </div>
    <div className="mt-12 flex flex-col items-center gap-3 text-center">
      <h2 className="text-xl font-black text-white italic tracking-tighter uppercase leading-none">Decoding Neural Registries</h2>
      <p className="text-[9px] font-black uppercase tracking-[0.4em] text-blue-400 animate-pulse mt-4">Scanning Global Nodes</p>
    </div>
  </motion.div>
));

export default function Dashboard() {
  const [query, setQuery] = useState('');
  const [activeTopic, setActiveTopic] = useState('Neural Core Idle');
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [papers, setPapers] = useState<any[]>([]);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [graphData, setGraphData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'papers' | 'ideas' | 'graph' | 'comparison' | 'trends' | 'trust'>('papers');
  const [paperSort, setPaperSort] = useState<'asc' | 'desc'>('desc');
  const [ideaSort, setIdeaSort] = useState<'asc' | 'desc'>('desc');
  const [selectedPaper, setSelectedPaper] = useState<any>(null);
  const [selectedComparisonPapers, setSelectedComparisonPapers] = useState<any[]>([]);
  const [comparisonResult, setComparisonResult] = useState<any[]>([]);
  const [archives, setArchives] = useState<any[]>([]);
  const [showArchives, setShowArchives] = useState(false);
  const [resultLimit, setResultLimit] = useState<3 | 5 | 10>(5);
  const [isDeepFetching, setIsDeepFetching] = useState(false);
  const [accuracy, setAccuracy] = useState<any>(null);
  const [isMemoryOpen, setIsMemoryOpen] = useState(true);
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState<any>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [dossier, setDossier] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    if (selectedPaper) {
      handleExplain(selectedPaper);
    } else {
      setExplanation(null);
    }
  }, [selectedPaper]);

  const fetchHistory = React.useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/history`);
      const hist = res.data.history || [];
      setHistory(hist);
      setArchives(hist);
      return hist;
    } catch (err) { console.error(err); return []; }
  }, []);

  const startPolling = React.useCallback(() => {
    const pollInterval = setInterval(async () => {
      try {
        const res = await axios.get(`${API_BASE}/status`);
        setLogs(res.data.logs || []);
        if (res.data.status === 'completed') {
          clearInterval(pollInterval);
          const hist = await fetchHistory();
          if (hist.length > 0) {
            const resDetails = await axios.get(`${API_BASE}/history/${hist[hist.length - 1].id}`);
            setPapers(resDetails.data.papers || []);
            setIdeas(resDetails.data.ideas || []);
            setGraphData(resDetails.data.graph || null);
            setAccuracy(resDetails.data.accuracy || null);
            setDossier(resDetails.data.dossier || null);
          }
          setLoading(false); setIsDeepFetching(false);
        }
      } catch (err) { console.error(err); clearInterval(pollInterval); setLoading(false); }
    }, 2000);
  }, [fetchHistory]);

  const handleSearch = React.useCallback(async (e?: React.FormEvent, forcedTopic?: string) => {
    if (e) e.preventDefault();
    const searchingTopic = forcedTopic || query;
    if (!searchingTopic) return;

    if (forcedTopic) setIsDeepFetching(true); else setLoading(true);
    setLogs([]); setPapers([]); setIdeas([]); setGraphData(null); setAccuracy(null); setQuery('');
    setForecastData([]); setSelectedComparisonPapers([]); setComparisonResult([]); setDossier(null);
    setActiveTopic(`Discovering: ${searchingTopic}...`);

    try {
      await axios.post(`${API_BASE}/search`, { query: searchingTopic });
      startPolling();
      const foreRes = await axios.post(`${API_BASE}/forecast`, { topic: searchingTopic });
      setForecastData(foreRes.data || []);
    } catch (err) { console.error(err); setLoading(false); setIsDeepFetching(false); }
  }, [query, startPolling]);

  const loadSession = React.useCallback(async (id: number) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/history/${id}`);
      setPapers(res.data.papers || []); setIdeas(res.data.ideas || []); setActiveTopic(res.data.topic);
      setGraphData(res.data.graph || null); setAccuracy(res.data.accuracy || null); setLogs(res.data.logs || []);
      setDossier(res.data.dossier || null);
      const foreRes = await axios.post(`${API_BASE}/forecast`, { topic: res.data.topic });
      setForecastData(foreRes.data || []);
      setLoading(false);
    } catch (err) { console.error(err); setLoading(false); }
  }, []);

  const handleExplain = React.useCallback(async (paper: any) => {
    setExplaining(true);
    setExplanation(null);
    try {
      const res = await axios.post(`${API_BASE}/explain`, {
        title: paper.title,
        abstract: paper.abstract,
        topic: activeTopic
      });
      setExplanation(res.data);
    } catch (err) { console.error("Explain error", err); }
    finally { setExplaining(false); }
  }, [activeTopic]);

  const handleCompare = React.useCallback(async () => {
    if (selectedComparisonPapers.length < 2) return;
    setIsComparing(true);
    setActiveTab('comparison');
    try {
      const res = await axios.post(`${API_BASE}/compare`, { papers: selectedComparisonPapers });
      console.log("Comparison Data Received:", res.data);
      setComparisonResult(res.data);
      setIsComparing(false);
    } catch (err) { console.error("Comparison Error:", err); setIsComparing(false); }
  }, [selectedComparisonPapers]);

  const togglePaperSelection = React.useCallback((paper: any) => {
    setSelectedComparisonPapers(prev => {
      const isAlreadySelected = prev.some(p => p.title === paper.title);
      if (isAlreadySelected) {
        return prev.filter(p => p.title !== paper.title);
      } else if (prev.length < 5) {
        return [...prev, paper];
      }
      return prev;
    });
  }, []);

  const handleClear = React.useCallback(async () => {
    if (!confirm("Wipe Global Neural Core?")) return;
    try {
      await axios.post(`${API_BASE}/clear`);
      setPapers([]); setIdeas([]); setLogs([]); setActiveTopic('Neural Core Idle');
      setAccuracy(null); setForecastData([]); setHistory([]); fetchHistory();
    } catch (err) { console.error(err); }
  }, [fetchHistory]);

  const handleDownloadPDF = (type: string = 'discovery') => {
    const doc = new jsPDF() as any;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - (margin * 2);

    // Helper: Add Confidential Watermark
    const addWatermark = (pdfDoc: any) => {
      pdfDoc.saveGraphicsState();
      pdfDoc.setGState(new pdfDoc.GState({ opacity: 0.05 }));
      pdfDoc.setFontSize(60);
      pdfDoc.setTextColor(150);
      pdfDoc.text("CONFIDENTIAL INTELLIGENCE", pageWidth / 2, pageHeight / 2, { angle: 45, align: 'center' });
      pdfDoc.restoreGraphicsState();
    };

    if (type === 'discovery') {
      doc.setFontSize(26); doc.setTextColor(37, 99, 235); doc.text("SYNAPSE AI: RESEARCH LOG", margin, 25);
      doc.setFontSize(10); doc.setTextColor(150); doc.text(`TOPIC: ${activeTopic.toUpperCase()}`, margin, 35);
      doc.text(`DISCOVERY DENSITY: ${papers.length} VERIFIED SOURCES`, margin, 40);
      doc.setDrawColor(37, 99, 235); doc.setLineWidth(0.5); doc.line(margin, 45, pageWidth - margin, 45);

      let cursorY = 55;
      const visible = [...papers].sort((a, b) => paperSort === 'desc' ? b.year - a.year : a.year - b.year);

      visible.forEach((p, idx) => {
        if (cursorY > pageHeight - 60) { doc.addPage(); addWatermark(doc); cursorY = 20; }

        doc.setFontSize(12); doc.setTextColor(30); doc.text(`${idx + 1}. ${p.title.toUpperCase()}`, margin, cursorY, { maxWidth: contentWidth });
        cursorY += 10;

        doc.setFontSize(8); doc.setTextColor(100); doc.text(`AUTHORS: ${p.authors.join(", ")}`, margin, cursorY, { maxWidth: contentWidth });
        cursorY += 5;
        doc.text(`SOURCE: ${p.source} (${p.year}) | CITATIONS: ${p.citations}`, margin, cursorY);
        cursorY += 8;

        doc.setFontSize(9); doc.setTextColor(60);
        const abstractLines = doc.splitTextToSize(`ABSTRACT: ${p.abstract}`, contentWidth);
        doc.text(abstractLines, margin, cursorY);
        cursorY += (abstractLines.length * 4) + 10;

        doc.setDrawColor(220); doc.line(margin, cursorY - 5, pageWidth - margin, cursorY - 5);
        cursorY += 5;
      });
      addWatermark(doc);
    } else if (type === 'ideas') {
      doc.setFontSize(26); doc.setTextColor(99, 102, 241); doc.text("STRETEGIC INNOVATION PROSPECTUS", margin, 25);
      doc.setFontSize(10); doc.setTextColor(150); doc.text(`SUBJECT: ${activeTopic.toUpperCase()}`, margin, 35);
      doc.setDrawColor(99, 102, 241); doc.line(margin, 45, pageWidth - margin, 45);

      let cursorY = 60;
      ideas.forEach((idea, idx) => {
        if (cursorY > pageHeight - 100) { doc.addPage(); addWatermark(doc); cursorY = 20; }

        doc.setFontSize(14); doc.setTextColor(99, 102, 241); doc.text(`CONCEPT 0${idx + 1}: ${idea.title.toUpperCase()}`, margin, cursorY);
        cursorY += 10;

        doc.setFontSize(10); doc.setTextColor(50);
        const descLines = doc.splitTextToSize(`MISSION VISION: ${idea.description}`, contentWidth);
        doc.text(descLines, margin, cursorY);
        cursorY += (descLines.length * 5) + 8;

        doc.autoTable({
          startY: cursorY,
          margin: { left: margin },
          body: [
            ['Market Potential', formatMarket(idea.market_potential), 'Feasibility', `${idea.feasibility_score}%`],
            ['Cost Basis', idea.cost || 'Optimized', 'Strategic Priority', 'High']
          ],
          theme: 'grid',
          styles: { fontSize: 8 },
          columnStyles: { 0: { fontStyle: 'bold', fillColor: [240, 240, 240] }, 1: { cellWidth: 40 }, 2: { fontStyle: 'bold', fillColor: [240, 240, 240] } }
        });
        cursorY = (doc as any).lastAutoTable.finalY + 15;
      });
      addWatermark(doc);
    } else if (type === 'dossier' && dossier) {
      // --- PAGE 1: COVER ---
      addWatermark(doc);
      doc.setFillColor(10, 10, 15);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');

      doc.setTextColor(59, 130, 246);
      doc.setFontSize(40);
      doc.text("SYNAPSE AI", 20, 80);
      doc.setTextColor(255);
      doc.setFontSize(30);
      doc.text("EXECUTIVE DOSSIER", 20, 100);

      doc.setFontSize(12);
      doc.setTextColor(150);
      doc.text(`SUBJECT: ${activeTopic.toUpperCase()}`, 20, 130);
      doc.text(`DATE: ${new Date().toLocaleDateString()}`, 20, 140);
      doc.text(`SECURITY LEVEL: ALPHA-RED`, 20, 150);

      // --- PAGE 2: EXECUTIVE SUMMARY & SWOT ---
      doc.addPage();
      addWatermark(doc);
      doc.setFontSize(18);
      doc.setTextColor(37, 99, 235);
      doc.text("1. STRATEGIC EXECUTIVE SUMMARY", 14, 25);

      doc.setFontSize(10);
      doc.setTextColor(50);
      const summaryLines = doc.splitTextToSize(dossier.executive_summary, pageWidth - 28);
      doc.text(summaryLines, 14, 40);

      doc.setFontSize(18);
      doc.setTextColor(16, 185, 129);
      doc.text("2. NEURAL SWOT ANALYSIS", 14, 100);

      const swotData = [
        ['STRENGTHS', 'WEAKNESSES'],
        [dossier.swot.strengths.join("\n"), dossier.swot.weaknesses.join("\n")],
        ['OPPORTUNITIES', 'THREATS'],
        [dossier.swot.opportunities.join("\n"), dossier.swot.threats.join("\n")]
      ];

      doc.autoTable({
        startY: 110,
        body: swotData,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak' },
        columnStyles: { 0: { cellWidth: (pageWidth - 28) / 2 }, 1: { cellWidth: (pageWidth - 28) / 2 } },
        didParseCell: (data: any) => {
          if (data.row.index % 2 === 0) {
            data.cell.styles.fillColor = [240, 240, 240];
            data.cell.styles.fontStyle = 'bold';
          }
        }
      });

      // --- PAGE 3: STRATEGIC ROADMAP ---
      doc.addPage();
      addWatermark(doc);
      doc.setFontSize(18);
      doc.setTextColor(99, 102, 241);
      doc.text("3. PHASED STRATEGIC ROADMAP", 14, 25);

      const roadmapBody = dossier.roadmap.map((r: any) => [r.phase, r.goal]);
      doc.autoTable({
        startY: 40,
        head: [['Implementation Phase', 'Strategic Goal']],
        body: roadmapBody,
        headStyles: { fillColor: [99, 102, 241] },
        styles: { fontSize: 9, cellPadding: 8 }
      });

      // --- PAGE 4: EVIDENCE APPENDIX ---
      doc.addPage();
      addWatermark(doc);
      doc.setFontSize(18);
      doc.setTextColor(37, 99, 235);
      doc.text("4. RESEARCH EVIDENCE APPENDIX", 14, 25);

      let appendixY = 40;
      papers.slice(0, 5).forEach((p, i) => {
        doc.setFontSize(10); doc.setTextColor(30); doc.text(`${i + 1}. ${p.title}`, 14, appendixY, { maxWidth: contentWidth });
        appendixY += 10;
        doc.setFontSize(8); doc.setTextColor(100); doc.text(`SOURCE: ${p.source} (${p.year})`, 14, appendixY);
        appendixY += 15;
      });

      doc.setFontSize(14);
      doc.setTextColor(37, 99, 235);
      doc.text("AUDIT METADATA", 14, appendixY + 10);
      doc.autoTable({
        startY: appendixY + 20,
        body: [
          ['System Confidence', `${accuracy?.total_score || 0}%`],
          ['Discovery Depth', `${papers.length} Verified Sources`],
          ['Innovation Potential', ideas.length > 0 ? ideas[0].market_potential || 'High' : 'High']
        ],
        theme: 'plain',
        styles: { fontSize: 10 }
      });
    }

    doc.save(`SynapseAI_${type}_${activeTopic.replace(/ /g, '_')}.pdf`);
  };

  const formatMarket = (val: any) => {
    if (!val) return 'N/A';
    const num = parseFloat(val);
    if (isNaN(num)) return val;
    if (num >= 1000000000) return `$${(num / 1000000000).toFixed(1)}B`;
    if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(1)}K`;
    return `$${num}`;
  };

  return (
    <div className="min-h-screen relative selection:bg-blue-500/30 overflow-hidden bg-[#050507]">
      <div className="bg-mesh opacity-50" />
      <nav className="fixed top-0 left-0 right-0 z-[60] py-3 px-4 lg:px-8 flex justify-between items-center bg-black/20 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-3">
          <img src="/icon.png" alt="Logo" className="w-8 h-8" />
          <div className="flex flex-col">
            <div className="flex overflow-hidden">
              <motion.div
                initial={{ y: "-100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: [0.33, 1, 0.68, 1] }}
                className="flex items-baseline"
              >
                <ShinyText text="Synapse" speed={3} color="#FFFFFF" shineColor="#FFFFFF" className="text-sm lg:text-lg font-black tracking-tighter uppercase italic leading-none" />
                <ShinyText text="AI" speed={1.5} color="#3b82f6" shineColor="#FFFFFF" className="text-sm lg:text-lg font-black tracking-tighter uppercase italic leading-none" />
              </motion.div>
            </div>
            <span className="text-[6px] lg:text-[7px] font-black uppercase tracking-[0.4em] text-white/30 mt-1">Research intelligence OS</span>
          </div>
        </div>

        <div className="flex items-center gap-2 lg:gap-6">
          <div className="hidden sm:flex bg-white/5 px-3 lg:px-4 py-1.5 rounded-full border border-white/5 gap-2 lg:gap-3 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
            <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-emerald-500/80">Neural Synced</span>
          </div>
          <motion.a href="/digital-twin" whileHover={{ scale: 1.05 }} className="px-4 lg:px-6 py-2 bg-blue-600 rounded-full text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-white border border-blue-400/40 flex items-center gap-2">
            Digital Twin <ChevronRight size={12} />
          </motion.a>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-white/40 hover:text-white">
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      <main className="pt-20 lg:pt-20 px-4 pb-4 flex flex-col lg:flex-row gap-4 h-full lg:h-[calc(100vh-1rem)] overflow-y-auto lg:overflow-hidden relative">
        <AnimatePresence>
          {(isMobile ? mobileMenuOpen : true) && (
            <motion.div
              initial={isMobile ? { opacity: 0, x: -100 } : {}}
              animate={isMobile ? { opacity: 1, x: 0 } : {}}
              exit={isMobile ? { opacity: 0, x: -100 } : {}}
              className={`${isMobile ? 'fixed inset-0 z-[55] pt-24 bg-[#050507] p-4' : 'relative'}`}
            >
              <MemoryVault isOpen={isMemoryOpen} setIsOpen={setIsMemoryOpen} history={history} activeTopic={activeTopic} loadSession={(id) => { loadSession(id); if (isMobile) setMobileMenuOpen(false); }} onClear={handleClear} onShowArchives={() => setShowArchives(true)} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 flex flex-col gap-4 h-full overflow-hidden relative min-h-[500px] lg:min-h-0">
          <div className="flex items-center justify-between">
            <div className="glass p-1 rounded-xl flex items-center border-white/5 bg-[#0a0a0f]/80 overflow-x-auto custom-scroll max-w-full">
              {(['papers', 'comparison', 'ideas', 'graph', 'trends', 'trust'] as const).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`px-5 py-2 rounded-lg text-[9px] font-black uppercase tracking-[0.1em] transition-all relative shrink-0 ${activeTab === tab ? 'text-white' : 'text-white/20 hover:text-white/40'}`}>
                  {activeTab === tab && <motion.div layoutId="activeTab" className="absolute inset-0 bg-blue-600 rounded-lg active-tab-glow -z-10" />}
                  {tab === 'trust' ? <span className="flex items-center gap-1"><Shield size={10} /> Trust</span> : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scroll pr-3 pb-24">
            <AnimatePresence mode="wait">
              {activeTab === 'papers' && (
                <motion.div key="papers" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  {papers.length === 0 ? (loading ? <SearchingAnimation /> : <NeuralAdPlaceholder />) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                      <DiscoveryMetrics
                        accuracy={accuracy}
                        resultLimit={resultLimit}
                        setResultLimit={setResultLimit}
                        paperSort={paperSort}
                        setPaperSort={setPaperSort}
                        onDownload={() => handleDownloadPDF('discovery')}
                        onDownloadDossier={() => handleDownloadPDF('dossier')}
                        dossierAvailable={!!dossier}
                        forecastData={forecastData}
                      />
                      <PaperGrid papers={papers} paperSort={paperSort} resultLimit={resultLimit} onSelect={setSelectedPaper} isDeepFetching={isDeepFetching} selectedPapers={selectedComparisonPapers} onToggleSelection={togglePaperSelection} />
                    </motion.div>
                  )}
                </motion.div>
              )}

              {activeTab === 'comparison' && (
                <motion.div key="comparison" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
                  {isComparing ? (
                    <div className="h-[400px] flex flex-col items-center justify-center gap-4"><Activity className="text-blue-500 animate-spin" size={40} /><p className="text-[10px] font-black uppercase tracking-widest text-blue-400">Synthesizing Comparative Matrix...</p></div>
                  ) : (
                    <ComparisonView
                      comparisonData={comparisonResult}
                      papers={selectedComparisonPapers}
                      allPapers={papers}
                      onToggleSelection={togglePaperSelection}
                      onGenerate={handleCompare}
                      isComparing={isComparing}
                      onClear={() => { setSelectedComparisonPapers([]); setComparisonResult([]); }}
                    />
                  )}
                </motion.div>
              )}

              {activeTab === 'ideas' && (
                <motion.div key="ideas" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 italic">Synthesized Ideas</h2>
                    <div className="flex items-center gap-4">
                      <button onClick={() => setIdeaSort(ideaSort === 'asc' ? 'desc' : 'asc')} className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[8px] font-black uppercase tracking-widest text-white/40"><ArrowUpDown size={12} /> {ideaSort === 'desc' ? 'Impact: High' : 'Impact: Low'}</button>
                      <button onClick={() => handleDownloadPDF('ideas')} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600/10 border border-indigo-500/20 rounded-lg text-[8px] font-black uppercase tracking-widest text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all"><Download size={12} /> Export Ideas</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...ideas].sort((a, b) => ideaSort === 'desc' ? (b.impact_score || b.feasibility_score) - (a.impact_score || a.feasibility_score) : (a.impact_score || a.feasibility_score) - (b.impact_score || b.feasibility_score)).map((idea, i) => (
                      <motion.div key={i} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -5 }} className="glass-card p-6 rounded-[2rem] bg-indigo-600/[0.01] border-indigo-500/10 h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400"><Sparkles size={20} /></div><span className="text-[10px] font-black text-white italic tracking-tighter uppercase">{idea.title}</span></div>
                        <p className="text-[11px] text-white/40 leading-relaxed line-clamp-3 mb-6 font-medium italic flex-1">{idea.description}</p>
                        <div className="grid grid-cols-2 gap-3 mt-auto">
                          <div className="p-3 bg-white/[0.02] rounded-xl border border-white/5">
                            <p className="text-[7px] text-white/20 uppercase tracking-widest mb-1">Impact</p>
                            <p className="text-[11px] font-black text-emerald-400 uppercase">{idea.impact_score || idea.feasibility_score}%</p>
                          </div>
                          <div className="p-3 bg-white/[0.02] rounded-xl border border-white/5">
                            <p className="text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">Feasibility</p>
                            <p className="text-[11px] font-black text-white/60 uppercase">{idea.feasibility_score}%</p>
                          </div>
                        </div>
                      </motion.div>))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'graph' && <motion.div key="graph" className="h-full min-h-[500px] glass rounded-[3rem] overflow-hidden border-white/5"><GraphView data={graphData} /></motion.div>}
              {activeTab === 'trends' && <motion.div key="trends"><TrendsView forecastData={forecastData} topic={activeTopic} /></motion.div>}
              {activeTab === 'trust' && <motion.div key="trust"><TrustReport accuracy={accuracy} topic={activeTopic} paperCount={papers.length} /></motion.div>}
            </AnimatePresence>
          </div>

          <div className="sticky lg:absolute bottom-6 left-0 right-0 px-4 lg:px-8 z-50 flex justify-center mt-4 lg:mt-0">
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-2xl glass p-2 bg-[#0a0a10]/98 rounded-2xl border border-white/10 shadow-2xl group">
              <form onSubmit={handleSearch} className="flex items-center gap-2 lg:gap-4 p-1"><div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all"><Search size={16} className="lg:hidden" /><Search size={20} className="hidden lg:block" /></div>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Query Neural Discovery Core..." className="flex-1 bg-transparent border-none outline-none text-[11px] lg:text-sm text-white font-black placeholder:text-white/10" />
                <button type="submit" className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-xl hover:bg-blue-500 transition-all">{loading ? <Activity className="animate-spin" size={14} /> : <ArrowRight size={14} />}</button>
              </form>
            </motion.div>
          </div>
        </div>

        <div className={`w-full lg:w-[300px] h-auto lg:h-full flex flex-col shrink-0 ${isMobile && !mobileMenuOpen ? 'hidden' : ''}`}>
          <SimulationFlow logs={logs} isSearching={loading || isDeepFetching} activeTab={activeTab} />
        </div>
      </main>

      {/* Floating Comparison Button */}
      <AnimatePresence>
        {selectedComparisonPapers.length >= 2 && activeTab === 'papers' && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="fixed bottom-24 right-84 z-[70]">
            <button onClick={handleCompare} className="px-10 py-5 bg-blue-600 text-white rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] shadow-[0_20px_60px_rgba(37,99,235,0.6)] border border-blue-400/50 hover:bg-blue-500 hover:scale-105 transition-all flex items-center gap-4">
              <Table size={20} /> Compare Neural Records
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedPaper && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8 bg-black/80 backdrop-blur-3xl" onClick={() => setSelectedPaper(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-4xl glass p-4 lg:p-8 rounded-[2rem] lg:rounded-[3rem] relative bg-[#08080a] border border-white/10 overflow-hidden" onClick={e => e.stopPropagation()}>
              <div className="flex flex-col h-full max-h-[90vh] lg:max-h-[80vh] overflow-y-auto custom-scroll pr-2">
                <div className="flex justify-between items-start mb-6 lg:mb-10"><h2 className="text-xl lg:text-3xl font-black text-white tracking-widest uppercase italic leading-tight max-w-[80%]">{selectedPaper.title}</h2><button onClick={() => setSelectedPaper(null)} className="w-10 h-10 lg:w-12 lg:h-12 rounded-full glass border border-white/10 flex items-center justify-center text-white/20 hover:text-white"><X size={20} lg-size={24} /></button></div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
                  {/* Left Col: Research Summary */}
                  <div className="space-y-8 h-full flex flex-col">
                    <div className="flex flex-wrap gap-2">{selectedPaper.authors.map((a: string, i: number) => <span key={i} className="px-3 py-1 bg-white/5 rounded-lg text-[9px] font-black text-white/40 uppercase">@{a}</span>)}</div>

                    <div className="flex-1 flex flex-col glass p-6 rounded-[2.5rem] bg-indigo-500/[0.02] border-indigo-500/10 min-h-[400px]">
                      <div className="space-y-6">
                        {/* Neural Summary Section */}
                        {/* Hidden Summary & Abstract as per request */}
                      </div>

                      <div className="mt-auto pt-6">
                        <a href={selectedPaper.url} target="_blank" className="w-full py-4 bg-white text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-xl flex items-center justify-center gap-2">
                          DEEP EXTRACT <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Right Col: Intelligence Metrics */}
                  <div className="glass p-8 rounded-[3rem] bg-emerald-500/[0.02] border-emerald-500/10 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3">
                        <Shield size={18} className="text-emerald-500" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-500 italic">Neural explanation</h3>
                      </div>
                      <button
                        onClick={() => handleExplain(selectedPaper)}
                        disabled={explaining}
                        className="px-6 py-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-[8px] font-black text-emerald-500 uppercase hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-50"
                      >
                        {explaining ? "Computing..." : "Why this paper is listed?"}
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scroll pr-4">
                      {explaining ? (
                        <div className="h-full flex flex-col items-center justify-center gap-6 opacity-40">
                          <Activity className="animate-spin text-emerald-500" size={40} />
                          <p className="text-[9px] font-black uppercase tracking-[0.4em] text-emerald-500 animate-pulse">Scanning context archives...</p>
                        </div>
                      ) : explanation ? (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                          <div className="space-y-4">
                            <span className="text-[8px] font-black uppercase tracking-widest text-white/20">Topic Analysis</span>
                            <p className="text-[13px] text-white font-black leading-relaxed italic border-l-2 border-emerald-500 pl-4 bg-emerald-500/[0.03] p-4 rounded-r-2xl">
                              {explanation.importance}
                            </p>
                          </div>

                          <div className="space-y-4">
                            <span className="text-[8px] font-black uppercase tracking-widest text-white/20">Market & Trend Position</span>
                            <p className="text-[11px] text-white/40 leading-relaxed italic line-clamp-4">
                              {explanation.trending}
                            </p>
                          </div>

                          {/* Removed Attention Scores as per request */}
                        </motion.div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-10 gap-6 grayscale">
                          <BrainCircuit size={64} />
                          <p className="text-[10px] font-black uppercase tracking-[0.3em]">Awaiting Neural Request</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
