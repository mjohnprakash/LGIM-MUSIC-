'use client';

import { useAudio } from '@/contexts/AudioContext';
import { PadCard } from './PadCard';
import { motion, AnimatePresence } from 'framer-motion';

export function TrackGrid() {
  const { tracks } = useAudio();

  if (tracks.length === 0) return null;

  return (
    <motion.div 
      layout
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full max-w-7xl mx-auto p-4"
    >
      <AnimatePresence mode="popLayout">
        {tracks.map(track => (
          <PadCard key={track.id} track={track} />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
