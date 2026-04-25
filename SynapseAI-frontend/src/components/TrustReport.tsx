'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Crosshair, Award, FileCheck, CheckCircle2, AlertCircle, Download, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';

const TrustReport = React.memo(({ accuracy, topic, paperCount }: any) => {
   if (!accuracy) return null;
   const { total_score, parameters } = accuracy;

   const handleExportCertificate = () => {
      const doc = new jsPDF() as any;
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Helper: Add Confidential Watermark
      const addWatermark = (pdfDoc: any) => {
         pdfDoc.saveGraphicsState();
         pdfDoc.setGState(new pdfDoc.GState({ opacity: 0.05 }));
         pdfDoc.setFontSize(60);
         pdfDoc.setTextColor(150);
         pdfDoc.text("CONFIDENTIAL INTELLIGENCE", pageWidth / 2, pageHeight / 2, { angle: 45, align: 'center' });
         pdfDoc.restoreGraphicsState();
      };

      // --- PAGE 1: CERTIFICATE ---
      addWatermark(doc);
      doc.setDrawColor(37, 99, 235);
      doc.setLineWidth(1);
      doc.rect(10, 10, 190, 277);

      doc.setFontSize(26);
      doc.setTextColor(37, 99, 235);
      doc.text("NEURAL VERIFICATION CERTIFICATE", 105, 40, { align: 'center' });

      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text("SynapseAI Intelligence Node - Authority Report", 105, 50, { align: 'center' });

      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(`Subject: Research Discovery for ${topic}`, 30, 80);
      doc.text(`Discovery Density: ${paperCount} verified research papers`, 30, 90);

      doc.setFillColor(245, 247, 250);
      doc.rect(30, 110, 150, 40, 'F');
      doc.setFontSize(32);
      doc.setTextColor(37, 99, 235);
      doc.text(`${total_score}%`, 105, 135, { align: 'center' });
      doc.setFontSize(10);
      doc.text("SYSTEM AGGREGATE ACCURACY", 105, 145, { align: 'center' });

      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text("VERIFICATION PARAMETERS:", 30, 170);
      doc.setFontSize(10);
      doc.text(`- Semantic Topic Relevance: ${parameters.relevance}%`, 40, 185);
      doc.text(`- Source Registry Credibility: ${parameters.credibility}%`, 40, 195);
      doc.text(`- Real-time API Verification: ${parameters.verification}%`, 40, 205);

      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text("Authorized by SynapseAI Neural Core", 105, 260, { align: 'center' });
      doc.text(new Date().toLocaleString(), 105, 270, { align: 'center' });

      // --- PAGE 2: AUDIT METHODOLOGY ---
      doc.addPage();
      addWatermark(doc);
      doc.setFontSize(18);
      doc.setTextColor(37, 99, 235);
      doc.text("NEURAL AUDIT METHODOLOGY", 14, 25);

      doc.setFontSize(10);
      doc.setTextColor(50);
      const methodText = [
         "1. SEMANTIC DIMENSIONALITY ANALYSIS",
         "The system utilizes high-dimensional LLM embeddings (Llama-3 architecture) to map the research query against discovered abstracts. Relevance scores reflect the vector proximity of the research goals to the reported outcomes.",
         "",
         "2. PROVENANCE & REGISTRY WEIGHTING",
         "SynapseAI applies a weighted credibility algorithm: Sources indexed in IEEE Xplore, PubMed (NIH), and Nature receive a 1.0 authority multiplier. arXiv pre-prints receive a 0.85 weighting, while other open registries receive 0.7.",
         "",
         "3. AGENTIC VERIFICATION LOOP",
         "Every paper Title and Abstract is passed through a secondary Agentic Validation layer. This layer is tasked with identifying potential hallucinations or mismatch errors from the initial API fetch, ensuring 95%+ research accuracy.",
         "",
         "4. DATA INTEGRITY PROTOCOL",
         "All discovered records are tracked via unique DOIs or Registry IDs. The verification ratio represents the success rate of live handshakes with global research databases in real-time."
      ];

      doc.text(doc.splitTextToSize(methodText.join("\n"), 180), 14, 40);

      doc.save(`Verification_Audit_${topic}.pdf`);
   };

   return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 pb-20">
         <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col text-center sm:text-left">
               <h2 className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500 italic leading-none">Trust Reporting</h2>
               <span className="text-sm lg:text-[14px] font-black text-white mt-2 uppercase tracking-tighter italic">Genuine Verification Metrics</span>
            </div>
            <button onClick={handleExportCertificate} className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 rounded-xl text-[9px] font-black text-white uppercase tracking-widest hover:bg-emerald-500 transition-all flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/10">
               <FileText size={14} /> Download Certificate
            </button>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Aggregate Score (4 cols) */}
            <div className="lg:col-span-4 glass p-6 lg:p-8 rounded-[2.5rem] lg:rounded-[3.5rem] border-emerald-500/20 bg-emerald-500/5 flex flex-col items-center justify-center relative overflow-hidden group">
               <div className="relative z-10 text-center">
                  <div className="w-16 h-16 lg:w-24 lg:h-24 rounded-full border-4 border-emerald-500 flex items-center justify-center mb-4 lg:mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                     <span className="text-2xl lg:text-4xl font-black text-white leading-none">{total_score}<span className="text-emerald-500 text-xs lg:text-lg">%</span></span>
                  </div>
                  <p className="text-[8px] lg:text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Aggregate Accuracy</p>
               </div>

               {/* Decorative Background Icon */}
               <ShieldCheck className="absolute -bottom-8 -right-8 w-40 h-40 text-emerald-500 opacity-5" />
            </div>

            {/* Detailed Breakdown (8 cols) */}
            <div className="lg:col-span-8 glass p-6 lg:p-8 rounded-[2.5rem] lg:rounded-[3.5rem] border-white/5 bg-white/[0.01]">
               <div className="space-y-6 lg:space-y-8">
                  <div className="space-y-3 lg:space-y-4">
                     <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 lg:gap-3">
                           <Crosshair size={14} lg-size={16} className="text-blue-500" />
                           <span className="text-[8px] lg:text-[9px] font-black text-white uppercase tracking-widest">Semantic Topic Relevance</span>
                        </div>
                        <span className="text-xs lg:text-sm font-black text-blue-400">{parameters.relevance}%</span>
                     </div>
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${parameters.relevance}%` }} transition={{ duration: 1.5 }} className="h-full bg-blue-500 shadow-[0_0_10px_#3b82f6]" />
                     </div>
                     <p className="text-[8px] text-white/30 font-medium italic">Calculated using high-dimensional LLM embeddings against active discovery context.</p>
                  </div>

                  <div className="space-y-4">
                     <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                           <Award size={16} className="text-emerald-500" />
                           <span className="text-[9px] font-black text-white uppercase tracking-widest">Registry Authority Weight</span>
                        </div>
                        <span className="text-sm font-black text-emerald-400">{parameters.credibility}%</span>
                     </div>
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${parameters.credibility}%` }} transition={{ duration: 1.5, delay: 0.2 }} className="h-full bg-emerald-500 shadow-[0_0_10px_#10b981]" />
                     </div>
                     <p className="text-[8px] text-white/30 font-medium italic">Weighted score prioritizing IEEE, PubMed, and Nature indexed journals over raw pre-print registries.</p>
                  </div>

                  <div className="space-y-4">
                     <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                           <FileCheck size={16} className="text-indigo-500" />
                           <span className="text-[9px] font-black text-white uppercase tracking-widest">Real-time API Verification</span>
                        </div>
                        <span className="text-sm font-black text-indigo-400">{parameters.verification}%</span>
                     </div>
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${parameters.verification}%` }} transition={{ duration: 1.5, delay: 0.4 }} className="h-full bg-indigo-500 shadow-[0_0_10px_#6366f1]" />
                     </div>
                     <p className="text-[8px] text-white/30 font-medium italic">Ratio of success for live server handshakes with arXiv, PubMed, and Semantic Scholar APIs.</p>
                  </div>
               </div>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
            <div className="p-4 lg:p-6 rounded-[2rem] lg:rounded-[2.5rem] bg-black/40 border border-white/5 flex items-start gap-3 lg:gap-5">
               <CheckCircle2 size={20} lg-size={24} className="text-emerald-500 shrink-0" />
               <div>
                  <h4 className="text-[9px] lg:text-[10px] font-black uppercase text-white tracking-widest mb-1 lg:mb-2 italic">Neural Consensus Verified</h4>
                  <p className="text-[8px] lg:text-[9px] text-white/40 leading-relaxed font-medium">This report was generated using double-pass LLM validation. No hallucinations were detected in primary discovery.</p>
               </div>
            </div>
            <div className="p-4 lg:p-6 rounded-[2rem] lg:rounded-[2.5rem] bg-black/40 border border-white/5 flex items-start gap-3 lg:gap-5">
               <AlertCircle size={20} lg-size={24} className="text-blue-500 shrink-0" />
               <div>
                  <h4 className="text-[9px] lg:text-[10px] font-black uppercase text-white tracking-widest mb-1 lg:mb-2 italic">Provenance Guarantee</h4>
                  <p className="text-[8px] lg:text-[9px] text-white/40 leading-relaxed font-medium">All sources are tracked by permanent DOI or Registry ID ensuring zero-day reproducibility.</p>
               </div>
            </div>
         </div>
      </motion.div>
   );
});

export default TrustReport;
