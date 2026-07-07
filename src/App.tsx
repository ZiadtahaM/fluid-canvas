import React, { useCallback } from 'react';
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Background,
  Controls,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import StandardNode from './components/StandardNode';
import CaptureNode from './components/CaptureNode';
import MetadataNode from './components/MetadataNode';

const nodeTypes = {
  standard: StandardNode,
  capture: CaptureNode,
  metadata: MetadataNode,
};

const initialNodes = [
  {
    id: '1',
    type: 'standard',
    position: { x: 150, y: 220 },
    data: {
      nodeId: 'NODE_0x4F2',
      title: 'Quantum Entanglement Patterns',
      content: 'Initial observations indicate a non-linear decay in spectral density across the primary axis.',
      tags: ['PHYSICS', 'OBSERVATION'],
    },
  },
  {
    id: '2',
    type: 'capture',
    position: { x: 450, y: 420 },
    data: {
      title: 'Neural Synapse Mapping',
      content: 'The intersection of digital consciousness and biological latency...',
    },
  },
  {
    id: '3',
    type: 'metadata',
    position: { x: 850, y: 320 },
    data: {
      nodeId: 'REF_882',
      title: 'Metadata Archive',
      progress1: '75%',
      progress2: '50%',
    },
  },
];

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#81ecff', strokeWidth: 2, filter: 'drop-shadow(0 0 4px #00e3fd)' } },
  { id: 'e2-3', source: '2', target: '3', animated: true, style: { stroke: '#cc7aff', strokeWidth: 2, filter: 'drop-shadow(0 0 4px #aa19f9)' } },
];

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#81ecff', strokeWidth: 2, filter: 'drop-shadow(0 0 4px #00e3fd)' } }, eds)),
    [setEdges],
  );

  return (
    <div className="h-screen w-screen bg-background text-on-background font-body overflow-hidden flex flex-col">
      {/* TopAppBar Shell */}
      <header className="fixed top-0 w-full flex justify-between items-center px-6 h-16 z-50 bg-black/40 backdrop-blur-md shadow-[0_8px_32px_rgba(0,229,255,0.08)]">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold bg-gradient-to-br from-cyan-400 to-cyan-700 bg-clip-text text-transparent font-headline tracking-tight">
            The Fluid Canvas
          </span>
        </div>
        <nav className="hidden md:flex gap-8 items-center">
          <a className="text-cyan-400 font-bold font-headline tracking-tight transition-colors hover:bg-neutral-800/50 px-3 py-1 rounded" href="#">Canvas</a>
          <a className="text-neutral-400 font-headline tracking-tight transition-colors hover:bg-neutral-800/50 px-3 py-1 rounded" href="#">Library</a>
          <a className="text-neutral-400 font-headline tracking-tight transition-colors hover:bg-neutral-800/50 px-3 py-1 rounded" href="#">Timeline</a>
        </nav>
        <div className="flex items-center gap-4">
          <button className="p-2 text-cyan-400 hover:bg-neutral-800/50 rounded-full transition-colors active:scale-95 duration-200">
            <span className="material-symbols-outlined">cloud_done</span>
          </button>
          <button className="p-2 text-cyan-400 hover:bg-neutral-800/50 rounded-full transition-colors active:scale-95 duration-200">
            <span className="material-symbols-outlined">account_circle</span>
          </button>
        </div>
      </header>

      {/* SideNavBar Shell */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-[#131315] border-r border-neutral-800/20 flex flex-col py-8 gap-6 z-40 pt-20">
        <div className="px-6 mb-4">
          <h2 className="text-cyan-400 font-black font-headline text-sm uppercase tracking-widest">Celestial Cartographer</h2>
          <p className="text-[10px] font-label text-neutral-500 uppercase tracking-tighter">Deep Void Phase</p>
        </div>
        <nav className="flex flex-col gap-1">
          <a className="text-cyan-400 border-l-2 border-cyan-400 pl-4 py-3 flex items-center gap-3 font-headline text-sm uppercase tracking-widest hover:text-cyan-300 hover:bg-neutral-800/30 transition-all duration-300" href="#">
            <span className="material-symbols-outlined">space_dashboard</span>
            <span>Canvas</span>
          </a>
          <a className="text-neutral-500 pl-4 py-3 flex items-center gap-3 font-headline text-sm uppercase tracking-widest hover:text-cyan-300 hover:bg-neutral-800/30 transition-all duration-300" href="#">
            <span className="material-symbols-outlined">auto_stories</span>
            <span>Library</span>
          </a>
          <a className="text-neutral-500 pl-4 py-3 flex items-center gap-3 font-headline text-sm uppercase tracking-widest hover:text-cyan-300 hover:bg-neutral-800/30 transition-all duration-300" href="#">
            <span className="material-symbols-outlined">timeline</span>
            <span>Timeline</span>
          </a>
        </nav>
        <div className="mt-auto px-6 mb-20">
          <button className="w-full bg-gradient-to-br from-primary to-primary-dim text-on-primary-fixed py-3 rounded-lg font-headline font-bold uppercase text-xs tracking-widest hover:opacity-90 transition-opacity">
            New Node
          </button>
          <a className="mt-6 flex items-center gap-3 text-neutral-500 font-headline text-xs uppercase tracking-widest hover:text-cyan-300 transition-colors" href="#">
            <span className="material-symbols-outlined">settings</span>
            <span>Settings</span>
          </a>
        </div>
      </aside>

      {/* Main Canvas Area */}
      <main className="flex-1 ml-64 mr-80 mt-16 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-background dot-grid"
        >
          <Controls className="!bg-surface-container-high !border-outline-variant/20 !fill-primary" />
        </ReactFlow>

        {/* Floating HUD Overlay */}
        <div className="absolute bottom-8 right-8 z-50">
          <div className="bg-surface-bright/40 backdrop-blur-xl p-2 rounded-full border border-primary/20 flex gap-2 shadow-2xl">
            <button className="w-10 h-10 rounded-full flex items-center justify-center bg-primary text-on-primary-fixed hover:shadow-[0_0_15px_#81ecff] transition-all">
              <span className="material-symbols-outlined">add</span>
            </button>
            <button className="w-10 h-10 rounded-full flex items-center justify-center text-primary hover:bg-primary/10 transition-all">
              <span className="material-symbols-outlined">auto_fix_high</span>
            </button>
            <button className="w-10 h-10 rounded-full flex items-center justify-center text-primary hover:bg-primary/10 transition-all">
              <span className="material-symbols-outlined">share</span>
            </button>
          </div>
        </div>
      </main>

      {/* Right Side Panel */}
      <aside className="fixed right-0 top-16 h-[calc(100vh-64px)] w-80 bg-surface-container-low flex flex-col z-40">
        <div className="p-6 border-b border-outline-variant/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-headline font-bold text-lg tracking-tight">Local Connection</h2>
            <div className="flex items-center gap-2 px-2 py-1 bg-primary/10 rounded-full">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <span className="text-[10px] font-label text-primary uppercase font-bold">Active</span>
            </div>
          </div>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-4 bg-surface-container-high rounded-xl hover:bg-surface-bright transition-colors group">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform">article</span>
                <div className="text-left">
                  <div className="text-sm font-headline font-medium text-on-surface">Capture Full Text</div>
                  <div className="text-[10px] text-on-surface-variant font-label">EXTRACT_ALL_NODES</div>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline-variant text-sm">chevron_right</span>
            </button>
            <button className="w-full flex items-center justify-between p-4 bg-surface-container-high rounded-xl hover:bg-surface-bright transition-colors group">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-tertiary group-hover:scale-110 transition-transform">bookmark</span>
                <div className="text-left">
                  <div className="text-sm font-headline font-medium text-on-surface">Bookmark Only</div>
                  <div className="text-[10px] text-on-surface-variant font-label">SAVE_COORDINATES</div>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline-variant text-sm">chevron_right</span>
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[10px] font-label text-neutral-500 uppercase tracking-widest">Recent Stream</span>
            <span className="material-symbols-outlined text-sm text-neutral-500">history</span>
          </div>
          <div className="space-y-4">
            <div className="p-3 bg-surface-container-lowest/50 rounded-lg border-l-2 border-primary">
              <div className="text-[10px] font-label text-primary mb-1">2m ago • nytimes.com</div>
              <div className="text-xs font-body text-on-surface-variant line-clamp-2">Research into large language models and their impact on...</div>
            </div>
            <div className="p-3 bg-surface-container-lowest/50 rounded-lg border-l-2 border-tertiary">
              <div className="text-[10px] font-label text-tertiary mb-1">15m ago • arxiv.org</div>
              <div className="text-xs font-body text-on-surface-variant line-clamp-2">Neural architecture search via reinforcement learning...</div>
            </div>
            <div className="p-3 bg-surface-container-lowest/50 rounded-lg border-l-2 border-outline-variant">
              <div className="text-[10px] font-label text-neutral-500 mb-1">1h ago • github.com</div>
              <div className="text-xs font-body text-on-surface-variant line-clamp-2">A high-performance implementation of vector indexing...</div>
            </div>
          </div>
        </div>
        <div className="p-4 bg-surface-container-lowest/30">
          <div className="text-[9px] font-label text-center text-neutral-600 uppercase">Synchronizing with Celestial Core V2.4</div>
        </div>
      </aside>

      {/* BottomNavBar Shell */}
      <footer className="fixed bottom-0 w-full flex justify-around items-center h-20 px-4 pb-safe z-50 bg-[#0e0e10]/80 backdrop-blur-lg border-t border-cyan-400/20 shadow-[0_-4px_20px_rgba(0,229,255,0.1)]">
        <button className="flex flex-col items-center justify-center text-neutral-500 font-label text-[10px] hover:bg-cyan-900/20 transition-all hover:scale-105">
          <span className="material-symbols-outlined mb-1">construction</span>
          <span>Tools</span>
        </button>
        <button className="flex flex-col items-center justify-center bg-cyan-950/30 text-cyan-400 rounded-xl px-4 py-1 font-label text-[10px] hover:scale-105 transition-all">
          <span className="material-symbols-outlined mb-1">layers</span>
          <span>Layers</span>
        </button>
        <button className="flex flex-col items-center justify-center text-neutral-500 font-label text-[10px] hover:bg-cyan-900/20 transition-all hover:scale-105">
          <span className="material-symbols-outlined mb-1">map</span>
          <span>Mini-Map</span>
        </button>
        <button className="flex flex-col items-center justify-center text-neutral-500 font-label text-[10px] hover:bg-cyan-900/20 transition-all hover:scale-105">
          <span className="material-symbols-outlined mb-1">open_in_full</span>
          <span>Expand</span>
        </button>
      </footer>
    </div>
  );
}
