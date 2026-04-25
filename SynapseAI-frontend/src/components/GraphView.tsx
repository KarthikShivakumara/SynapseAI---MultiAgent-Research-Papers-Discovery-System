'use client';
import React, { useCallback, useEffect, useState } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  MarkerType,
  Handle,
  Position
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Book, User, Cpu, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

// Custom Node for Papers
const PaperNode = ({ data }: any) => (
  <div
    onClick={() => data.url && window.open(data.url, '_blank')}
    className="px-4 py-3 shadow-xl rounded-xl bg-blue-600/10 border border-blue-500/30 backdrop-blur-xl min-w-[150px] group transition-all hover:border-blue-500 active:scale-95 cursor-pointer"
  >
    <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-blue-500 border-none" />
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400">
        <Book size={16} />
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-0.5">Research Paper</p>
        <p className="text-[11px] font-bold text-white leading-tight">{data.label}</p>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-blue-500 border-none" />
  </div>
);

// Custom Node for Authors
const AuthorNode = ({ data }: any) => (
  <div className="px-4 py-2 shadow-lg rounded-full bg-emerald-600/10 border border-emerald-500/30 backdrop-blur-xl group transition-all hover:border-emerald-500">
    <Handle type="target" position={Position.Top} className="w-1.5 h-1.5 !bg-emerald-500 border-none" />
    <div className="flex items-center gap-2">
      <User size={12} className="text-emerald-500" />
      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-tighter">{data.label}</p>
    </div>
    <Handle type="source" position={Position.Bottom} className="w-1.5 h-1.5 !bg-emerald-500 border-none" />
  </div>
);

// Custom Node for the Core
const CoreNode = ({ data }: any) => (
  <div className="w-36 h-36 rounded-full bg-black flex flex-col items-center justify-center text-center p-4 border-2 border-blue-500/50 shadow-[0_0_60px_rgba(37,99,235,0.3)] group relative overflow-visible">
    <div className="absolute inset-0 rounded-full border border-blue-500/20 animate-ping opacity-20 pointer-events-none" />
    <div className="w-16 h-16 mb-2">
      <img src="/logo.png" alt="Hub Logo" className="w-full h-full object-contain" />
    </div>
    <div className="flex flex-col">
      <span className="text-[10px] font-black text-white uppercase tracking-[0.3em] drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]">SynapseAI</span>
      <span className="text-[8px] font-black text-blue-500/80 uppercase tracking-widest mt-1">Hub</span>
    </div>
    <Handle type="source" position={Position.Bottom} className="w-0 h-0 opacity-0" />
    <Handle type="source" position={Position.Top} className="w-0 h-0 opacity-0" />
    <Handle type="source" position={Position.Left} className="w-0 h-0 opacity-0" />
    <Handle type="source" position={Position.Right} className="w-0 h-0 opacity-0" />
  </div>
);

const nodeTypes = {
  paper: PaperNode,
  author: AuthorNode,
  input: CoreNode,
};

export default function GraphView({ data }: { data?: any }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (data && data.nodes && data.nodes.length > 0) {
      const styledEdges = data.edges.map((edge: any) => ({
        ...edge,
        animated: edge.animated || false,
        style: {
          stroke: edge.source === 'core' ? 'rgba(37, 99, 235, 0.4)' : 'rgba(16, 185, 129, 0.2)',
          strokeWidth: edge.source === 'core' ? 2 : 1
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edge.source === 'core' ? '#2563eb' : '#10b981',
        },
      }));

      setNodes(data.nodes);
      setEdges(styledEdges || []);
    } else {
      setNodes([]);
      setEdges([]);
    }
  }, [data, setNodes, setEdges]);

  return (
    <div className="w-full h-full glass rounded-[2.5rem] overflow-hidden min-h-[500px] border-white/5 shadow-2xl relative bg-[#020204]">
      {(!nodes || nodes.length === 0) ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-32 h-32 bg-blue-600/10 rounded-3xl border border-blue-500/20 flex items-center justify-center text-blue-500"
          >
            <Cpu size={64} className="animate-pulse" />
          </motion.div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-blue-500/50">Neural Core Idle</p>
        </div>
      ) : (
        <>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            fitView
            className="bg-[#020204]"
          >
            <Background color="#1e1e2e" gap={24} size={1} />
            <Controls className="!bg-[#0a0a0c] !border-white/10 !fill-white !bottom-6 !left-6 !shadow-2xl rounded-xl overflow-hidden [&>button]:!bg-[#0a0a0c] [&>button]:!border-white/5 [&>button:hover]:!bg-white/10" />
          </ReactFlow>

          <div className="absolute top-6 right-6 flex flex-col gap-2 p-4 glass rounded-2xl pointer-events-none z-10">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded bg-blue-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Research Nodes</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Author Bridges</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
