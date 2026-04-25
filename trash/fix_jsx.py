import sys

file_path = r'c:\Users\karth\OneDrive\Desktop\HackVerse-Project\frontend\src\app\page.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Correct Comparison Block
comparison_block = """                  {activeTab === 'comparison' && (
                    <motion.div
                      key="comparison"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-8"
                    >
                      <div className="flex flex-col gap-6">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Technical Matrix Registry</h2>
                            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mt-1">Select 2-4 papers to synthesize findings</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{compareSelection.length} / 4 Selected</span>
                            {compareSelection.length >= 2 && (
                              <button 
                                onClick={handleCompare}
                                disabled={comparing}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-[10px] font-black uppercase tracking-widest text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
                              >
                                {comparing ? <Cpu className="animate-spin" size={14} /> : <Zap size={14} />}
                                {comparing ? "Synthesizing..." : "Synthesize Matrix"}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Selection Pool */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {papers.map((paper, idx) => {
                            const isSelected = compareSelection.some(p => p.title === paper.title);
                            return (
                              <button
                                key={idx}
                                onClick={() => {
                                  if (isSelected) {
                                    setCompareSelection(compareSelection.filter(p => p.title !== paper.title));
                                  } else {
                                    if (compareSelection.length >= 4) {
                                      alert("Maximum 4 papers for matrix synthesis.");
                                      return;
                                    }
                                    setCompareSelection([...compareSelection, paper]);
                                  }
                                }}
                                className={`p-5 rounded-[2rem] border text-left transition-all relative overflow-hidden group ${
                                  isSelected 
                                    ? 'bg-blue-600/10 border-blue-500/50 ring-1 ring-blue-500/20' 
                                    : 'bg-white/[0.02] border-white/5 hover:border-white/20'
                                }`}
                              >
                                <div className="flex justify-between items-start gap-4 mb-3 relative z-10">
                                  <h3 className={`text-[11px] font-bold leading-tight line-clamp-2 ${isSelected ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{paper.title}</h3>
                                  <div className={`shrink-0 p-1.5 rounded-lg ${isSelected ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-600'}`}>
                                    {isSelected ? <CheckCircle2 size={12} /> : <Plus size={12} />}
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 relative z-10">
                                  <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">{paper.year}</span>
                                  <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">{paper.citations} Citations</span>
                                </div>
                                {isSelected && (
                                  <motion.div 
                                    layoutId="active-selection"
                                    className="absolute inset-0 bg-blue-600/5 pointer-events-none"
                                  />
                                )}
                              </button>
                            );
                          })}
                          {papers.length === 0 && (
                            <div className="col-span-full glass p-10 rounded-[2.5rem] border-dashed border-2 border-white/5 flex flex-col items-center justify-center opacity-30">
                              <Database size={24} className="mb-4" />
                              <p className="text-[9px] font-black uppercase tracking-widest">No papers discovered yet</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Results Section */}
                      <AnimatePresence>
                        {comparisonData.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6 pt-10 border-t border-white/5"
                          >
                            <div className="flex items-center justify-between">
                              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">Cross-Research Matrix</h2>
                              <button 
                                onClick={() => {
                                  const doc = new jsPDF() as any;
                                  doc.setFontSize(20);
                                  doc.text('SynapseAI Research Comparison', 20, 20);
                                  doc.setFontSize(10);
                                  doc.text(`Topic: ${activeTopic}`, 20, 30);
                                  
                                  const headers = ['Feature', ...compareSelection.map((p, i) => `Paper ${i+1}`)];
                                  const tableData = comparisonData.map(d => [d.feature, ...d.values]);
                                  
                                  doc.autoTable({
                                    head: [headers],
                                    body: tableData,
                                    startY: 40,
                                    theme: 'grid',
                                    styles: { fontSize: 8 }
                                  });
                                  doc.save('synapse-comparison.pdf');
                                }}
                                className="flex items-center gap-2 px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                              >
                                <Download size={14} /> Download Report
                              </button>
                            </div>

                            <div className="glass rounded-[2rem] overflow-x-auto border-white/5 shadow-2xl">
                              <table className="w-full text-left border-collapse min-w-[800px]">
                                <thead>
                                  <tr className="bg-white/5">
                                    <th className="px-6 py-5 text-[9px] font-black uppercase tracking-widest text-slate-400 sticky left-0 bg-[#0a0a0c] z-10 border-r border-white/5">Comparison Factor</th>
                                    {compareSelection.map((paper, i) => (
                                      <th key={i} className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-blue-400">
                                        {paper.title.length > 35 ? paper.title.substring(0, 35) + '...' : paper.title}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {comparisonData.map((row: any, idx: number) => (
                                    <tr key={idx} className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                                      <td className="px-6 py-4 text-[10px] font-bold text-slate-300 sticky left-0 bg-[#0a0a0c] z-10 border-r border-white/5">{row.feature}</td>
                                      {row.values.map((val: string, vIdx: number) => (
                                        <td key={vIdx} className="px-6 py-4 text-[11px] text-slate-400 italic leading-relaxed">
                                          {val}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )\n"""

# We'll replace from line index 762 to index 910 inclusive
# (Line numbers are 1-based, Select-Object Index is 0-based)
# Based on previous view_file:
# 763 starts comparison
# 911 ends comparison

new_lines = lines[:762] + [comparison_block] + lines[911:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)

print("Success")
