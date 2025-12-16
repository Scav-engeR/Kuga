import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { HistoryItem } from '../types';

export const SRTTranslator: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [context, setContext] = useState('');
  const [viewMode, setViewMode] = useState<'split' | 'diff'>('split');
  const [showHistory, setShowHistory] = useState(false);

  const sourceRef = useRef<HTMLTextAreaElement>(null);
  const targetRef = useRef<HTMLTextAreaElement>(null);

  // Load history from localstorage
  useEffect(() => {
    const saved = localStorage.getItem('kuga_history');
    if (saved) {
        try {
            setHistory(JSON.parse(saved));
        } catch (e) {}
    }
  }, []);

  const saveToHistory = (translated: string) => {
      const newItem: HistoryItem = {
          id: Date.now().toString(),
          date: new Date().toLocaleString(),
          preview: translated.substring(0, 50).replace(/\n/g, ' ') + '...',
          fullText: translated
      };
      const newHistory = [newItem, ...history].slice(0, 10);
      setHistory(newHistory);
      localStorage.setItem('kuga_history', JSON.stringify(newHistory));
  };

  const handleTranslate = async () => {
    if (!input.trim()) return;
    
    setIsProcessing(true);
    setStatusMsg('Initializing neural link...');
    setOutput('');

    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        throw new Error("API_KEY not found. Please ensure the environment is configured correctly.");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Enhanced prompt with context and tone instructions
      const prompt = `You are an expert subtitle translator specialized in Japanese to English localization. 
Your task is to translate the provided SRT content into natural, idiomatic, and human-sounding English. 

Strict Rules:
1. Preserve the SRT format exactly (Sequence numbers, Timecodes, Empty lines).
2. Do not change timestamps.
3. Translate the dialogue to capture the tone, nuance, and context. Avoid stiff or literal translations.
4. Output ONLY the translated SRT data. No extra text.
5. Tone: Informal/Conversational unless context specifies otherwise.
6. Ensure smooth reading without robotic breaks.

User Context/Glossary:
${context || 'None provided.'}

Source SRT:
${input}`;

      const stream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      setStatusMsg('Streaming data...');
      let fullText = '';

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          setOutput(prev => prev + text);
          fullText += text;
        }
      }
      
      saveToHistory(fullText);
      setStatusMsg('Translation sequence complete.');
    } catch (error) {
      console.error(error);
      setStatusMsg('Error: Uplink failed. ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setStatusMsg('Data copied to clipboard buffer.');
    setTimeout(() => setStatusMsg(''), 2000);
  };

  const downloadSRT = () => {
      const blob = new Blob([output], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `translation_${Date.now()}.srt`;
      a.click();
      URL.revokeObjectURL(url);
  };

  // Sync scrolling for Diff View
  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
      if (viewMode === 'diff') {
          const target = e.target as HTMLTextAreaElement;
          const other = target === sourceRef.current ? targetRef.current : sourceRef.current;
          if (other) {
              other.scrollTop = target.scrollTop;
          }
      }
  };

  return (
    <div className="w-full h-full bg-cyber-black/80 flex flex-col p-4 md:p-6 gap-4 animate-in fade-in duration-500 relative overflow-hidden">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-2 shrink-0">
         <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-cyber-purple">translate</span>
            <h2 className="text-white font-display font-bold uppercase tracking-wider">SRT Neural Translator</h2>
         </div>
         <div className="flex items-center gap-4">
             <span className={`text-xs font-mono transition-colors hidden md:inline ${isProcessing ? 'text-cyber-neon-green animate-pulse' : 'text-gray-500'}`}>
                {statusMsg || 'READY'}
             </span>
             <button onClick={() => setShowHistory(!showHistory)} className="text-xs font-mono text-cyber-yellow border border-cyber-yellow/30 px-2 py-1 rounded hover:bg-cyber-yellow/10 transition-colors">
                 {showHistory ? 'HIDE HISTORY' : 'HISTORY'}
             </button>
             <button onClick={() => setViewMode(viewMode === 'split' ? 'diff' : 'split')} className="text-xs font-mono text-cyber-purple border border-cyber-purple/30 px-2 py-1 rounded hover:bg-cyber-purple/10 transition-colors">
                 {viewMode === 'split' ? 'DIFF VIEW' : 'SPLIT VIEW'}
             </button>
         </div>
      </div>

      {/* Main Area */}
      <div className="flex-grow flex gap-4 min-h-0 relative">
          
          {/* History Drawer */}
          <div className={`absolute top-0 right-0 h-full w-64 bg-cyber-dark border-l border-white/10 z-20 p-4 transition-transform duration-300 transform ${showHistory ? 'translate-x-0 shadow-[-10px_0_30px_rgba(0,0,0,0.5)]' : 'translate-x-[110%]'}`}>
              <h3 className="text-xs font-mono text-gray-400 mb-4 uppercase">Past Transmissions</h3>
              <div className="space-y-2 custom-scroll overflow-y-auto h-[90%]">
                  {history.map(item => (
                      <div key={item.id} onClick={() => setOutput(item.fullText)} className="p-2 bg-white/5 rounded hover:bg-white/10 cursor-pointer border border-transparent hover:border-cyber-purple/30 transition-all">
                          <div className="text-[10px] text-gray-500">{item.date}</div>
                          <div className="text-xs text-gray-300 truncate mt-1">{item.preview}</div>
                      </div>
                  ))}
                  {history.length === 0 && <div className="text-xs text-gray-600 italic">No logs found.</div>}
              </div>
          </div>

          {/* Editors */}
          <div className={`flex-grow grid ${viewMode === 'diff' ? 'grid-cols-2 gap-1' : 'grid-cols-1 md:grid-cols-2 gap-4'} h-full transition-all`}>
            {/* Source */}
            <div className="flex flex-col gap-2 h-full">
                <div className="flex justify-between items-center">
                    <label className="text-xs font-mono text-cyber-pink uppercase tracking-widest">Source (JA)</label>
                    <input 
                        type="text" 
                        value={context} 
                        onChange={e => setContext(e.target.value)}
                        placeholder="Add Context / Tone (Optional)" 
                        className="bg-cyber-black/50 border border-white/10 rounded px-2 py-0.5 text-xs text-white focus:border-cyber-pink outline-none w-48"
                    />
                </div>
                <textarea
                    ref={sourceRef}
                    onScroll={handleScroll}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Paste Japanese SRT content here..."
                    className="w-full h-full bg-cyber-surface/50 border border-white/10 rounded-lg p-4 text-sm font-mono text-gray-300 focus:border-cyber-purple focus:ring-1 focus:ring-cyber-purple focus:outline-none resize-none custom-scroll placeholder-gray-600/50"
                />
            </div>

            {/* Target */}
            <div className="flex flex-col gap-2 h-full relative">
                <label className="text-xs font-mono text-cyber-green uppercase tracking-widest flex justify-between">
                    <span>Target (EN)</span>
                    <div className="flex gap-2">
                        {output && (
                            <>
                                <button onClick={downloadSRT} className="hover:text-white transition-colors flex items-center gap-1" title="Download SRT">
                                    <span className="material-symbols-outlined text-[14px]">download</span>
                                </button>
                                <button onClick={copyToClipboard} className="hover:text-white transition-colors flex items-center gap-1" title="Copy Text">
                                    <span className="material-symbols-outlined text-[14px]">content_copy</span>
                                </button>
                            </>
                        )}
                    </div>
                </label>
                <div className="relative w-full h-full group">
                    <textarea
                        ref={targetRef}
                        onScroll={handleScroll}
                        readOnly
                        value={output}
                        placeholder="Translation output..."
                        className="w-full h-full bg-cyber-black/50 border border-white/10 rounded-lg p-4 text-sm font-mono text-cyber-neon-green focus:outline-none resize-none custom-scroll placeholder-gray-600/50"
                    />
                    {isProcessing && (
                        <div className="absolute inset-0 pointer-events-none bg-cyber-green/5 animate-pulse rounded-lg border border-cyber-green/20"></div>
                    )}
                </div>
            </div>
          </div>
      </div>

      <div className="mt-2 flex justify-end shrink-0">
        <button
            onClick={handleTranslate}
            disabled={isProcessing || !input.trim()}
            className="flex items-center gap-2 bg-cyber-purple text-white px-6 py-2 rounded font-bold font-display uppercase tracking-wider hover:bg-cyber-pink transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_15px_rgba(217,70,239,0.4)]"
        >
            {isProcessing ? (
                <>
                    <span className="material-symbols-outlined animate-spin">sync</span>
                    Translating...
                </>
            ) : (
                <>
                    <span className="material-symbols-outlined">auto_awesome</span>
                    Translate SRT
                </>
            )}
        </button>
      </div>
    </div>
  );
};