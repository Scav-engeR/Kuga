import React, { useEffect, useRef, useState } from 'react';
import { LogEntry, ProcessStatus } from '../types';

interface TerminalLogsProps {
  logs: LogEntry[];
  status: ProcessStatus;
}

const TypewriterText: React.FC<{ text: string }> = ({ text }) => {
  const [displayed, setDisplayed] = useState('');
  
  useEffect(() => {
    let index = 0;
    // Faster typing for longer text to avoid boredom
    const speed = text.length > 50 ? 5 : 15; 
    const interval = setInterval(() => {
      setDisplayed(text.substring(0, index + 1));
      index++;
      if (index >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayed}<span className="animate-pulse">_</span></span>;
};

export const TerminalLogs: React.FC<TerminalLogsProps> = ({ logs, status }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  return (
    <div className="w-full h-full bg-cyber-black/90 p-6 font-mono text-xs md:text-sm overflow-hidden flex flex-col relative">
       {/* Scanline effect */}
       <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%]"></div>
       <div className="absolute inset-0 pointer-events-none animate-scanline bg-gradient-to-b from-transparent via-cyber-green/5 to-transparent h-16 z-20 opacity-50"></div>

      <div className="flex-grow custom-scroll overflow-y-auto space-y-1 pb-4 relative z-0">
        <div className="text-gray-500 mb-4">
          <span className="text-cyber-green">➜</span> <span className="text-cyber-purple">~/kuga-suite</span> <span className="text-white">./initiate_uplink.py --verbose --multimodal</span>
        </div>
        
        {logs.map((log, idx) => (
          <div key={log.id} className="flex gap-3 hover:bg-white/5 p-0.5 rounded">
            <span className="text-gray-600 shrink-0 select-none">[{log.timestamp}]</span>
            <span className={`font-bold shrink-0 w-16 ${
              log.level === 'INFO' ? 'text-cyber-green' :
              log.level === 'WARN' ? 'text-cyber-yellow' :
              log.level === 'ERROR' ? 'text-red-500' :
              'text-cyber-purple'
            }`}>{log.level}</span>
            <span className="text-gray-300 break-all whitespace-pre-wrap">
                {/* Only typewriter the last 2 logs to keep performance decent and effect visible */}
                {idx >= logs.length - 2 ? <TypewriterText text={log.message} /> : log.message}
            </span>
          </div>
        ))}
        
        {status === ProcessStatus.PROCESSING && (
           <div className="flex gap-2 items-center text-cyber-green mt-2 animate-pulse">
             <span className="material-symbols-outlined text-sm">terminal</span>
             <span>Processing stream...</span>
           </div>
        )}
        
        {status === ProcessStatus.COMPLETED && (
           <div className="flex gap-2 items-center text-cyber-neon-green mt-4 border-t border-cyber-green/30 pt-4">
             <span className="material-symbols-outlined text-sm">check_circle</span>
             <span>Operation Completed Successfully.</span>
           </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};