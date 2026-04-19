export interface TrackData {
  id: string;
  name: string;
  buffer: AudioBuffer | null;
  volume: number;
  pan: number;
  speed: number;
  duration: number;
  loopStart: number;
  loopEnd: number;
  isPlaying: boolean;
  isLoading: boolean;
}

export interface MasterState {
  isPlaying: boolean;
  volume: number;
  speed: number;
}
