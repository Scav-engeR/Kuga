import React from 'react';
import { ConfigState, OperationMode } from '../types';

interface ConfigPanelProps {
  config: ConfigState;
  setConfig: React.Dispatch<React.SetStateAction<ConfigState>>;
  disabled: boolean;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, setConfig, disabled }) => {
  
  const handleChange = (key: keyof ConfigState, value: any) => {
    if (disabled) return;
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className={`w-full lg:w-[35%] border-b lg:border-b-0 lg:border-r border-white/10 bg-cyber-surface/50 p-6 lg:p-6 flex flex-col gap-6 custom-scroll overflow-y-auto max-h-[800px] transition-opacity ${disabled ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-cyber-green">tune</span>
          <h2 className="text-white font-display font-bold text-lg uppercase tracking-wider">Parameters</h2>
        </div>
        <span className="text-[10px] font-mono text-gray-500 border border-white/10 px-2 py-0.5 rounded">CONFIG_V3</span>
      </div>

      <div className="space-y-6">
        {/* Operation Mode */}
        <div className="space-y-3">
          <label className="text-xs font-mono text-cyber-pink uppercase tracking-widest">Operation Mode</label>
          <div className="grid grid-cols-2 gap-2 bg-cyber-black/50 p-1 rounded-lg border border-white/5">
            <label className="cursor-pointer relative">
              <input 
                type="radio" 
                name="mode" 
                className="peer sr-only"
                checked={config.mode === OperationMode.TRANSLATE}
                onChange={() => handleChange('mode', OperationMode.TRANSLATE)}
              />
              <div className="flex flex-col items-center justify-center py-2.5 rounded text-center transition-all peer-checked:bg-cyber-purple/20 peer-checked:text-cyber-purple peer-checked:border peer-checked:border-cyber-purple/50 border border-transparent hover:bg-white/5">
                <span className="material-symbols-outlined text-lg mb-1">translate</span>
                <span className="text-xs font-bold">Translate</span>
                <span className="text-[9px] opacity-60">JA → EN</span>
              </div>
            </label>
            <label className="cursor-pointer relative">
              <input 
                type="radio" 
                name="mode" 
                className="peer sr-only"
                checked={config.mode === OperationMode.TRANSCRIBE}
                onChange={() => handleChange('mode', OperationMode.TRANSCRIBE)}
              />
              <div className="flex flex-col items-center justify-center py-2.5 rounded text-center transition-all peer-checked:bg-cyber-green/20 peer-checked:text-cyber-neon-green peer-checked:border peer-checked:border-cyber-green/50 border border-transparent hover:bg-white/5">
                <span className="material-symbols-outlined text-lg mb-1">transcribe</span>
                <span className="text-xs font-bold">Transcribe</span>
                <span className="text-[9px] opacity-60">JA → JA</span>
              </div>
            </label>
          </div>
        </div>

        {/* Engine & Model */}
        <div className="space-y-3 pt-4 border-t border-white/5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-mono text-cyber-pink uppercase tracking-widest">ASR Model Engine</label>
            <span className="flex h-1.5 w-1.5 rounded-full bg-cyber-neon-green shadow-[0_0_5px_#39ff14]"></span>
          </div>
          
          <div className="relative group">
            <span className="absolute left-3 top-2.5 material-symbols-outlined text-gray-500 text-sm group-hover:text-cyber-purple transition-colors">memory</span>
            <select 
              className="w-full bg-cyber-black/50 border border-white/10 rounded pl-9 pr-3 py-2 text-sm text-white focus:border-cyber-purple focus:ring-1 focus:ring-cyber-purple font-mono appearance-none outline-none transition-all cursor-pointer"
              value={config.engine}
              onChange={(e) => handleChange('engine', e.target.value)}
            >
              <option value="faster-whisper">Faster-Whisper (Default)</option>
              <option value="hf-transformers">HuggingFace Transformers</option>
              <option value="ctranslate2">CTranslate2 Backend</option>
            </select>
            <span className="material-symbols-outlined absolute right-2 top-2.5 text-gray-500 pointer-events-none text-sm">expand_more</span>
          </div>

          <div className="grid grid-cols-1 gap-3 mt-2">
            <div className="relative group">
              <span className="absolute left-3 top-2.5 material-symbols-outlined text-gray-500 text-sm">dns</span>
              <select 
                className="w-full bg-cyber-black/50 border border-white/10 rounded pl-9 pr-3 py-2 text-sm text-gray-300 focus:text-white focus:border-cyber-green focus:ring-1 focus:ring-cyber-green font-mono appearance-none outline-none transition-all cursor-pointer"
                value={config.modelSize}
                onChange={(e) => handleChange('modelSize', e.target.value)}
              >
                <option value="large-v3">large-v3 (High Accuracy)</option>
                <option value="large-v2">large-v2</option>
                <option value="distil-large-v3">distil-large-v3</option>
                <option value="medium.en">medium.en</option>
                <option value="small.en">small.en</option>
              </select>
              <span className="material-symbols-outlined absolute right-2 top-2.5 text-gray-500 pointer-events-none text-sm">expand_more</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <label className="flex items-center gap-2 text-[10px] text-gray-400 font-mono cursor-pointer hover:text-white transition-colors">
              <input 
                type="checkbox" 
                className="rounded border-gray-700 bg-cyber-black/50 text-cyber-purple focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5"
                checked={config.useInt8}
                onChange={(e) => handleChange('useInt8', e.target.checked)}
              />
              <span>Use Int8 Quantization</span>
            </label>
            <label className="flex items-center gap-2 text-[10px] text-gray-400 font-mono cursor-pointer hover:text-white transition-colors ml-auto">
              <input 
                type="checkbox" 
                className="rounded border-gray-700 bg-cyber-black/50 text-cyber-neon-green focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5"
                checked={config.diarization}
                onChange={(e) => handleChange('diarization', e.target.checked)}
              />
              <span>Diarization</span>
            </label>
          </div>
        </div>

        {/* Beam Width */}
        <div className="space-y-4 pt-4 border-t border-white/5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-mono text-cyber-pink uppercase tracking-widest">Beam Width</label>
            <span className="text-xs font-mono text-cyber-yellow bg-cyber-yellow/10 px-2 py-0.5 rounded border border-cyber-yellow/20">{config.beamWidth}</span>
          </div>
          <div className="relative w-full h-6 flex items-center group">
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={config.beamWidth}
              onChange={(e) => handleChange('beamWidth', parseInt(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyber-purple hover:accent-cyber-pink transition-all z-10"
            />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full flex justify-between px-0.5 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="w-0.5 h-2 bg-gray-600"></div>
              ))}
            </div>
          </div>
        </div>

        {/* Speakers & Format */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="space-y-2">
            <label className="text-xs font-mono text-cyber-pink uppercase tracking-widest">Speakers</label>
            <div className="relative">
              <input 
                type="number" 
                min="1" 
                max="10" 
                placeholder="Auto"
                value={config.speakers}
                onChange={(e) => handleChange('speakers', e.target.value === '' ? '' : parseInt(e.target.value))}
                className="w-full bg-cyber-black/50 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-cyber-purple focus:ring-1 focus:ring-cyber-purple placeholder-gray-600 font-mono"
              />
              <span className="material-symbols-outlined absolute right-2 top-2 text-gray-600 text-sm pointer-events-none">group</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-mono text-cyber-pink uppercase tracking-widest">Format</label>
            <div className="relative">
              <select 
                className="w-full bg-cyber-black/50 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-cyber-purple focus:ring-1 focus:ring-cyber-purple font-mono appearance-none outline-none cursor-pointer"
                value={config.format}
                onChange={(e) => handleChange('format', e.target.value)}
              >
                <option value="srt">SRT</option>
                <option value="txt">TXT</option>
                <option value="json">JSON</option>
                <option value="vtt">VTT</option>
              </select>
              <span className="material-symbols-outlined absolute right-2 top-2.5 text-gray-500 pointer-events-none text-sm">code</span>
            </div>
          </div>
        </div>

        {/* Glossaries / Context */}
        <div className="space-y-2 pt-4 border-t border-white/5">
             <label className="text-xs font-mono text-cyber-pink uppercase tracking-widest">Glossary / Context</label>
             <textarea 
                className="w-full bg-cyber-black/50 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-cyber-purple focus:ring-1 focus:ring-cyber-purple placeholder-gray-600 font-mono resize-none h-20 custom-scroll"
                placeholder="Ex: 'Goku' is a name, Tone is casual..."
                value={config.contextDesc}
                onChange={(e) => handleChange('contextDesc', e.target.value)}
             />
        </div>
      </div>
    </div>
  );
};