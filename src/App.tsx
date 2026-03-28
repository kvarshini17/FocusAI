/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Zap, 
  CheckSquare, 
  Calendar, 
  User, 
  Loader2, 
  Copy, 
  Trash2, 
  Sparkles,
  ChevronRight,
  Info,
  ArrowRight,
  BrainCircuit,
  Target,
  Clock,
  Maximize2,
  Minimize2,
  Share2,
  Download,
  Activity,
  FileUp,
  FileSearch
} from 'lucide-react';
import { analyzeContent, generateToDoList, explainSimply, AnalysisResult } from './services/geminiService';
import { Scene } from './components/Scene';
import * as pdfjs from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function ScrambleText({ text, speed = 50 }: { text: string, speed?: number }) {
  const [display, setDisplay] = useState('');
  const chars = '!<>-_\\/[]{}—=+*^?#________';

  useEffect(() => {
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplay(
        text.split('')
          .map((char, index) => {
            if (index < iteration) return text[index];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );
      
      if (iteration >= text.length) clearInterval(interval);
      iteration += 1 / 3;
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <span>{display}</span>;
}

export default function App() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [todoList, setTodoList] = useState<string[] | null>(null);
  const [simpleExplanation, setSimpleExplanation] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'insights' | 'todo' | 'simple'>('insights');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const data = await analyzeContent(input);
      setResult(data);
      setActiveTab('insights');
      setTodoList(null);
      setSimpleExplanation(null);
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTodo = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const data = await generateToDoList(input);
      setTodoList(data);
      setActiveTab('todo');
    } catch (error) {
      console.error("Todo generation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleExplainSimply = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const data = await explainSimply(input);
      setSimpleExplanation(data);
      setActiveTab('simple');
    } catch (error) {
      console.error("Explanation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const clearAll = () => {
    setInput('');
    setResult(null);
    setTodoList(null);
    setSimpleExplanation(null);
  };

  const handlePdfUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;

    setIsExtracting(true);
    setLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
          const pdf = await pdfjs.getDocument({ data: typedarray }).promise;
          let fullText = '';
          
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
              .map((item: any) => item.str)
              .join(' ');
            fullText += pageText + '\n';
          }
          
          setInput(fullText.trim());
        } catch (err) {
          console.error("PDF processing error:", err);
          alert("Failed to process PDF. It might be corrupted or protected.");
        } finally {
          setIsExtracting(false);
          setLoading(false);
          if (event.target) event.target.value = '';
        }
      };
      reader.onerror = () => {
        console.error("File reading error");
        setIsExtracting(false);
        setLoading(false);
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error("PDF extraction failed:", error);
      setIsExtracting(false);
      setLoading(false);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="h-screen w-screen relative overflow-hidden flex flex-col">
      {/* Background Layer */}
      <div className="atmosphere" />
      <div className="scanline" />
      <div className="glow-orb top-[-10%] left-[-10%]" />
      <div className="glow-orb bottom-[-10%] right-[-10%] opacity-50" />
      <Scene isProcessing={loading} />

      {/* Header */}
      <header className="h-20 flex items-center justify-between px-8 z-20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 glass-panel rounded-2xl flex items-center justify-center">
            <BrainCircuit className="w-6 h-6 text-brand-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-white uppercase relative group">
              <span className="relative z-10">FocusAI</span>
              <span className="absolute inset-0 text-brand-400 opacity-0 group-hover:opacity-50 blur-sm transition-opacity">FocusAI</span>
              <span className="absolute inset-0 text-brand-400 translate-x-[2px] translate-y-[1px] opacity-0 group-hover:opacity-30 transition-opacity">FocusAI</span>
            </h1>
            <p className="text-[10px] font-bold text-brand-400 tracking-[0.3em] uppercase">Intelligence Filter</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-2 glass-panel p-1 rounded-xl">
            {(['insights', 'todo', 'simple'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                  activeTab === tab ? 'bg-white/10 text-white shadow-inner' : 'text-white/40 hover:text-white/70'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button className="w-10 h-10 glass-panel rounded-full flex items-center justify-center text-white/60 hover:text-white transition-colors">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex gap-8 p-8 z-10 overflow-hidden">
        {/* Input Section */}
        <motion.section 
          animate={{ width: isExpanded ? '100%' : '40%' }}
          className="flex flex-col gap-6 h-full"
        >
          <div className="flex-1 glass-panel rounded-[2.5rem] overflow-hidden flex flex-col relative group">
            <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handlePdfUpload} 
                accept=".pdf" 
                className="hidden" 
              />
              <button 
                onClick={triggerFileUpload}
                disabled={isExtracting}
                className="p-2 glass-card rounded-lg text-white/60 hover:text-brand-400"
                title="Upload PDF"
              >
                {isExtracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
              </button>
              <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-2 glass-card rounded-lg text-white/60 hover:text-white"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button 
                onClick={clearAll}
                className="p-2 glass-card rounded-lg text-white/60 hover:text-red-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isExtracting ? "Extracting intelligence from PDF..." : "Input raw data or content..."}
              className={`flex-1 p-10 bg-transparent focus:outline-none resize-none text-white text-xl font-light leading-relaxed placeholder:text-white/10 ${isExtracting ? 'opacity-50' : ''}`}
            />

            <div className="p-8 bg-white/5 border-t border-white/5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={handleAnalyze}
                disabled={loading || !input.trim()}
                className={`btn-primary py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 relative overflow-hidden ${loading && activeTab === 'insights' ? 'animate-pulse' : ''}`}
              >
                {loading && activeTab === 'insights' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <ScrambleText text="PROCESSING" speed={30} />
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Analyze
                  </>
                )}
              </button>
              <button
                onClick={handleGenerateTodo}
                disabled={loading || !input.trim()}
                className="glass-card py-4 rounded-2xl font-black uppercase tracking-widest text-xs text-white flex items-center justify-center gap-2"
              >
                {loading && activeTab === 'todo' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
                Tasks
              </button>
              <button
                onClick={handleExplainSimply}
                disabled={loading || !input.trim()}
                className="glass-card py-4 rounded-2xl font-black uppercase tracking-widest text-xs text-white flex items-center justify-center gap-2"
              >
                {loading && activeTab === 'simple' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Info className="w-4 h-4" />}
                Explain
              </button>
            </div>
          </div>
        </motion.section>

        {/* Results Section */}
        {!isExpanded && (
          <section className="flex-1 h-full overflow-y-auto pr-4 mask-fade">
            <AnimatePresence mode="wait">
              {!result && !todoList && !simpleExplanation ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center p-12"
                >
                  <div className="relative">
                    <motion.div 
                      animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                      }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="w-40 h-40 glass-panel rounded-[2rem] flex items-center justify-center mb-12 relative z-10"
                    >
                      <Activity className="w-16 h-16 text-brand-400" />
                    </motion.div>
                    <div className="absolute inset-0 bg-brand-500/20 blur-[100px] rounded-full animate-pulse" />
                  </div>
                  <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-4">
                    <ScrambleText text="AWAITING SIGNAL" />
                  </h2>
                  <p className="text-white/30 max-w-sm font-medium tracking-wide uppercase text-[10px]">
                    Neural engine initialized. Standing by for data stream.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  className="space-y-8 pb-12"
                >
                  {/* Insights View */}
                  {activeTab === 'insights' && result && (
                    <div className="space-y-8">
                      {/* Summary */}
                      <div className="glass-panel rounded-[3rem] p-10 relative overflow-hidden float-anim">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-brand-500/10 rounded-full -mr-20 -mt-20 blur-3xl" />
                        <div className="flex justify-between items-center mb-8">
                          <span className="text-[10px] font-black text-brand-400 uppercase tracking-[0.4em]">Core Synthesis</span>
                          <button onClick={() => copyToClipboard(result.summary)} className="text-white/20 hover:text-white">
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-white text-2xl font-light leading-relaxed">
                          {result.summary}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Key Points */}
                        <div className="glass-panel rounded-[2.5rem] p-8">
                          <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
                            <div className="w-2 h-2 bg-yellow-400 rounded-full" />
                            Key Takeaways
                          </h3>
                          <ul className="space-y-6">
                            {result.keyPoints.map((point, i) => (
                              <li key={i} className="flex gap-4 text-white/60 text-sm leading-relaxed group">
                                <ArrowRight className="w-4 h-4 text-brand-400 shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Action Items */}
                        <div className="glass-panel rounded-[2.5rem] p-8 bg-white/5">
                          <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
                            <div className="w-2 h-2 bg-green-400 rounded-full" />
                            Next Actions
                          </h3>
                          <div className="space-y-4">
                            {result.actionItems.map((item, i) => (
                              <div key={i} className="flex items-center gap-4 p-4 glass-card rounded-2xl">
                                <Target className="w-4 h-4 text-brand-400 shrink-0" />
                                <span className="text-white/80 text-sm font-medium">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Metadata */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div className="glass-panel rounded-[2rem] p-8">
                          <h4 className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-6">Temporal Markers</h4>
                          <div className="flex flex-wrap gap-3">
                            {[...result.importantInfo.deadlines, ...result.importantInfo.dates].map((date, i) => (
                              <span key={i} className="px-4 py-2 glass-card text-brand-400 text-[10px] font-black rounded-xl">
                                {date}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="glass-panel rounded-[2rem] p-8">
                          <h4 className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-6">Entities</h4>
                          <div className="flex flex-wrap gap-3">
                            {result.importantInfo.names.map((name, i) => (
                              <span key={i} className="px-4 py-2 glass-card text-white/60 text-[10px] font-black rounded-xl">
                                {name}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* To-Do View */}
                  {activeTab === 'todo' && todoList && (
                    <div className="glass-panel rounded-[3rem] p-12">
                      <div className="flex justify-between items-center mb-12">
                        <h3 className="text-4xl font-black text-white uppercase tracking-tighter">Action Plan</h3>
                        <button onClick={() => copyToClipboard(todoList.join('\n'))} className="p-3 glass-card rounded-2xl text-white/40 hover:text-white">
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="space-y-4">
                        {todoList.map((item, i) => (
                          <motion.div 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            key={i} 
                            className="flex items-center gap-6 p-6 glass-card rounded-3xl group"
                          >
                            <div className="w-8 h-8 rounded-xl border-2 border-white/10 flex items-center justify-center group-hover:border-brand-400 transition-colors">
                              <CheckSquare className="w-4 h-4 text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <span className="text-white/80 font-medium text-xl">{item}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Simple Explanation View */}
                  {activeTab === 'simple' && simpleExplanation && (
                    <div className="glass-panel rounded-[3rem] p-12 relative overflow-hidden">
                      <h3 className="text-4xl font-black text-white uppercase tracking-tighter mb-12">Plain English</h3>
                      <div className="space-y-8">
                        {simpleExplanation.split('\n').filter(p => p.trim()).map((para, i) => (
                          <p key={i} className="text-white/60 text-2xl font-light leading-relaxed">
                            {para}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}
      </main>

      {/* Status Bar */}
      <footer className="h-10 px-8 flex items-center justify-between z-20 border-t border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="flex items-center gap-4 text-[10px] font-bold text-white/20 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
            Engine Online
          </div>
          <div className="h-3 w-px bg-white/5" />
          <span>Gemini 3 Flash v1.0</span>
        </div>
        <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
          © 2026 FocusAI Intelligence
        </div>
      </footer>
    </div>
  );
}
