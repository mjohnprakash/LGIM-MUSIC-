'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AudioEngine } from '@/lib/audio/AudioEngine';
import { TrackData, MasterState } from '@/types/audio';

interface AudioContextType {
  tracks: TrackData[];
  masterState: MasterState;
  addTrack: (file: File) => Promise<void>;
  removeTrack: (id: string) => void;
  renameTrack: (id: string, name: string) => void;
  toggleTrackPlay: (id: string) => void;
  setTrackVolume: (id: string, volume: number) => void;
  setTrackPan: (id: string, pan: number) => void;
  setTrackLoopPoints: (id: string, start: number, end: number) => void;
  setTrackSpeed: (id: string, speed: number) => void;
  toggleMasterPlay: () => void;
  setMasterVolume: (volume: number) => void;
  setMasterSpeed: (speed: number) => void;
  resetAll: () => void;
}

const AudioContext = createContext<AudioContextType | null>(null);

export const AudioProvider = ({ children }: { children: React.ReactNode }) => {
  const engineRef = useRef<AudioEngine | null>(null);
  
  const [tracks, setTracks] = useState<TrackData[]>([]);
  const [masterState, setMasterState] = useState<MasterState>({
    isPlaying: false,
    volume: 1,
    speed: 1,
  });

  useEffect(() => {
    engineRef.current = new AudioEngine();
    return () => {
      engineRef.current?.stopMaster();
      engineRef.current?.context.close();
    };
  }, []);

  const addTrack = async (file: File) => {
    if (!engineRef.current || tracks.length >= 8) return;
    
    const id = crypto.randomUUID();
    const newTrack: TrackData = {
      id,
      name: file.name.replace(/\.[^/.]+$/, ""), // remove extension
      buffer: null,
      volume: 1,
      pan: 0,
      speed: 1,
      duration: 0,
      loopStart: 0,
      loopEnd: 0,
      isPlaying: false,
      isLoading: true,
    };
    
    setTracks(prev => [...prev, newTrack]);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioBuffer = await engineRef.current.decodeAudioData(arrayBuffer);
      
      setTracks(prev => prev.map(t => 
        t.id === id ? { ...t, buffer: audioBuffer, duration: audioBuffer.duration, loopEnd: audioBuffer.duration, isLoading: false, isPlaying: true } : t
      ));

      // Auto start track if master is playing
      if (masterState.isPlaying) {
        engineRef.current.playTrack(id, audioBuffer, 1, 0, 1, 0, audioBuffer.duration);
      }
    } catch (err) {
      console.error("Error decoding audio", err);
      removeTrack(id);
    }
  };

  const removeTrack = (id: string) => {
    engineRef.current?.stopTrack(id);
    setTracks(prev => prev.filter(t => t.id !== id));
  };

  const renameTrack = (id: string, name: string) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, name } : t));
  };

  const toggleTrackPlay = (id: string) => {
    setTracks(prev => prev.map(t => {
      if (t.id === id) {
        const nextState = !t.isPlaying;
        if (nextState && masterState.isPlaying && t.buffer) {
          engineRef.current?.playTrack(id, t.buffer, t.volume, t.pan, t.speed, t.loopStart, t.loopEnd);
        } else {
          engineRef.current?.stopTrack(id);
        }
        return { ...t, isPlaying: nextState };
      }
      return t;
    }));
  };

  const setTrackVolume = (id: string, volume: number) => {
    engineRef.current?.setTrackVolume(id, volume);
    setTracks(prev => prev.map(t => t.id === id ? { ...t, volume } : t));
  };

  const setTrackPan = (id: string, pan: number) => {
    engineRef.current?.setTrackPan(id, pan);
    setTracks(prev => prev.map(t => t.id === id ? { ...t, pan } : t));
  };

  const setTrackSpeed = (id: string, speed: number) => {
    engineRef.current?.updateTrackSpeed(id, speed);
    setTracks(prev => prev.map(t => t.id === id ? { ...t, speed } : t));
  };

  const setTrackLoopPoints = (id: string, start: number, end: number) => {
    engineRef.current?.updateTrackLoopPoints(id, start, end);
    setTracks(prev => prev.map(t => t.id === id ? { ...t, loopStart: start, loopEnd: end } : t));
  };

  const toggleMasterPlay = () => {
    const nextState = !masterState.isPlaying;
    setMasterState(prev => ({ ...prev, isPlaying: nextState }));
    
    if (nextState) {
      engineRef.current?.startMaster();
      // Play all tracks that are marked as playing
      tracks.forEach(t => {
        if (t.isPlaying && t.buffer) {
          engineRef.current?.playTrack(t.id, t.buffer, t.volume, t.pan, t.speed, t.loopStart, t.loopEnd);
        }
      });
    } else {
      engineRef.current?.stopMaster();
    }
  };

  const setMasterVolume = (volume: number) => {
    engineRef.current?.setMasterVolume(volume);
    setMasterState(prev => ({ ...prev, volume }));
  };

  const setMasterSpeed = (speed: number) => {
    engineRef.current?.setMasterSpeed(speed);
    // When master speed changes, we should update all actual track playbacks
    tracks.forEach(t => {
      engineRef.current?.updateTrackSpeed(t.id, t.speed);
    });
    setMasterState(prev => ({ ...prev, speed }));
  };

  const resetAll = () => {
    engineRef.current?.stopMaster();
    setTracks([]);
    setMasterState({ isPlaying: false, volume: 1, speed: 1 });
  };

  return (
    <AudioContext.Provider value={{
      tracks,
      masterState,
      addTrack,
      removeTrack,
      renameTrack,
      toggleTrackPlay,
      setTrackVolume,
      setTrackPan,
      setTrackSpeed,
      setTrackLoopPoints,
      toggleMasterPlay,
      setMasterVolume,
      setMasterSpeed,
      resetAll
    }}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within an AudioProvider');
  return context;
};
