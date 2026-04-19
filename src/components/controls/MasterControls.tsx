'use client';

import { useAudio } from '@/contexts/AudioContext';
import { Play, Square, RotateCcw, Volume2, FastForward } from 'lucide-react';
import { motion } from 'framer-motion';

export function MasterControls() {
  const { masterState, toggleMasterPlay, setMasterVolume, setMasterSpeed, resetAll, tracks } = useAudio();

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMasterVolume(parseFloat(e.target.value));
  };

  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMasterSpeed(parseFloat(e.target.value));
  };

  if (tracks.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl w-full mx-auto p-4 flex flex-col md:flex-row items-center justify-between bg-[#1a1a1a]/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl mb-8 gap-6 z-10"
    >
      {/* Play/Stop Button */}
      <button
        onClick={toggleMasterPlay}
        className={`flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${
          masterState.isPlaying
            ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
            : 'bg-blue-500 text-white hover:bg-blue-400 hover:scale-105 shadow-[0_0_20px_rgba(59,130,246,0.4)]'
        }`}
      >
        {masterState.isPlaying ? (
          <>
            <Square className="w-5 h-5 fill-current" />
            <span>Stop All</span>
          </>
        ) : (
          <>
            <Play className="w-5 h-5 fill-current" />
            <span>Play All</span>
          </>
        )}
      </button>

      <div className="flex-1 flex flex-col md:flex-row items-center gap-8 justify-center w-full">
        {/* Master Volume */}
        <div className="flex flex-col gap-2 w-full max-w-[200px]">
          <div className="flex justify-between items-center text-xs text-white/50 font-medium uppercase tracking-wider">
            <span>Global Volume</span>
            <Volume2 className="w-4 h-4" />
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={masterState.volume}
            onChange={handleVolumeChange}
            className="w-full accent-blue-500 h-1 bg-white/10 rounded-lg appearance-none outline-none cursor-pointer"
          />
        </div>

        {/* Master Speed */}
        <div className="flex flex-col gap-2 w-full max-w-[200px]">
          <div className="flex justify-between items-center text-xs text-white/50 font-medium uppercase tracking-wider">
            <span>Global Tempo</span>
            <FastForward className="w-4 h-4" />
          </div>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.05"
            value={masterState.speed}
            onChange={handleSpeedChange}
            className="w-full accent-blue-500 h-1 bg-white/10 rounded-lg appearance-none outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Reset All */}
      <button
        onClick={resetAll}
        className="flex items-center gap-2 px-4 py-2 text-sm text-white/50 hover:text-white/90 hover:bg-white/10 rounded-lg transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Reset Start</span>
      </button>
    </motion.div>
  );
}
