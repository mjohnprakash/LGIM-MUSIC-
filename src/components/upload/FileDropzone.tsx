'use client';

import { useDropzone } from 'react-dropzone';
import { useAudio } from '@/contexts/AudioContext';
import { UploadCloud } from 'lucide-react';
import { useCallback } from 'react';

export function FileDropzone() {
  const { addTrack, tracks } = useAudio();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    // Only upload up to remaining slots (max 8)
    const remainingSlots = 8 - tracks.length;
    const filesToUpload = acceptedFiles.slice(0, remainingSlots);
    
    for (const file of filesToUpload) {
      await addTrack(file);
    }
  }, [addTrack, tracks.length]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/wav': ['.wav'],
      'audio/mpeg': ['.mp3'],
    },
  });

  if (tracks.length >= 8) return null; // Hide if full

  return (
    <div
      {...getRootProps()}
      className={`max-w-4xl w-full mx-auto p-12 mt-8 rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-4 ${
        isDragActive
          ? 'border-blue-500 bg-blue-500/10'
          : 'border-white/10 bg-[#121212] hover:bg-[#1a1a1a] hover:border-white/20'
      }`}
    >
      <input {...getInputProps()} />
      <UploadCloud className={`w-12 h-12 transition-colors duration-300 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />
      <div className="text-center">
        <h3 className="text-xl font-medium mb-2 text-white">Drag & drop loops here</h3>
        <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold flex gap-2 justify-center">
          <span>WAV</span>
          <span>•</span>
          <span>MP3</span>
        </p>
      </div>
    </div>
  );
}
