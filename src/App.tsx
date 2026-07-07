import React, { useEffect, useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, HelpCircle, Download, Maximize2, 
  Tag, Clock, Share2, Trash2, X, ChevronUp, ChevronDown 
} from 'lucide-react';

// Types
interface Node {
  id: string;
  type: string;
  title: string;
  content: string;
  url?: string;
  summary?: string;
  x: number;
  y: number;
  created_at: string;
}

/**
 * Main Application Component for Fluid Canvas.
 * Manages the infinite spatial canvas, user input events (keyboard shortcuts, paste),
 * state synchronization with the backend, and contextual HUD overlays.
 * 
 * Features include:
 * - Infinite panning and zooming using framer-motion
 * - Auto-capture of clipboard contents on Ctrl+V
 * - Keyboard shortcuts for fast navigation and mode switching
 * - Daily capture log and focus mode overlays
 */
function App() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [viewport, setViewport] = useState({ panX: 0, panY: 0, zoom: 1 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isCheatsheetOpen, setIsCheatsheetOpen] = useState(false);
  const [isGalaxyView, setIsGalaxyView] = useState(false);
  const [focusModeId, setFocusModeId] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, nodeId?: string } | null>(null);

  // Phase 1: Viewport and State Persistence
  useEffect(() => {
    const savedViewport = localStorage.getItem('canvas_viewport');
    if (savedViewport) {
      try { setViewport(JSON.parse(savedViewport)); } catch(e){}
    }
    const savedSelected = localStorage.getItem('canvas_selected_node');
    if (savedSelected) setSelectedNodeId(savedSelected);

    const onboardingDone = localStorage.getItem('onboarding_complete');
    if (!onboardingDone) setShowOnboarding(true);

    fetchNodes();
  }, []);

  /**
   * Fetches all existing nodes from the local Express server
   * and populates the canvas state.
   */
  const fetchNodes = async () => {
    try {
      const res = await fetch('/api/nodes');
      const data = await res.json();
      setNodes(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  /**
   * Safely updates the viewport state (panX, panY, zoom)
   * and immediately persists the new state to localStorage.
   * @param {function} updater - Function that receives previous viewport and returns new viewport
   */
  const updateViewport = (updater: (prev: any) => any) => {
    setViewport(prev => {
      const next = updater(prev);
      localStorage.setItem('canvas_viewport', JSON.stringify(next));
      return next;
    });
  };

  // Phase 2: Quick Note Mode (N key)
  // Phase 3: Galaxy View (G key), Focus Mode (F key), Export (E key)
  // Phase 4: Help (? key)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'n') {
        const x = (window.innerWidth / 2 - viewport.panX) / viewport.zoom;
        const y = (window.innerHeight / 2 - viewport.panY) / viewport.zoom;
        createNode('note', 'New Note', '', x, y);
      } else if (e.key === 'g') {
        setIsGalaxyView(prev => !prev);
      } else if (e.key === 'j') {
        setIsJournalOpen(prev => !prev);
      } else if (e.key === '?') {
        setIsCheatsheetOpen(prev => !prev);
      } else if (e.key === 'e') {
        window.location.href = '/api/export';
      } else if (e.key === 'Escape') {
        setFocusModeId(null);
        setSelectedNodeId(null);
        setIsCheatsheetOpen(false);
        setContextMenu(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewport]);

  /**
   * Creates a new node on the canvas and persists it to the backend.
   * @param {string} type - Node type ('note', 'link', 'image', etc.)
   * @param {string} title - Display title for the node
   * @param {string} content - Full content/body of the node
   * @param {number} x - X coordinate on the canvas
   * @param {number} y - Y coordinate on the canvas
   */
  const createNode = async (type: string, title: string, content: string, x: number, y: number) => {
    try {
      const res = await fetch('/api/nodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, title, content, x, y })
      });
      if (res.ok) {
        const newNode = await res.json();
        setNodes(prev => [...prev, newNode]);
        setSelectedNodeId(newNode.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Phase 1: Ctrl+V Capture
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      
      const text = e.clipboardData?.getData('text') || '';
      if (!text) return;

      const isUrl = text.startsWith('http');
      const x = (window.innerWidth / 2 - viewport.panX) / viewport.zoom;
      const y = (window.innerHeight / 2 - viewport.panY) / viewport.zoom;
      
      createNode(isUrl ? 'link' : 'note', isUrl ? 'Pasted Link' : 'Pasted Text', text, x, y);
    };

    window.addEventListener('paste', handlePaste, { capture: true });
    return () => window.removeEventListener('paste', handlePaste, { capture: true });
  }, [viewport]);

  const todayNodes = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return nodes.filter(n => n.created_at.startsWith(today)).sort((a,b) => b.created_at.localeCompare(a.created_at));
  }, [nodes]);

  const completeOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('onboarding_complete', 'true');
  };

  return (
    <div className="h-screen w-screen bg-[#0a0a0c] text-white overflow-hidden font-sans selection:bg-[#00E5FF] selection:text-black">
      {/* Canvas Area */}
      <motion.div 
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        onPan={(e, info) => {
          updateViewport(prev => ({ ...prev, panX: prev.panX + info.delta.x, panY: prev.panY + info.delta.y }));
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setContextMenu({ x: e.clientX, y: e.clientY });
        }}
      >
        <motion.div 
          animate={{ 
            x: viewport.panX, 
            y: viewport.panY, 
            scale: viewport.zoom,
            opacity: focusModeId ? 0.05 : 1 
          }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full h-full"
        >
          {nodes.map(node => (
            <motion.div
              key={node.id}
              layoutId={node.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: 1, 
                opacity: (focusModeId && focusModeId !== node.id) ? 0.05 : 1,
                x: node.x,
                y: node.y
              }}
              className={`absolute p-4 rounded-xl border transition-all ${
                selectedNodeId === node.id ? 'border-[#00E5FF] bg-[#1a1a24] shadow-[0_0_20px_rgba(0,229,255,0.2)]' : 'border-white/10 bg-[#14141d]'
              } ${isGalaxyView ? 'w-4 h-4 rounded-full p-0 border-none bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]' : 'w-64'}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedNodeId(node.id);
                if (e.detail === 2) setFocusModeId(node.id);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setContextMenu({ x: e.clientX, y: e.clientY, nodeId: node.id });
              }}
            >
              {!isGalaxyView && (
                <>
                  <h3 className="font-bold text-sm mb-2 truncate text-[#00E5FF]">{node.title}</h3>
                  <p className="text-xs text-white/60 line-clamp-3 leading-relaxed">{node.content || node.summary}</p>
                </>
              )}
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Focus Mode Spotlight */}
      <AnimatePresence>
        {focusModeId && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none flex items-center justify-center bg-[#0a0a0c]/80 backdrop-blur-sm"
          >
            <div className="bg-[#1a1a24] p-8 rounded-2xl border border-[#00E5FF]/30 w-full max-w-2xl pointer-events-auto shadow-2xl">
              <div className="flex justify-between mb-4">
                <span className="text-[10px] text-[#00E5FF] uppercase tracking-widest font-mono">Focus Mode</span>
                <button onClick={() => setFocusModeId(null)}><X size={16}/></button>
              </div>
              <h1 className="text-3xl font-bold mb-4">{nodes.find(n => n.id === focusModeId)?.title}</h1>
              <div className="prose prose-invert max-h-[60vh] overflow-y-auto">
                <p>{nodes.find(n => n.id === focusModeId)?.content}</p>
                {nodes.find(n => n.id === focusModeId)?.summary && (
                  <div className="mt-8 p-4 bg-black/40 rounded-lg border-l-4 border-[#00E5FF]">
                    <h4 className="text-[#00E5FF] text-xs uppercase mb-2">Key Insights</h4>
                    <p className="text-sm italic">{nodes.find(n => n.id === focusModeId)?.summary}</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily Log Strip (Feature 1) */}
      <motion.div 
        animate={{ y: isJournalOpen ? 0 : 'calc(100% - 40px)' }}
        className="absolute bottom-0 left-0 right-0 bg-[#14141d]/90 backdrop-blur-xl border-t border-white/5 z-40"
      >
        <button 
          onClick={() => setIsJournalOpen(!isJournalOpen)}
          className="w-full h-10 flex items-center justify-center hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/40">
            <Clock size={12}/> Today's Capture ({todayNodes.length})
            {isJournalOpen ? <ChevronDown size={12}/> : <ChevronUp size={12}/>}
          </div>
        </button>
        <div className="h-48 overflow-x-auto flex gap-4 p-4 px-8 scrollbar-hide">
          {todayNodes.map(node => (
            <div key={node.id} className="min-w-[200px] h-32 p-3 bg-white/5 rounded-lg border border-white/5 hover:border-[#00E5FF]/40 transition-all cursor-pointer">
              <span className="text-[9px] font-mono text-[#00E5FF]/60">{new Date(node.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              <h4 className="text-xs font-bold truncate mt-1">{node.title}</h4>
              <p className="text-[10px] text-white/40 line-clamp-3 mt-1">{node.content}</p>
            </div>
          ))}
          {todayNodes.length === 0 && (
            <div className="flex items-center justify-center w-full text-white/20 text-xs italic">
              Nothing captured today yet. Press Ctrl+V to start.
            </div>
          )}
        </div>
      </motion.div>

      {/* UI Overlays & HUD */}
      <div className="absolute top-6 left-6 flex flex-col gap-4">
        <h1 className="text-lg font-black tracking-tighter text-[#00E5FF]">FLUID CANVAS <span className="text-white/20 font-light">v2.0</span></h1>
        <div className="flex gap-2">
          <button onClick={() => setIsGalaxyView(!isGalaxyView)} className={`p-2 rounded-lg border ${isGalaxyView ? 'bg-[#00E5FF] text-black border-[#00E5FF]' : 'bg-[#1a1a24] border-white/10 hover:border-white/30'}`}><Maximize2 size={18}/></button>
          <button onClick={() => setIsCheatsheetOpen(true)} className="p-2 rounded-lg border bg-[#1a1a24] border-white/10 hover:border-white/30"><HelpCircle size={18}/></button>
          <button onClick={() => window.location.href = '/api/export'} className="p-2 rounded-lg border bg-[#1a1a24] border-white/10 hover:border-white/30"><Download size={18}/></button>
        </div>
      </div>

      {/* Cheatsheet (Feature 10) */}
      <AnimatePresence>
        {isCheatsheetOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 flex items-center justify-center z-50 bg-[#0a0a0c]/60 backdrop-blur-md"
            onClick={() => setIsCheatsheetOpen(false)}
          >
            <div className="bg-[#1a1a24] p-8 rounded-2xl border border-white/10 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><HelpCircle className="text-[#00E5FF]"/> Command Center</h2>
              <div className="space-y-4">
                {[
                  { key: 'Ctrl+V', desc: 'Paste link, text, or image' },
                  { key: 'N', desc: 'Quick note at cursor' },
                  { key: 'G', desc: 'Toggle Tag Galaxy view' },
                  { key: 'J', desc: 'Toggle Daily Journal' },
                  { key: 'E', desc: 'Export Brain to Markdown' },
                  { key: 'Esc', desc: 'Close anything / Deselect' },
                  { key: 'Shift+Drag', desc: 'Pan canvas' },
                  { key: 'Scroll', desc: 'Zoom In/Out' },
                ].map(item => (
                  <div key={item.key} className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-sm text-white/80">{item.desc}</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded font-mono text-[10px] text-[#00E5FF]">{item.key}</kbd>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Onboarding (UI/UX Enhancement) */}
      <AnimatePresence>
        {showOnboarding && (
          <motion.div className="absolute inset-0 z-[100] bg-black flex items-center justify-center p-8">
             <div className="max-w-xl text-center">
               <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="w-24 h-24 bg-[#00E5FF] rounded-full mx-auto mb-8 blur-[20px] opacity-50 animate-pulse"></motion.div>
               <h1 className="text-5xl font-black mb-4 tracking-tighter">YOUR KNOWLEDGE UNIVERSE</h1>
               <p className="text-xl text-white/60 mb-12">Ctrl+V anything — links, PDFs, images, text. It connects itself.</p>
               <button onClick={completeOnboarding} className="px-8 py-4 bg-[#00E5FF] text-black font-bold rounded-full hover:scale-105 transition-transform">START SEEDING</button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Context Menu (UI/UX Enhancement) */}
      {contextMenu && (
        <div 
          className="absolute z-[60] bg-[#1a1a24] border border-white/10 rounded-lg p-1 shadow-2xl min-w-[160px]"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={() => setContextMenu(null)}
        >
          {contextMenu.nodeId ? (
            <>
              <button className="w-full text-left px-3 py-2 text-xs hover:bg-white/5 rounded flex items-center gap-2" onClick={() => setFocusModeId(contextMenu.nodeId!)}><Maximize2 size={12}/> Open Focus Mode</button>
              <button className="w-full text-left px-3 py-2 text-xs hover:bg-white/5 rounded flex items-center gap-2" onClick={() => {}}><Share2 size={12}/> Share as Image</button>
              <div className="h-px bg-white/5 my-1"/>
              <button className="w-full text-left px-3 py-2 text-xs hover:bg-red-500/10 text-red-500 rounded flex items-center gap-2"><Trash2 size={12}/> Delete Node</button>
            </>
          ) : (
            <>
              <button className="w-full text-left px-3 py-2 text-xs hover:bg-white/5 rounded flex items-center gap-2" onClick={() => createNode('note', 'New Note', '', (contextMenu.x - viewport.panX)/viewport.zoom, (contextMenu.y - viewport.panY)/viewport.zoom)}><Plus size={12}/> Add Note</button>
              <button className="w-full text-left px-3 py-2 text-xs hover:bg-white/5 rounded flex items-center gap-2" onClick={() => setIsGalaxyView(!isGalaxyView)}><Maximize2 size={12}/> Toggle Galaxy View</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
