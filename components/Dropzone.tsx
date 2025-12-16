import React, { useRef, useState } from 'react';
import { ProcessStatus } from '../types';
import { AudioVisualizer } from './AudioVisualizer';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  status: ProcessStatus;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFileSelect, selectedFile, status }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleClick = () => {
    if (status === ProcessStatus.IDLE || status === ProcessStatus.COMPLETED) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  if (status === ProcessStatus.PROCESSING) {
    return (
        <div className="w-full lg:w-[65%] p-0 flex flex-col relative bg-cyber-black">
            <AudioVisualizer />
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
                 <div className="text-cyber-neon-green font-display text-4xl font-bold animate-pulse tracking-widest drop-shadow-[0_0_10px_rgba(57,255,20,0.5)]">
                     UPLINK ACTIVE
                 </div>
                 <div className="text-gray-400 font-mono text-sm mt-4">Streaming neural data...</div>
            </div>
        </div>
    )
  }

  return (
    <div className="w-full lg:w-[65%] p-6 lg:p-8 flex flex-col relative bg-gradient-to-br from-cyber-surface/30 to-cyber-black/80">
      <div 
        className={`flex-grow flex flex-col items-center justify-center text-center p-8 rounded-xl border-2 border-dashed transition-all duration-300 min-h-[360px] relative overflow-hidden group/dropzone
          ${isDragging ? 'border-cyber-neon-green bg-cyber-green/10' : 'border-gray-600 hover:border-cyber-neon-green hover:bg-cyber-green/5'}
          ${selectedFile ? 'border-cyber-purple bg-cyber-purple/5' : ''}
          ${status !== ProcessStatus.IDLE && status !== ProcessStatus.COMPLETED ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <div className="absolute inset-0 cyber-grid-bg opacity-20 pointer-events-none"></div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept=".mp3,.wav,.mp4,.mkv,.txt"
        />

        {selectedFile ? (
          <div className="relative z-10 flex flex-col items-center animate-in fade-in zoom-in duration-300">
             <div className="w-20 h-20 rounded-full bg-cyber-purple/20 flex items-center justify-center mb-4 border border-cyber-purple/50 shadow-[0_0_30px_rgba(217,70,239,0.3)]">
                <span className="material-symbols-outlined text-4xl text-cyber-purple">description</span>
             </div>
             <h3 className="text-xl font-display font-bold text-white mb-1">{selectedFile.name}</h3>
             <p className="text-sm font-mono text-gray-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
             <button 
                onClick={(e) => { e.stopPropagation(); onFileSelect(null as any); }}
                className="mt-6 text-xs text-red-400 hover:text-red-300 underline z-20"
             >
               Remove File
             </button>
          </div>
        ) : (
          <>
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 bg-cyber-green/20 rounded-full blur-xl group-hover/dropzone:bg-cyber-green/30 transition-all"></div>
              <div className="relative w-full h-full rounded-full border border-cyber-green/30 bg-cyber-black flex items-center justify-center group-hover/dropzone:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-5xl text-gray-400 group-hover/dropzone:text-cyber-neon-green transition-colors">upload_file</span>
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold text-white mb-2 group-hover/dropzone:text-cyber-neon-green transition-colors glitch-hover">
              Initiate Uplink
            </h3>
            <p className="text-sm text-gray-400 mb-8 max-w-xs">
              Drag & drop media files or click to browse system directory.
            </p>
            <div className="relative px-8 py-3 rounded bg-transparent border border-cyber-green text-cyber-neon-green font-mono text-sm font-bold uppercase tracking-wider overflow-hidden group/btn hover:text-black transition-colors">
              <span className="absolute inset-0 w-full h-full bg-cyber-green/0 group-hover/btn:bg-cyber-green transition-colors duration-300"></span>
              <span className="relative z-10 flex items-center gap-2">
                Browse Files
                <span className="material-symbols-outlined text-lg">folder_open</span>
              </span>
            </div>
          </>
        )}

        <div className="mt-8 flex gap-3 opacity-60 relative z-10">
          <span className="text-[10px] font-mono border border-gray-700 rounded px-2 py-1 text-gray-400 hover:border-cyber-purple hover:text-cyber-purple transition-colors cursor-help" title="MPEG-4 Part 14">MP4</span>
          <span className="text-[10px] font-mono border border-gray-700 rounded px-2 py-1 text-gray-400 hover:border-cyber-purple hover:text-cyber-purple transition-colors cursor-help" title="Waveform Audio">WAV</span>
          <span className="text-[10px] font-mono border border-gray-700 rounded px-2 py-1 text-gray-400 hover:border-cyber-purple hover:text-cyber-purple transition-colors cursor-help" title="MPEG Audio Layer III">MP3</span>
          <span className="text-[10px] font-mono border border-gray-700 rounded px-2 py-1 text-gray-400 hover:border-cyber-purple hover:text-cyber-purple transition-colors cursor-help" title="Matroska Video">MKV</span>
        </div>
      </div>
    </div>
  );
};