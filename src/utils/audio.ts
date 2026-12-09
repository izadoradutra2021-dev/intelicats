/**
 * Web Audio API synthesizer for retro sound effects, ambient study generators,
 * and Lo-Fi synthesized chord beats with real-time visualizer support.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Master sound FX volume and toggle
let soundFxEnabled = true;

export function setSoundFxEnabled(enabled: boolean) {
  soundFxEnabled = enabled;
}

export function isSoundFxEnabled(): boolean {
  return soundFxEnabled;
}

/**
 * Play authentic 90s retro mouse click sound
 */
export function playRetroClick() {
  if (!soundFxEnabled) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.03);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.035);
  } catch {
    // Audio context might be restricted before interaction
  }
}

/**
 * Play vintage window open / notification chime
 */
export function playRetroChime() {
  if (!soundFxEnabled) return;
  try {
    const ctx = getAudioContext();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + i * 0.06;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.08, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.26);
    });
  } catch {
    // ignore audio restriction
  }
}

/**
 * Play Pomodoro session completion fanfare
 */
export function playTimerCompleteFanfare() {
  if (!soundFxEnabled) return;
  try {
    const ctx = getAudioContext();
    const notes = [587.33, 659.25, 783.99, 880, 1046.5]; // D5, E5, G5, A5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.12;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.45);
    });
  } catch {
    // ignore
  }
}

// ==========================================
// AMBIENT & LO-FI SYNTH ENGINE
// ==========================================

export interface AmbientTrack {
  id: string;
  name: string;
  artist: string;
  type: 'lofi' | 'rain' | 'cafe' | 'binaural' | 'typing';
  bpm: number;
}

export const STUDY_TRACKS: AmbientTrack[] = [
  { id: 'lofi_dream', name: 'Lavender Dreams (Lo-Fi)', artist: 'Lilac Station 98', type: 'lofi', bpm: 72 },
  { id: 'rain_window', name: 'Rain on Y2K Glass', artist: 'Atmosphere Studio', type: 'rain', bpm: 0 },
  { id: 'cozy_cafe', name: 'Lo-Fi Cafe & Vinyl Crackle', artist: 'Retro Beats Crew', type: 'cafe', bpm: 80 },
  { id: 'binaural_432', name: '432Hz Deep Alpha Focus', artist: 'Cyber Mind', type: 'binaural', bpm: 0 },
  { id: 'keyboard_study', name: 'Mechanical Keyboard Rhythm', artist: 'Tokyo Library Room', type: 'typing', bpm: 90 },
];

class MusicEngine {
  private isPlaying = false;
  private currentTrack: AmbientTrack = STUDY_TRACKS[0];
  private volume = 0.6;
  private timerId: number | null = null;
  private activeNodes: (AudioNode | { stop?: () => void })[] = [];
  public analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private listeners: (() => void)[] = [];

  constructor() {
    // initial state
  }

  public subscribe(cb: () => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach(cb => cb());
  }

  public getStatus() {
    return {
      isPlaying: this.isPlaying,
      currentTrack: this.currentTrack,
      volume: this.volume,
    };
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && audioCtx) {
      this.masterGain.gain.setValueAtTime(this.volume, audioCtx.currentTime);
    }
    this.notify();
  }

  public setTrack(track: AmbientTrack) {
    const wasPlaying = this.isPlaying;
    if (this.isPlaying) {
      this.stop();
    }
    this.currentTrack = track;
    this.notify();
    if (wasPlaying) {
      this.play();
    }
  }

  public nextTrack() {
    const idx = STUDY_TRACKS.findIndex(t => t.id === this.currentTrack.id);
    const nextIdx = (idx + 1) % STUDY_TRACKS.length;
    this.setTrack(STUDY_TRACKS[nextIdx]);
  }

  public prevTrack() {
    const idx = STUDY_TRACKS.findIndex(t => t.id === this.currentTrack.id);
    const prevIdx = (idx - 1 + STUDY_TRACKS.length) % STUDY_TRACKS.length;
    this.setTrack(STUDY_TRACKS[prevIdx]);
  }

  public togglePlay() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.play();
    }
  }

  public play() {
    const ctx = getAudioContext();
    this.stopNodes();

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 64;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, ctx.currentTime);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    this.isPlaying = true;
    this.notify();

    switch (this.currentTrack.type) {
      case 'lofi':
        this.startLofiSynth(ctx, this.masterGain);
        break;
      case 'rain':
        this.startRainSynth(ctx, this.masterGain);
        break;
      case 'cafe':
        this.startCafeCrackleSynth(ctx, this.masterGain);
        break;
      case 'binaural':
        this.startBinauralSynth(ctx, this.masterGain);
        break;
      case 'typing':
        this.startTypingSynth(ctx, this.masterGain);
        break;
    }
  }

  public stop() {
    this.isPlaying = false;
    this.stopNodes();
    this.notify();
  }

  private stopNodes() {
    if (this.timerId) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.activeNodes.forEach(item => {
      try {
        if ('stop' in item && typeof item.stop === 'function') {
          item.stop();
        }
        if ('disconnect' in item && typeof (item as AudioNode).disconnect === 'function') {
          (item as AudioNode).disconnect();
        }
      } catch {
        // ignore
      }
    });
    this.activeNodes = [];
  }

  // Synthesize peaceful Lo-Fi Rhodes / Synth chords progression
  private startLofiSynth(ctx: AudioContext, output: AudioNode) {
    // Chord progression in Fmaj7 -> Dm9 -> Gm7 -> C7(b9)
    const chords = [
      [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj7 / Fmaj9
      [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
      [196.0, 233.08, 293.66, 349.23, 440.0],  // Gm7 / Gm9
      [130.81, 196.0, 246.94, 311.13, 392.0],  // C7
    ];
    let chordIndex = 0;

    const playChord = () => {
      if (!this.isPlaying) return;
      const chord = chords[chordIndex];
      chordIndex = (chordIndex + 1) % chords.length;

      const now = ctx.currentTime;
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        // Soft vintage Rhodes sound: warm sine + gentle harmonics
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.02);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450 + Math.random() * 200, now);
        filter.Q.value = 1.8;

        const duration = 2.4;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(output);

        osc.start(now);
        osc.stop(now + duration + 0.1);
        this.activeNodes.push(osc, filter, gain);
      });
    };

    playChord();
    this.timerId = window.setInterval(playChord, 2400);

    // Subtle background vinyl crackle
    this.addVinylCrackle(ctx, output, 0.02);
  }

  // Synthesize rain using filtered noise buffers
  private startRainSynth(ctx: AudioContext, output: AudioNode) {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02; // Brown noise approximation
      lastOut = data[i];
      data[i] *= 3.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(output);

    noise.start();
    this.activeNodes.push(noise, filter, gain);
  }

  // Synthesize vinyl crackle & soft cafe chatter tone
  private startCafeCrackleSynth(ctx: AudioContext, output: AudioNode) {
    this.addVinylCrackle(ctx, output, 0.08);

    // Soft warm drone
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, ctx.currentTime);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(output);

    osc.start();
    this.activeNodes.push(osc, filter, gain);
  }

  private startBinauralSynth(ctx: AudioContext, output: AudioNode) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(432, ctx.currentTime); // Base tone

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(442, ctx.currentTime); // 10Hz Alpha beat difference

    gain.gain.setValueAtTime(0.12, ctx.currentTime);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(output);

    osc1.start();
    osc2.start();
    this.activeNodes.push(osc1, osc2, gain);
  }

  private startTypingSynth(ctx: AudioContext, output: AudioNode) {
    const click = () => {
      if (!this.isPlaying) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200 + Math.random() * 800, now);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(output);

      osc.start(now);
      osc.stop(now + 0.045);
      this.activeNodes.push(osc, gain);
    };

    const scheduleRandomClicks = () => {
      click();
      if (Math.random() > 0.4) {
        window.setTimeout(click, 80 + Math.random() * 120);
      }
    };

    scheduleRandomClicks();
    this.timerId = window.setInterval(scheduleRandomClicks, 380);
  }

  private addVinylCrackle(ctx: AudioContext, output: AudioNode, volume = 0.05) {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      if (Math.random() < 0.003) {
        data[i] = (Math.random() * 2 - 1) * 0.9;
      } else {
        data[i] = (Math.random() * 2 - 1) * 0.02;
      }
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);

    noise.connect(gain);
    gain.connect(output);

    noise.start();
    this.activeNodes.push(noise, gain);
  }
}

export const musicEngine = new MusicEngine();
