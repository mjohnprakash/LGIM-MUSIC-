'use client';

import { TrackData } from '@/types/audio';
import { useAudio } from '@/contexts/AudioContext';
import { Play, Square, Trash2, Edit2, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface PadCardProps {
  track: TrackData;
}

export function PadCard({ track }: PadCardProps) {
  const { toggleTrackPlay, setTrackVolume, setTrackPan, setTrackSpeed, setTrackLoopPoints, removeTrack, renameTrack, masterState } = useAudio();
  const [isHovered, setIsHovered] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [tempName, setTempName] = useState(track.name);

  // If master is not playing, the track can be queued (isPlaying = true) but won't animate as actively playing
  const isEffectivelyPlaying = track.isPlaying && masterState.isPlaying;

  const handleNameSave = () => {
    if (tempName.trim()) {
      renameTrack(track.id, tempName.trim());
    } else {
      setTempName(track.name);
    }
    setIsEditingName(false);
  };

  const preventOverlap = (type: 'start' | 'end', val: number) => {
    if (type === 'start') {
      if (val >= track.loopEnd) val = Math.max(0, track.loopEnd - 0.1);
      setTrackLoopPoints(track.id, val, track.loopEnd);
    } else {
      if (val <= track.loopStart) val = Math.min(track.duration, track.loopStart + 0.1);
      setTrackLoopPoints(track.id, track.loopStart, val);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`relative flex flex-col rounded-3xl p-5 transition-all duration-500 overflow-hidden ${
        isEffectivelyPlaying
          ? 'bg-[#1e2a3b] shadow-[0_0_40px_rgba(59,130,246,0.3)] ring-1 ring-blue-500/50'
          : track.isPlaying 
            ? 'bg-[#2a2a2a] ring-1 ring-blue-500/20' // Queued to play
            : 'bg-[#171717] ring-1 ring-white/5 hover:ring-white/10 shadow-lg'
      }`}
    >
      {/* Background Pulse Animation when Playing */}
      <AnimatePresence>
        {isEffectivelyPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 2 / masterState.speed, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 bg-blue-500/20 rounded-3xl pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Header: Name & Remove */}
      <div className="flex justify-between items-start mb-4 z-10 relative">
        {isEditingName ? (
          <input
            autoFocus
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onBlur={handleNameSave}
            onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
            className="bg-black/50 text-white px-2 py-1 rounded text-sm w-full mr-2 outline-none border border-white/20 font-medium"
          />
        ) : (
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setIsEditingName(true)}
          >
            <h3 className={`font-semibold truncate max-w-[150px] ${isEffectivelyPlaying ? 'text-blue-100' : 'text-gray-200'}`}>
              {track.name}
            </h3>
            <Edit2 className="w-3 h-3 text-white/0 group-hover:text-white/30 transition-colors" />
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); setIsAdvancedOpen(!isAdvancedOpen); }}
            className={`p-1.5 rounded-full bg-black/20 text-gray-400 hover:bg-gray-700/50 hover:text-white transition-all ${isHovered || isAdvancedOpen ? 'opacity-100' : 'opacity-0'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); removeTrack(track.id); }}
            className={`p-1.5 rounded-full bg-black/20 text-red-400/50 hover:bg-red-500/20 hover:text-red-400 transition-all ${isHovered ? 'opacity-100' : 'opacity-0'}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tap Area / Play Button */}
      {!isAdvancedOpen && (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => toggleTrackPlay(track.id)}
          className={`flex-1 min-h-[120px] rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors z-10 cursor-pointer border ${
            track.isPlaying
              ? 'bg-blue-500 hover:bg-blue-400 border-blue-400 text-white shadow-[0_0_20px_rgba(59,130,246,0.3)]'
              : 'bg-black/30 hover:bg-black/40 border-white/5 text-gray-400 hover:text-white'
          }`}
        >
          {track.isPlaying ? (
            <Square className={`w-10 h-10 ${isEffectivelyPlaying ? 'fill-current' : ''}`} />
          ) : (
            <Play className="w-10 h-10 translate-x-1" />
          )}
          <span className="text-xs font-semibold tracking-wider uppercase opacity-80">
            {track.isPlaying ? 'Mute' : 'Play'}
          </span>
        </motion.button>
      )}

      {/* Advanced Settings */}
      {isAdvancedOpen && (
        <div className="flex-1 min-h-[120px] bg-black/40 rounded-2xl p-4 flex flex-col justify-center gap-4 z-10 border border-white/5">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Track Speed</span>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={track.speed}
              onChange={(e) => setTrackSpeed(track.id, parseFloat(e.target.value))}
              className="w-full accent-blue-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          
          <div className="flex gap-2">
            <div className="flex flex-col gap-1 w-1/2">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold truncate">Loop Start</span>
              <input
                type="range"
                min="0"
                max={track.duration}
                step="0.01"
                value={track.loopStart}
                onChange={(e) => preventOverlap('start', parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-green-400"
              />
            </div>
            
            <div className="flex flex-col gap-1 w-1/2">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold truncate">Loop End</span>
              <input
                type="range"
                min="0"
                max={track.duration}
                step="0.01"
                value={track.loopEnd}
                onChange={(e) => preventOverlap('end', parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-red-400"
              />
            </div>
          </div>
        </div>
      )}

      {/* Controls: Volume & Pan */}
      <div className="mt-5 flex flex-col gap-3 z-10">
        <label className="flex items-center gap-3 cursor-pointer group">
          <div className="w-16 flex flex-col">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Volume</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={track.volume}
            onChange={(e) => setTrackVolume(track.id, parseFloat(e.target.value))}
            className="w-full accent-gray-300 h-1 bg-black/40 rounded-lg appearance-none outline-none cursor-pointer"
          />
        </label>
        
        <label className="flex items-center gap-3 cursor-pointer group">
          <div className="w-16 flex flex-col">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Pan L/R</span>
          </div>
          <input
            type="range"
            min="-1"
            max="1"
            step="0.01"
            value={track.pan}
            onChange={(e) => setTrackPan(track.id, parseFloat(e.target.value))}
            className="w-full accent-gray-300 h-1 bg-black/40 rounded-lg appearance-none outline-none cursor-pointer"
          />
        </label>
      </div>

    </motion.div>
  );
}
