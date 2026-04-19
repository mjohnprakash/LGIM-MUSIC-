export class AudioEngine {
  context: AudioContext;
  masterGain: GainNode;
  masterStartTime: number = 0;
  isPlaying: boolean = false;
  speed: number = 1.0;

  // Nodes per track
  trackSources: Map<string, AudioBufferSourceNode> = new Map();
  trackGains: Map<string, GainNode> = new Map();
  trackPanners: Map<string, StereoPannerNode> = new Map();

  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.context.createGain();
    this.masterGain.connect(this.context.destination);
  }

  async decodeAudioData(fileData: ArrayBuffer): Promise<AudioBuffer> {
    return await this.context.decodeAudioData(fileData);
  }

  startMaster() {
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
    this.isPlaying = true;
    this.masterStartTime = this.context.currentTime;
    
    // Resume all currently "playing" tracks
    // Wait, it's easier if tracks are always scheduled, 
    // but AudioBufferSourceNode can only be started once!
    // So whenever we "Play" or "Start Master", we re-create the source nodes.
  }

  stopMaster() {
    this.isPlaying = false;
    // Stop all source nodes
    this.trackSources.forEach(source => {
      try { source.stop(); } catch {}
      source.disconnect();
    });
    this.trackSources.clear();
  }

  setMasterVolume(val: number) {
    this.masterGain.gain.setTargetAtTime(val, this.context.currentTime, 0.05);
  }

  setMasterSpeed(val: number) {
    this.speed = val;
    // We do NOT automatically update here unless we know trackSpeeds,
    // actually we should let the Context re-trigger play or we can maintain track speeds.
    // It's easier if the context calls updating functions.
  }

  updateTrackSpeed(id: string, trackSpeed: number) {
    const source = this.trackSources.get(id);
    if (source) {
      source.playbackRate.setValueAtTime(this.speed * trackSpeed, this.context.currentTime);
    }
  }

  updateTrackLoopPoints(id: string, loopStart: number, loopEnd: number) {
    const source = this.trackSources.get(id);
    if (source) {
      source.loopStart = loopStart;
      source.loopEnd = loopEnd;
    }
  }

  playTrack(id: string, buffer: AudioBuffer, trackVolume: number, pan: number, trackSpeed: number = 1.0, loopStart: number = 0, loopEnd: number = buffer.duration) {
    if (!this.isPlaying) return; // Wait for master to play

    this.stopTrack(id); // Clean up existing if any

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = loopStart;
    source.loopEnd = loopEnd;
    source.playbackRate.value = this.speed * trackSpeed;

    const panner = this.context.createStereoPanner();
    panner.pan.value = pan;

    const gain = this.context.createGain();
    gain.gain.value = trackVolume;

    source.connect(panner);
    panner.connect(gain);
    gain.connect(this.masterGain);

    this.trackSources.set(id, source);
    this.trackPanners.set(id, panner);
    this.trackGains.set(id, gain);

    // Sync logic:
    const loopDuration = loopEnd - loopStart;
    const timeSinceMasterStart = this.context.currentTime - this.masterStartTime;
    // Offset relative to the loop start point, scaled by total speed
    const offset = ((timeSinceMasterStart * (this.speed * trackSpeed)) % loopDuration) + loopStart;

    source.start(0, offset);
  }

  stopTrack(id: string) {
    const source = this.trackSources.get(id);
    if (source) {
      try { source.stop(); } catch {}
      source.disconnect();
      this.trackSources.delete(id);
    }
  }

  setTrackVolume(id: string, val: number) {
    const gain = this.trackGains.get(id);
    if (gain) {
      gain.gain.setTargetAtTime(val, this.context.currentTime, 0.05);
    }
  }

  setTrackPan(id: string, val: number) {
    const panner = this.trackPanners.get(id);
    if (panner) {
      panner.pan.setTargetAtTime(val, this.context.currentTime, 0.05);
    }
  }
}

