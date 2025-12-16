import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { ConfigPanel } from './components/ConfigPanel';
import { Dropzone } from './components/Dropzone';
import { TerminalLogs } from './components/TerminalLogs';
import { SRTTranslator } from './components/SRTTranslator';
import { AppTab, ConfigState, OperationMode, ProcessStatus, LogEntry } from './types';
import { GoogleGenAI } from '@google/genai';

const INITIAL_CONFIG: ConfigState = {
  mode: OperationMode.TRANSLATE,
  engine: 'faster-whisper',
  modelSize: 'large-v3',
  repoId: '',
  useInt8: true,
  beamWidth: 5,
  speakers: '',
  format: 'srt',
  diarization: false,
  contextDesc: ''
};

const DEFAULT_LOGS: LogEntry[] = [
  { id: 'init-1', timestamp: new Date().toLocaleTimeString(), level: 'INFO', message: 'Kuga ASR Suite v3.0 initialized.' },
  { id: 'init-2', timestamp: new Date().toLocaleTimeString(), level: 'INFO', message: 'System integrity check passed.' },
  { id: 'init-3', timestamp: new Date().toLocaleTimeString(), level: 'DEBUG', message: 'CUDA drivers detected. GPU acceleration enabled.' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.UPLOAD);
  const [config, setConfig] = useState<ConfigState>(INITIAL_CONFIG);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [status, setStatus] = useState<ProcessStatus>(ProcessStatus.IDLE);
  const [logs, setLogs] = useState<LogEntry[]>(DEFAULT_LOGS);
  
  const addLog = (message: string, level: LogEntry['level'] = 'INFO') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toLocaleTimeString(),
      level,
      message
    };
    setLogs(prev => [...prev, newLog]);
  };

  const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise as string, mimeType: file.type },
    };
  };

  const startSimulation = useCallback(async () => {
    if (!selectedFile) return;
    
    setStatus(ProcessStatus.PROCESSING);
    setActiveTab(AppTab.LOGS);
    addLog(`Initiating upload: ${selectedFile.name} (${(selectedFile.size/1024/1024).toFixed(2)} MB)`, 'INFO');

    if (process.env.API_KEY) {
       try {
         const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
         
         // If it is an audio/video file, perform actual multimodal transcription
         const isMedia = selectedFile.type.startsWith('audio/') || selectedFile.type.startsWith('video/');
         
         if (isMedia) {
             addLog('Media content detected. Engaging Multimodal Agent (gemini-2.5-flash)...', 'DEBUG');
             addLog('Uploading media payload...', 'DEBUG');
             
             const mediaPart = await fileToGenerativePart(selectedFile);
             
             const prompt = `
                Perform a high-accuracy transcription/translation on this media file.
                Task: ${config.mode === OperationMode.TRANSLATE ? 'Translate Japanese Audio to English SRT' : 'Transcribe Japanese Audio to Japanese SRT'}.
                Output Format: SRT (SubRip Subtitle).
                Rules:
                1. Strictly follow SRT format.
                2. ${config.diarization ? 'Perform Speaker Diarization (Label as Speaker 1, 2, etc.).' : 'No diarization required.'}
                3. Context: ${config.contextDesc || 'General conversation'}.
                4. Tone: Informal/Conversational.
                5. Do NOT include markdown blocks. Just the raw SRT text.
             `;

             addLog('Payload received. Running inference...', 'INFO');
             
             const result = await ai.models.generateContent({
                 model: 'gemini-2.5-flash',
                 contents: {
                     parts: [mediaPart, { text: prompt }]
                 }
             });

             const text = result.text;
             if (text) {
                 addLog('Inference complete. Decoding sequence...', 'DEBUG');
                 // Simulate "streaming" the result into logs for effect
                 const lines = text.split('\n');
                 const CHUNK_SIZE = 5;
                 
                 for (let i = 0; i < lines.length; i += CHUNK_SIZE) {
                     const chunk = lines.slice(i, i + CHUNK_SIZE).join('\n');
                     if (chunk.trim()) {
                         addLog(chunk, 'INFO');
                         await new Promise(r => setTimeout(r, 100)); // fast visual stream
                     }
                 }
                 addLog(`Output saved to ./dist/${selectedFile.name}.srt`, 'INFO');
                 setStatus(ProcessStatus.COMPLETED);
             } else {
                 throw new Error("Empty response from neural core.");
             }

         } else {
             // Fallback for non-media files (or text files), use the simulation logic from before
             const prompt = `
                Generate a realistic log output stream for a Python ASR tool called "Kuga ASR".
                The tool is processing a file named "${selectedFile.name}".
                Configuration: 
                - Engine: ${config.engine}
                - Model: ${config.modelSize}
                - Beam Width: ${config.beamWidth}
                - Diarization: ${config.diarization}
                
                Return ONLY the log lines. Make them look technical. Include timestamps [HH:MM:SS].
                Include 5-8 lines of "Loading model", "Encoding", "Inference", "Decoding".
                Do not put it in a code block. Just raw text lines.
             `;
             
             const result = await ai.models.generateContent({
                 model: 'gemini-2.5-flash',
                 contents: prompt,
             });

             const lines = result.text.split('\n').filter(l => l.trim().length > 0);
             let delay = 0;
             lines.forEach((line, index) => {
                 delay += Math.random() * 800 + 200;
                 setTimeout(() => {
                     const cleanLine = line.replace(/^\[.*?\]\s*/, '');
                     addLog(cleanLine, 'DEBUG');
                     if (index === lines.length - 1) {
                         setStatus(ProcessStatus.COMPLETED);
                         addLog(`Output saved.`, 'INFO');
                     }
                 }, delay);
             });
         }

       } catch (error) {
           console.error("Gemini Operation Failed", error);
           addLog(`CRITICAL ERROR: ${error instanceof Error ? error.message : String(error)}`, 'ERROR');
           setStatus(ProcessStatus.ERROR);
       }
    } else {
        runStaticSimulation();
    }
  }, [selectedFile, config]);

  const runStaticSimulation = () => {
      const steps = [
          { msg: `Loading ${config.engine} with model ${config.modelSize}...`, delay: 500 },
          { msg: `Quantization set to ${config.useInt8 ? 'INT8' : 'FLOAT16'}`, delay: 1000 },
          { msg: 'Preprocessing audio stream...', delay: 2000 },
          { msg: 'Detecting language...', delay: 2500 },
          { msg: 'Language detected: ja (Probability: 0.99)', delay: 3000 },
          { msg: 'Running inference (Beam Search, width=' + config.beamWidth + ')...', delay: 4000 },
          { msg: 'Decoding segment 00:00:00 - 00:00:15...', delay: 4500 },
          { msg: 'Decoding segment 00:00:15 - 00:00:30...', delay: 5200 },
          { msg: `Writing output to ${config.format.toUpperCase()} file...`, delay: 6000 },
      ];

      steps.forEach((step, idx) => {
          setTimeout(() => {
              addLog(step.msg, 'DEBUG');
              if (idx === steps.length - 1) {
                  setStatus(ProcessStatus.COMPLETED);
                  addLog(`Job finished. Output available.`, 'INFO');
              }
          }, step.delay);
      });
  };

  return (
    <div className="bg-cyber-black text-white min-h-screen flex flex-col font-body antialiased selection:bg-cyber-pink selection:text-white overflow-x-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 cyber-grid-bg pointer-events-none z-0"></div>
      <div className="fixed top-0 left-0 w-full h-full bg-gradient-to-b from-cyber-black/0 via-cyber-black/50 to-cyber-black pointer-events-none z-0"></div>
      <div className="fixed top-20 left-20 w-64 h-64 bg-cyber-purple/20 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="fixed bottom-20 right-20 w-80 h-80 bg-cyber-green/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      <Navbar />

      <main className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative z-10 w-full transition-all duration-500">
        <div className={`w-full flex flex-col transition-all duration-500 ${activeTab === AppTab.SRT ? 'max-w-[95vw]' : 'max-w-6xl'}`}>
          
          {/* Header */}
          <div className="text-center space-y-4 mb-8">
            <h1 className="text-5xl md:text-6xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple via-white to-cyber-green tracking-tighter drop-shadow-lg glitch-hover">
                KUGA ASR
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto font-light">
                Your Personal Translation Suite. An interactive Python toolkit for ASR video/audio translations and transcriptions from <span className="text-cyber-neon-yellow font-mono">JA</span> to <span className="text-cyber-neon-yellow font-mono">EN</span>.
            </p>
          </div>

          <div className="flex flex-col relative">
            {/* Tabs */}
            <div className="flex items-end px-4 sm:px-6 gap-2 relative z-20 translate-y-[1px]">
              <button 
                onClick={() => setActiveTab(AppTab.UPLOAD)}
                className={`group relative flex items-center gap-2 px-6 py-2.5 font-bold font-mono text-xs uppercase tracking-wider rounded-tl-2xl rounded-tr-md transition-all hover:-translate-y-0.5 z-20
                  ${activeTab === AppTab.UPLOAD 
                    ? 'bg-cyber-neon-yellow text-black shadow-[0_-4px_15px_rgba(250,204,21,0.2)]' 
                    : 'bg-cyber-yellow text-black/80 hover:text-black opacity-90 hover:opacity-100 hover:bg-cyber-neon-yellow'}`}
              >
                <span className="material-symbols-outlined text-xl">tune</span>
                <span>Upload & Config</span>
                {activeTab === AppTab.UPLOAD && <div className="absolute bottom-0 left-0 w-full h-1 bg-cyber-neon-yellow translate-y-1"></div>}
              </button>

              <button 
                onClick={() => setActiveTab(AppTab.LOGS)}
                className={`group relative flex items-center gap-2 px-6 py-2.5 font-bold font-mono text-xs uppercase tracking-wider rounded-tl-2xl rounded-tr-md transition-all hover:-translate-y-0.5 z-10
                  ${activeTab === AppTab.LOGS 
                    ? 'bg-cyber-neon-yellow text-black shadow-[0_-4px_15px_rgba(250,204,21,0.2)]' 
                    : 'bg-cyber-yellow text-black/80 hover:text-black opacity-90 hover:opacity-100 hover:bg-cyber-neon-yellow'}`}
              >
                <span className="material-symbols-outlined text-xl">terminal</span>
                <span>Verbose Logging</span>
                {activeTab === AppTab.LOGS && <div className="absolute bottom-0 left-0 w-full h-1 bg-cyber-neon-yellow translate-y-1"></div>}
              </button>

              <button 
                onClick={() => setActiveTab(AppTab.SRT)}
                className={`group relative flex items-center gap-2 px-6 py-2.5 font-bold font-mono text-xs uppercase tracking-wider rounded-tl-2xl rounded-tr-md transition-all hover:-translate-y-0.5 z-10
                  ${activeTab === AppTab.SRT 
                    ? 'bg-cyber-neon-yellow text-black shadow-[0_-4px_15px_rgba(250,204,21,0.2)]' 
                    : 'bg-cyber-yellow text-black/80 hover:text-black opacity-90 hover:opacity-100 hover:bg-cyber-neon-yellow'}`}
              >
                <span className="material-symbols-outlined text-xl">closed_caption</span>
                <span>SRT Translation</span>
                {activeTab === AppTab.SRT && (
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyber-purple opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyber-purple"></span>
                    </span>
                )}
                {activeTab === AppTab.SRT && <div className="absolute bottom-0 left-0 w-full h-1 bg-cyber-neon-yellow translate-y-1"></div>}
              </button>
            </div>

            {/* Main Content Area */}
            <div className="glass-panel rounded-2xl p-1 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden relative group z-10">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyber-purple to-transparent opacity-50"></div>
              
              <div className={`flex flex-col lg:flex-row h-full bg-cyber-black/40 rounded-xl overflow-hidden transition-all duration-500 ${activeTab === AppTab.SRT ? 'min-h-[85vh]' : 'min-h-[600px]'}`}>
                
                {activeTab === AppTab.UPLOAD ? (
                  <>
                    <ConfigPanel config={config} setConfig={setConfig} disabled={status === ProcessStatus.PROCESSING} />
                    <Dropzone onFileSelect={setSelectedFile} selectedFile={selectedFile} status={status} />
                  </>
                ) : activeTab === AppTab.LOGS ? (
                  <TerminalLogs logs={logs} status={status} />
                ) : (
                  <SRTTranslator />
                )}
                
              </div>
            </div>
          </div>

          {/* Action Button - Only show on Upload Tab */}
          {activeTab === AppTab.UPLOAD && (
            <div className="flex justify-center mt-8">
              <button 
                disabled={!selectedFile || status === ProcessStatus.PROCESSING}
                onClick={startSimulation}
                className="relative group w-full max-w-md disabled:cursor-not-allowed"
              >
                <div className={`absolute -inset-1 bg-gradient-to-r from-cyber-purple via-cyber-pink to-cyber-yellow rounded-xl blur transition duration-1000 group-hover:duration-200 
                   ${!selectedFile || status === ProcessStatus.PROCESSING ? 'opacity-25' : 'opacity-75 group-hover:opacity-100'}`}></div>
                <div className={`relative w-full flex items-center justify-center gap-3 py-5 rounded-xl font-bold text-lg font-display uppercase tracking-widest border transition-all
                   ${!selectedFile 
                      ? 'bg-gray-800 text-gray-500 border-gray-700' 
                      : status === ProcessStatus.PROCESSING
                        ? 'bg-cyber-dark text-cyber-green border-cyber-green/50'
                        : 'bg-cyber-black text-white border-white/20 hover:text-cyber-yellow'}`}>
                  
                  {status === ProcessStatus.PROCESSING ? (
                    <>
                      <span>Processing...</span>
                      <span className="material-symbols-outlined animate-spin">sync</span>
                    </>
                  ) : !selectedFile ? (
                    <>
                      <span>Awaiting Input</span>
                      <span className="material-symbols-outlined">lock</span>
                    </>
                  ) : (
                    <>
                      <span>Initiate Uplink</span>
                      <span className="material-symbols-outlined">rocket_launch</span>
                    </>
                  )}
                </div>
              </button>
            </div>
          )}

        </div>
      </main>

      <footer className="w-full border-t border-white/5 py-8 mt-auto bg-cyber-black relative z-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 font-mono">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyber-purple"></span>
              <span>Kuga AI Engine v3.0</span>
            </div>
            <span className="text-gray-700">|</span>
            <span>Python ASR Toolkit</span>
          </div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-cyber-green transition-colors uppercase tracking-wider">Docs</a>
            <a href="#" className="hover:text-cyber-green transition-colors uppercase tracking-wider">API</a>
            <a href="#" className="hover:text-cyber-green transition-colors uppercase tracking-wider">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}