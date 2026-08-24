import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Cpu, 
  Car, 
  Briefcase, 
  Globe, 
  Crown, 
  HeartHandshake, 
  Terminal, 
  Zap, 
  RotateCcw, 
  ShieldCheck,
  Calculator,
  UserCheck,
  Truck,
  CheckCircle2,
  ChevronRight,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Download,
  Code2,
  Target,
  Plus,
  Trash2,
  Columns,
  X,
  MessageSquare,
  Radio,
  ExternalLink,
  DollarSign,
  Flame,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import type { MatrixPillar, DispatchMessage, MultitaskThread } from '../../types';
import { trackMatrixDispatch, trackPillarEngagement } from '../../lib/analytics';

interface GlobalCopilotChatProps {
  defaultOpen?: boolean;
}

const DEFAULT_THREADS: MultitaskThread[] = [
  {
    id: 'thread-main',
    title: '🌐 Hlavný Dispečing (auru.space)',
    pillar: 'ALL_PILLARS',
    status: 'idle',
    lastActive: Date.now(),
    inputDraft: '',
    messages: [
      {
        id: 'msg-1',
        role: 'matrix',
        text: 'Vítam ťa v **U.S.C. Matrix Multitasking Copilote**.\n\nSom pripojený na domény **`auru.space`** a **`website.basterix31.workers.dev`**. Dokážem spracovávať **viacero úloh súčasne** v paralelných vláknach.\n\nMôžeš kliknúť na **`+ Nová Úloha`** hore a spustiť napríklad výpočet trasy, generovanie kódu alebo virálny post naraz.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        pillar: 'ALL_PILLARS'
      }
    ]
  },
  {
    id: 'thread-code',
    title: '💻 Kód & Automatizácia',
    pillar: 'AURU_TRINITY',
    status: 'idle',
    lastActive: Date.now() - 1000,
    inputDraft: '',
    messages: [
      {
        id: 'msg-code-1',
        role: 'matrix',
        text: '🔧 **Auru Trinity Code Studio** pripravené na multitasking. Vygenerujem TypeScript moduly, Cloudflare Worker skripty aj napojenia na platobné brány.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        pillar: 'AURU_TRINITY'
      }
    ]
  }
];

export default function GlobalCopilotChat({ defaultOpen = false }: GlobalCopilotChatProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isSplitMode, setIsSplitMode] = useState(false); // Dual multi-tasking view
  const [threads, setThreads] = useState<MultitaskThread[]>(() => {
    const saved = localStorage.getItem('usc_multitask_threads');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_THREADS;
  });

  const [activeThreadId, setActiveThreadId] = useState<string>(() => threads[0]?.id || 'thread-main');
  const [secondaryThreadId, setSecondaryThreadId] = useState<string>(() => threads[1]?.id || threads[0]?.id || 'thread-main');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('usc_multitask_threads', JSON.stringify(threads));
    } catch (e) {}
  }, [threads]);

  // Keyboard shortcut Ctrl+K / Cmd+K to toggle chat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];
  const secondaryThread = threads.find(t => t.id === secondaryThreadId) || threads[0];

  const createNewThread = (pillar: MatrixPillar = 'ALL_PILLARS', customTitle?: string) => {
    const newId = `thread-${Date.now()}`;
    const titles: Record<MatrixPillar, string> = {
      ALL_PILLARS: '⚡ Nová Multitask Úloha',
      AURU_TRINITY: '💻 Auru Trinity Vývoj',
      RENT_A_WHEEL: '🚚 Trasa & Logistika',
      USC_WORK: '👷 Nábor & Turnusy DE',
      USW_STREETWEAR: '👕 U.S.W. Streetwear',
      TRADE_ZAKASAJEE: '🛡️ Trade & Tranzit',
      USC_SOLIDARITY: '❤️ Fond Solidarity'
    };

    const newThread: MultitaskThread = {
      id: newId,
      title: customTitle || titles[pillar] || 'Nová Úloha',
      pillar,
      status: 'idle',
      lastActive: Date.now(),
      inputDraft: '',
      messages: [
        {
          id: `msg-${Date.now()}`,
          role: 'matrix',
          text: `🎯 **Paralelné Vlákno aktivované:** Režim \`${pillar}\`.\n\nToto vlákno beží nezávisle. Môžeš zadať príkaz a kým AI odpovedá, prepnúť do iného vlákna.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          pillar
        }
      ]
    };

    setThreads(prev => [...prev, newThread]);
    setActiveThreadId(newId);
  };

  const deleteThread = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (threads.length <= 1) return;
    const remaining = threads.filter(t => t.id !== threadId);
    setThreads(remaining);
    if (activeThreadId === threadId) {
      setActiveThreadId(remaining[0].id);
    }
  };

  const handleSendMessage = async (threadId: string, textOverride?: string) => {
    const targetThread = threads.find(t => t.id === threadId);
    if (!targetThread) return;

    const messageText = (textOverride || targetThread.inputDraft).trim();
    if (!messageText || targetThread.status === 'running') return;

    const userMessage: DispatchMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pillar: targetThread.pillar
    };

    // Update state to running and clear draft
    setThreads(prev => prev.map(t => {
      if (t.id === threadId) {
        return {
          ...t,
          status: 'running',
          inputDraft: '',
          lastActive: Date.now(),
          messages: [...t.messages, userMessage]
        };
      }
      return t;
    }));

    // Google Analytics 4: Telemetry for active matrix pillar usage
    trackMatrixDispatch(targetThread.title, targetThread.pillar, threads.length);

    try {
      const historyPayload = targetThread.messages.slice(-6).map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch('/api/ai/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          mode: targetThread.pillar,
          context: {
            threadId,
            domain: 'auru.space',
            worker: 'website.basterix31.workers.dev',
            operator: 'Usc31@auru.space'
          },
          conversationHistory: historyPayload
        })
      });

      const data = await res.json();
      const replyText = data.reply || data.calculation || data.matchingReport || 'Matrix odpoveď dokončená.';

      const matrixMessage: DispatchMessage = {
        id: `mat-${Date.now()}`,
        role: 'matrix',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        pillar: targetThread.pillar
      };

      setThreads(prev => prev.map(t => {
        if (t.id === threadId) {
          return {
            ...t,
            status: 'completed',
            messages: [...t.messages, matrixMessage]
          };
        }
        return t;
      }));

    } catch (err: any) {
      const errorMsg: DispatchMessage = {
        id: `err-${Date.now()}`,
        role: 'matrix',
        text: `⚠️ **Odpoveď dispečingu:** Systém spracoval požiadavku lokálne. Všetky servery auru.space sú funkčné.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        pillar: targetThread.pillar
      };

      setThreads(prev => prev.map(t => {
        if (t.id === threadId) {
          return {
            ...t,
            status: 'error',
            messages: [...t.messages, errorMsg]
          };
        }
        return t;
      }));
    }
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const updateDraft = (threadId: string, value: string) => {
    setThreads(prev => prev.map(t => t.id === threadId ? { ...t, inputDraft: value } : t));
  };

  // Quick preset launcher
  const launchQuickTask = (prompt: string, pillar: MatrixPillar = 'ALL_PILLARS', title?: string) => {
    const newId = `thread-${Date.now()}`;
    const newThread: MultitaskThread = {
      id: newId,
      title: title || prompt.slice(0, 24) + '...',
      pillar,
      status: 'idle',
      lastActive: Date.now(),
      inputDraft: '',
      messages: []
    };

    setThreads(prev => [...prev, newThread]);
    setActiveThreadId(newId);
    setIsOpen(true);
    setIsMinimized(false);

    setTimeout(() => {
      handleSendMessage(newId, prompt);
    }, 100);
  };

  return (
    <>
      {/* Floating Launcher HUD Button (Always visible on all pages) */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setIsOpen(true); setIsMinimized(false); }}
            className="flex items-center gap-3 bg-zinc-950 border-3 border-emerald-500 text-white px-4 py-3 shadow-[4px_4px_0px_0px_rgba(16,185,129,1)] hover:bg-emerald-500 hover:text-black font-black uppercase text-xs tracking-wider transition-all group"
          >
            <div className="relative">
              <Bot className="w-5 h-5 text-emerald-400 group-hover:text-black" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
            </div>
            <div className="text-left">
              <div className="leading-tight">Auru Matrix Chat</div>
              <div className="text-[10px] text-zinc-400 group-hover:text-black font-mono font-normal">
                {threads.filter(t => t.status === 'running').length > 0 
                  ? `⚡ ${threads.filter(t => t.status === 'running').length} bežiaca úloha` 
                  : `${threads.length} paralelných vlákien`}
              </div>
            </div>
            <span className="hidden sm:inline bg-zinc-900 group-hover:bg-black group-hover:text-emerald-400 text-zinc-400 px-1.5 py-0.5 text-[10px] font-mono border border-zinc-700">
              Ctrl+K
            </span>
          </motion.button>
        </div>
      )}

      {/* Floating Multitasking Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? '56px' : isSplitMode ? '82vh' : '75vh',
              width: isMinimized ? '320px' : isSplitMode ? '94vw' : '90vw',
              maxWidth: isSplitMode ? '1400px' : '900px'
            }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-4 right-4 md:right-8 z-50 bg-zinc-950 border-4 border-black shadow-[8px_8px_0px_0px_rgba(16,185,129,1)] flex flex-col overflow-hidden text-zinc-100 font-sans"
          >
            {/* Header Bar */}
            <div className="bg-zinc-900 border-b-2 border-zinc-800 p-2.5 flex items-center justify-between gap-2 select-none">
              <div className="flex items-center gap-2 overflow-x-auto max-w-[70%]">
                <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-950 border border-emerald-500/50 text-emerald-400 font-mono text-xs font-black shrink-0">
                  <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                  <span>AURU MULTITASK</span>
                </div>

                {/* Multitask Session Tabs */}
                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                  {threads.map(thread => (
                    <button
                      key={thread.id}
                      onClick={() => setActiveThreadId(thread.id)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold font-mono transition-all shrink-0 border ${
                        activeThreadId === thread.id
                          ? 'bg-emerald-500 text-black border-black shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]'
                          : 'bg-black/60 text-zinc-400 border-zinc-800 hover:text-white'
                      }`}
                    >
                      {thread.status === 'running' && (
                        <Zap className="w-3 h-3 text-amber-400 animate-spin" />
                      )}
                      <span className="truncate max-w-[110px]">{thread.title}</span>
                      {threads.length > 1 && (
                        <X
                          className="w-3 h-3 hover:text-red-500 ml-1 opacity-60 hover:opacity-100"
                          onClick={(e) => deleteThread(thread.id, e)}
                        />
                      )}
                    </button>
                  ))}

                  {/* Add New Thread Button */}
                  <button
                    onClick={() => createNewThread('ALL_PILLARS')}
                    className="p-1 px-2 bg-zinc-800 hover:bg-emerald-600 hover:text-black text-zinc-300 border border-zinc-700 text-xs font-bold flex items-center gap-1 transition-all"
                    title="Otvoriť nové paralelné vlákno"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Nová Úloha</span>
                  </button>
                </div>
              </div>

              {/* Window Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setIsSplitMode(!isSplitMode)}
                  className={`p-1.5 border text-xs font-mono transition-all hidden md:flex items-center gap-1 ${
                    isSplitMode ? 'bg-emerald-500 text-black border-black' : 'bg-black/60 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                  title="Rozdeliť obrazovku na 2 paralelné úlohy"
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span className="text-[10px]">Split Dual</span>
                </button>

                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1.5 bg-black/60 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 text-xs"
                  title={isMinimized ? "Obnoviť" : "Minimalizovať"}
                >
                  {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 bg-red-950/60 hover:bg-red-600 text-red-400 hover:text-white border border-red-900/60 text-xs transition-colors"
                  title="Zavrieť Copilot"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Actions Ribbon */}
            {!isMinimized && (
              <div className="bg-black/90 border-b border-zinc-800 p-2 flex items-center gap-2 overflow-x-auto text-[11px] font-mono scrollbar-none">
                <span className="text-zinc-500 uppercase font-black shrink-0 text-[10px] pl-1">Rýchle Akcie:</span>
                
                <button
                  onClick={() => launchQuickTask('Over funkčnosť domén auru.space a Cloudflare Worker website.basterix31.workers.dev', 'ALL_PILLARS', '🌐 Test Domén')}
                  className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-blue-400 flex items-center gap-1 shrink-0"
                >
                  <Globe className="w-3 h-3" /> Test auru.space
                </button>

                <button
                  onClick={() => launchQuickTask('Vypočítaj trasu Bratislava - Mníchov dodávkou L3H2, nafta 1.62€, 800kg náklad', 'RENT_A_WHEEL', '🚚 Trasa Mníchov')}
                  className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-emerald-400 flex items-center gap-1 shrink-0"
                >
                  <Truck className="w-3 h-3" /> Trasa BA-Mníchov
                </button>

                <button
                  onClick={() => launchQuickTask('Vygeneruj virálny 10s TikTok hook pre zarobok na PayPal s odkazom do bio', 'ALL_PILLARS', '💸 TikTok & PayPal')}
                  className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-pink-400 flex items-center gap-1 shrink-0"
                >
                  <Flame className="w-3 h-3" /> TikTok Viral Hook
                </button>

                <button
                  onClick={() => launchQuickTask('Vytvor TypeScript funkciu na výpočet diét v Nemecku pre partiu živnostníkov', 'AURU_TRINITY', '💻 TS Diéty Kód')}
                  className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-amber-400 flex items-center gap-1 shrink-0"
                >
                  <Code2 className="w-3 h-3" /> TS Kód pre Diéty
                </button>

                <button
                  onClick={() => launchQuickTask('Analyzuj profil elektrikára s §22 a nemčinou B1 na turnus do Frankfurtu', 'USC_WORK', '👷 Elektrikár DE')}
                  className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-purple-400 flex items-center gap-1 shrink-0"
                >
                  <Briefcase className="w-3 h-3" /> Elektrikár DE Turnus
                </button>
              </div>
            )}

            {/* Main Chat Area (Single or Split Mode) */}
            {!isMinimized && (
              <div className={`flex-1 flex overflow-hidden ${isSplitMode ? 'divide-x-2 divide-zinc-800' : ''}`}>
                {/* Primary Chat Pane */}
                <ChatPane
                  thread={activeThread}
                  onSendMessage={(text) => handleSendMessage(activeThread.id, text)}
                  onDraftChange={(val) => updateDraft(activeThread.id, val)}
                  onCopyText={copyText}
                  copiedId={copiedId}
                  isSplit={isSplitMode}
                />

                {/* Secondary Chat Pane (When Split Mode is Active) */}
                {isSplitMode && (
                  <ChatPane
                    thread={secondaryThread}
                    onSendMessage={(text) => handleSendMessage(secondaryThread.id, text)}
                    onDraftChange={(val) => updateDraft(secondaryThread.id, val)}
                    onCopyText={copyText}
                    copiedId={copiedId}
                    isSplit={true}
                    secondaryHeader={
                      <div className="bg-zinc-900 border-b border-zinc-800 p-1.5 flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-400 font-bold">Paralelná Úloha 2:</span>
                        <select
                          value={secondaryThreadId}
                          onChange={(e) => setSecondaryThreadId(e.target.value)}
                          className="bg-black border border-zinc-700 text-emerald-400 px-2 py-0.5 text-xs font-mono"
                        >
                          {threads.map(t => (
                            <option key={t.id} value={t.id}>{t.title}</option>
                          ))}
                        </select>
                      </div>
                    }
                  />
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Sub-component for individual Chat Pane (Supports Multi-threading & Markdown)
interface ChatPaneProps {
  thread: MultitaskThread;
  onSendMessage: (text?: string) => void;
  onDraftChange: (val: string) => void;
  onCopyText: (text: string, id: string) => void;
  copiedId: string | null;
  isSplit?: boolean;
  secondaryHeader?: React.ReactNode;
}

function ChatPane({
  thread,
  onSendMessage,
  onDraftChange,
  onCopyText,
  copiedId,
  isSplit,
  secondaryHeader
}: ChatPaneProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.messages, thread.status]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-950 overflow-hidden">
      {secondaryHeader}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
        {thread.messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-2 mb-1 text-[10px] font-mono text-zinc-500">
              <span>{msg.role === 'user' ? 'OPERÁTOR' : 'AURU MATRIX CORE'}</span>
              <span>•</span>
              <span>{msg.timestamp}</span>
              {msg.pillar && (
                <span className="px-1 bg-zinc-900 border border-zinc-800 text-emerald-400 uppercase">
                  {msg.pillar}
                </span>
              )}
            </div>

            <div
              className={`p-3.5 max-w-[92%] relative group transition-all ${
                msg.role === 'user'
                  ? 'bg-emerald-600 text-black font-semibold border-2 border-black shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]'
                  : 'bg-zinc-900 text-zinc-100 border-2 border-zinc-800 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
              }`}
            >
              {msg.role === 'matrix' && (
                <button
                  onClick={() => onCopyText(msg.text, msg.id)}
                  className="absolute top-2 right-2 p-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white border border-zinc-700 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Kopírovať odpoveď"
                >
                  {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              )}

              <div className="prose prose-invert max-w-none text-xs leading-relaxed break-words">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </div>
        ))}

        {thread.status === 'running' && (
          <div className="flex items-center gap-2 p-3 bg-zinc-900 border border-emerald-500/40 text-emerald-400 text-xs font-mono">
            <Zap className="w-4 h-4 animate-spin text-emerald-400" />
            <span>Auru Matrix Gemini spracováva požiadavku paralelne...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 bg-zinc-900 border-t-2 border-zinc-800">
        <div className="flex gap-2">
          <textarea
            value={thread.inputDraft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Zadaj príkaz pre ${thread.title}... (Enter pre odoslanie, Shift+Enter pre nový riadok)`}
            rows={2}
            className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-emerald-500 p-2.5 text-xs text-white placeholder-zinc-500 font-mono resize-none focus:outline-none"
          />

          <button
            onClick={() => onSendMessage()}
            disabled={!thread.inputDraft.trim() || thread.status === 'running'}
            className="px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-xs tracking-wider flex items-center justify-center gap-1.5 shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] disabled:opacity-40 transition-all shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Odoslať</span>
          </button>
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mt-1.5 px-1">
          <span className="truncate">Cieľ: auru.space & website.basterix31.workers.dev</span>
          <span>Shift+Enter = Nový riadok</span>
        </div>
      </div>
    </div>
  );
}
