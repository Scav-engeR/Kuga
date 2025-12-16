import React from 'react';

export const Navbar: React.FC = () => {
  return (
    <nav className="w-full border-b border-white/10 bg-cyber-black/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative flex items-center justify-center w-10 h-10 rounded border border-cyber-purple/50 bg-cyber-purple/10 text-cyber-purple group-hover:shadow-[0_0_15px_rgba(217,70,239,0.5)] transition-all duration-300">
              <span className="material-symbols-outlined text-2xl">graphic_eq</span>
              <div className="absolute -inset-0.5 bg-cyber-purple/30 blur opacity-0 group-hover:opacity-100 transition-opacity rounded"></div>
            </div>
            <div>
              <span className="text-white text-xl font-display font-bold tracking-tight">KUGA</span>
              <span className="text-xs text-cyber-purple block font-mono tracking-widest uppercase">Suite v3.0</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-1 text-xs font-mono text-gray-400">
              <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse"></span>
              SYSTEM ONLINE
            </div>
            <div className="h-6 w-px bg-white/10"></div>
            <button className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
              <span className="material-symbols-outlined text-cyber-yellow text-xl">history</span>
              <span className="hidden sm:inline">Logs</span>
            </button>
            <div className="w-9 h-9 rounded bg-gradient-to-br from-cyber-purple to-cyber-pink p-[2px] cursor-pointer hover:shadow-[0_0_10px_rgba(236,72,153,0.5)] transition-shadow">
              <div className="w-full h-full bg-cyber-black rounded flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-sm">person</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};
