'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Table, X, Check, Paperclip, Plus, Layers, ArrowRight } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const ComparisonView = React.memo(({ comparisonData, papers, allPapers = [], onToggleSelection, onGenerate, isComparing, onClear }: any) => {
  
  const handleExport = () => {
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

    addWatermark(doc);
    doc.setFontSize(26);
    doc.setTextColor(37, 99, 235);
    doc.text("TECHNICAL AUDIT MATRIX", margin, 25);
    
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text(`SYNTHESIS OF ${papers.length} NEURAL RECORDS`, margin, 35);
    doc.setDrawColor(37, 99, 235);
    doc.line(margin, 40, pageWidth - margin, 40);

    let cursorY = 55;

    comparisonData.forEach((row: any, idx: number) => {
      if (cursorY > pageHeight - 60) { doc.addPage(); addWatermark(doc); cursorY = 20; }

      doc.setFontSize(14);
      doc.setTextColor(16, 185, 129);
      doc.text(`DIMENSION ${idx + 1}: ${row.feature.toUpperCase()}`, margin, cursorY);
      cursorY += 10;

      const body = papers.map((p: any, i: number) => [
        `ID-0${i+1}`,
        p.title.substring(0, 50) + '...',
        row.values[i]
      ]);

      doc.autoTable({
        startY: cursorY,
        margin: { left: margin },
        head: [['Code', 'Target Paper', 'Detailed Finding']],
        body: body,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 4 },
        columnStyles: { 0: { cellWidth: 15, fontStyle: 'bold' }, 1: { cellWidth: 40 }, 2: { cellWidth: 'auto' } },
        headStyles: { fillColor: [37, 99, 235] }
      });

      cursorY = (doc as any).lastAutoTable.finalY + 15;
    });
    
    doc.save(`Technical_Audit_Matrix.pdf`);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-32">
      
      {/* Paper Selection Panel */}
      <div className="glass p-8 rounded-[3rem] border-white/5 bg-white/[0.01]">
         <div className="flex items-center justify-between mb-8">
            <div className="flex flex-col">
               <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 italic leading-none">Neural Selection Panel</h2>
               <span className="text-[14px] font-black text-white mt-2 uppercase tracking-tighter italic">Select 2-5 papers for synthesis</span>
            </div>
            {papers.length >= 2 && (
               <button 
                 onClick={onGenerate}
                 disabled={isComparing}
                 className="px-8 py-3 bg-blue-600 rounded-2xl text-[10px] font-black text-white uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/20 hover:bg-blue-500 hover:scale-105 transition-all flex items-center gap-3 disabled:opacity-50"
               >
                 <Layers size={16} /> Generate Matrix Analysis
               </button>
            )}
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {allPapers.map((paper: any, i: number) => {
               const isSelected = papers.some((p: any) => p.title === paper.title);
               return (
                  <motion.div 
                    key={i}
                    onClick={() => onToggleSelection(paper)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 ${
                      isSelected ? 'bg-blue-600/10 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]' : 'bg-white/[0.02] border-white/5 hover:border-white/20'
                    }`}
                  >
                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                       isSelected ? 'bg-blue-600 border-blue-400 text-white' : 'bg-white/5 border-white/10 text-white/10'
                     }`}>
                        {isSelected ? <Check size={14} /> : <Plus size={14} />}
                     </div>
                     <span className={`text-[10px] font-black uppercase tracking-tight italic line-clamp-2 leading-snug ${isSelected ? 'text-white' : 'text-white/40'}`}>
                        {paper.title}
                     </span>
                  </motion.div>
               );
            })}
         </div>
      </div>

      <AnimatePresence mode="wait">
        {comparisonData && comparisonData.length > 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-3">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400 italic">Synthesized Matrix</h3>
                <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Optimized for Comparison</span>
              </div>
              <button 
                onClick={handleExport} 
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 rounded-2xl text-[9px] font-black text-white uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl"
              >
                <Download size={14} /> Export Technical Matrix
              </button>
            </div>

            <div className="glass rounded-[3rem] border-white/5 overflow-hidden bg-white/[0.01]">
              <div className="overflow-x-auto custom-scroll">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/[0.03]">
                      <th className="p-8 text-[10px] font-black text-white/20 uppercase tracking-[0.4em] border-b border-white/5 min-w-[180px]">Feature Vector</th>
                      {papers.map((p: any, i: number) => (
                        <th key={i} className="p-8 text-[11px] font-black text-blue-400 border-b border-white/5 bg-blue-500/5 min-w-[220px]">
                          <div className="flex items-center gap-2 mb-2">
                             <span className="px-2 py-0.5 bg-blue-500 text-white text-[7px] font-black rounded-md">ID-0{i+1}</span>
                          </div>
                          <div className="line-clamp-2 text-white uppercase italic tracking-tighter leading-tight bg-white/5 p-2 rounded-lg">{p.title}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonData.map((row: any, ridx: number) => (
                      <tr key={ridx} className="border-b border-white/5 group hover:bg-white/[0.02] transition-colors">
                        <td className="p-8 text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/[0.02] border-r border-white/5">
                          {row.feature}
                        </td>
                        {row.values.map((val: string, vidx: number) => (
                          <td key={vidx} className="p-8 text-[12px] text-white/60 leading-relaxed font-medium italic group-hover:text-white transition-colors border-r border-white/5 last:border-r-0">
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[200px] flex flex-col items-center justify-center opacity-20 bg-white/[0.02] border border-dashed border-white/10 rounded-[3rem]">
            <Table size={40} className="mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest">Select papers above to generate the intelligence matrix</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

export default ComparisonView;
