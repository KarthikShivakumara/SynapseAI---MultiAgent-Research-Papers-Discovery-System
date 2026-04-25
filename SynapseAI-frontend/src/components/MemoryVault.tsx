'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, BrainCircuit, Database, Trash2, 
  ChevronLeft, ChevronRight, Menu 
} from 'lucide-react';

interface MemoryVaultProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  history: any[];
  activeTopic: string;
  loadSession: (id: number) => void;
  onClear: () => void;
  onShowArchives: () => void;
}

const MemoryVault = React.memo(({ 
  isOpen, 
  setIsOpen, 
  history, 
  activeTopic, 
  loadSession, 
  onClear,
  onShowArchives
}: MemoryVaultProps) => {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <motion.div 
      animate={{ width: isMobile ? '100%' : (isOpen ? '300px' : '80px') }}
      className="flex flex-col h-full relative transition-all duration-500 ease-in-out"
    >
      <div className="glass rounded-[2rem] lg:rounded-[2.5rem] p-4 lg:p-6 flex-1 flex flex-col border-white/5 bg-black/20 overflow-hidden relative">
        {/* Toggle Button */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={`absolute top-6 right-6 p-2.5 rounded-xl hover:bg-white/5 text-white/40 hover:text-white transition-all z-20 ${isMobile ? 'hidden' : ''}`}
        >
          {isOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
        </button>

        {/* Header */}
        <div className="flex items-center gap-4 mb-6 lg:mb-10 mt-1">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-500">
            <Database size={20} />
          </div>
          <AnimatePresence>
            {isOpen && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                <h2 className="text-[12px] font-black uppercase tracking-[0.3em] text-white italic">Memory Vault</h2>
                <span className="text-[7px] font-black uppercase tracking-widest text-white/20">Knowledge Records</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto space-y-3 custom-scroll pr-2">
          {history.map((item, idx) => (
            <button
              key={idx}
              onClick={() => loadSession(item.id)}
              className={`w-full text-left p-4 rounded-[1.5rem] border transition-all group flex items-start gap-4 ${
                activeTopic === item.topic 
                ? 'bg-blue-600/10 border-blue-500/40 shadow-lg shadow-blue-500/5' 
                : 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/10'
              }`}
            >
              <div className={`mt-0.5 p-2 rounded-lg transition-colors ${
                activeTopic === item.topic ? 'text-blue-500 bg-blue-500/10' : 'text-white/20 group-hover:text-white/40'
              }`}>
                <BrainCircuit size={16} />
              </div>
              {isOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 min-w-0">
                  <p className={`text-[11px] font-bold truncate tracking-tight ${
                    activeTopic === item.topic ? 'text-white' : 'text-white/40 group-hover:text-white/70'
                  }`}>
                    {item.topic}
                  </p>
                  <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mt-1">Session v.{item.id}</p>
                </motion.div>
              )}
            </button>
          ))}

          {history.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 opacity-20">
              <Database size={32} />
              {isOpen && <p className="text-[8px] font-black uppercase tracking-[0.3em] mt-4">Registry Empty</p>}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="mt-6 pt-6 border-t border-white/5 space-y-3 px-1">
          <button 
            onClick={onShowArchives}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-2xl bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-black transition-all group"
          >
            <History size={16} className="group-hover:rotate-[-45deg] transition-transform" />
            {isOpen && <span className="text-[10px] font-black uppercase tracking-widest">History Portal</span>}
          </button>
          
          <button 
            onClick={onClear}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-2xl bg-red-500/5 border border-red-500/10 text-red-500/40 hover:text-red-500 hover:bg-red-500/10 transition-all group"
          >
            <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
            {isOpen && <span className="text-[10px] font-black uppercase tracking-widest">Wipe Core</span>}
          </button>
        </div>
      </div>
    </motion.div>
  );
});

export default MemoryVault;
