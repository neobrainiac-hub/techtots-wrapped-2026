import type {
  AudioManifest,
  DocumentaryMood,
  FilmScene,
  SfxCueType,
  TimedScriptLine,
} from '../types/wrapped';

/**
 * TechTots Wrapped 2026 — Narrated Audio & Score Mixing Engine
 * -----------------------------------------------------------------------------
 * 1. Narration layer: plays AI-generated narrator MP3 clips (stored under
 *    `/assets/audio/narration`) through Web Audio so captions follow real
 *    playback time. Clips are fetched once and cached; a clip is never
 *    regenerated at runtime. If a clip cannot be loaded the engine reports the
 *    failure (no silent fallback to captions or a synthetic voice).
 * 2. Score layer: plays the AI-generated instrumental track when a mood has a
 *    `actScoreUrls` entry, and otherwise drives the built-in Spotify-Wrapped
 *    style electronic groove engine (funky basslines, punchy percussion, synth
 *    hooks — purely instrumental). Switching tracks crossfades.
 * 3. Mixing: narration and music meet on separate gain buses under one master
 *    gain. Music smoothly ducks while narration loads or speaks and rises again
 *    during visual-only passages. Master gain follows the volume control.
 */

export type TtsEngineMode = 'ai' | 'unavailable';

export interface SpeechProgressSnapshot {
  sceneId: string | null;
  isSpeaking: boolean;
  isLoading: boolean;
  isCompleted: boolean;
  currentTimeSec: number | null;
  durationSec: number | null;
  activeLineIndex: number | null;
  engineMode: TtsEngineMode;
  errorMessage: string | null;
}

export interface AudioSourceStatus {
  scoreMode: 'custom' | 'synth';
  bpm: number;
  character: string;
  hasCustomSceneNarration: boolean;
  hasVoiceClip: boolean;
  isSpeechPlaying: boolean;
  isDucking: boolean;
  ttsEngineMode: TtsEngineMode;
  ttsError: string | null;
  narratorVoiceName: string;
}

interface GrooveProfile {
  bpm: number;
  character: string;
  kick: number[];
  snare: number[];
  hat: number[];
  bassMidi: number[];
  leadMidi: number[];
  chordMidi: number[];
  filterHz: number;
  intensity: number;
}

const PROFILES: Record<DocumentaryMood, GrooveProfile> = {
  opening: {
    bpm: 120,
    character: 'Anticipatory electronic entrance',
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0.3, 0, 0.5, 0, 0.3, 0, 0.6, 0.2, 0.3, 0, 0.5, 0, 0.4, 0.2, 0.7, 0.4],
    bassMidi: [38, 0, 0, 0, 38, 0, 0, 0, 41, 0, 0, 0, 43, 0, 45, 0],
    leadMidi: [62, 69, 72, 74],
    chordMidi: [50, 57, 60, 64],
    filterHz: 780,
    intensity: 0.68,
  },
  easter: {
    bpm: 122,
    character: 'Upbeat synth-funk groove',
    kick: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hat: [0.6, 0.3, 0.9, 0.3, 0.6, 0.3, 0.9, 0.4, 0.6, 0.3, 0.9, 0.3, 0.6, 0.4, 0.9, 0.6],
    bassMidi: [45, 0, 45, 57, 0, 0, 48, 0, 50, 0, 48, 0, 45, 0, 52, 55],
    leadMidi: [69, 72, 76, 79, 76, 72],
    chordMidi: [57, 60, 64, 67],
    filterHz: 1850,
    intensity: 0.95,
  },
  techverse: {
    bpm: 120,
    character: 'Adventurous bass & arpeggio',
    kick: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0.5, 0.2, 0.8, 0.4, 0.5, 0.2, 0.8, 0.5, 0.5, 0.2, 0.8, 0.4, 0.5, 0.3, 0.9, 0.6],
    bassMidi: [40, 0, 40, 0, 52, 0, 43, 0, 45, 0, 47, 0, 43, 0, 40, 47],
    leadMidi: [64, 67, 71, 76, 74, 71],
    chordMidi: [52, 55, 59, 64],
    filterHz: 1650,
    intensity: 0.92,
  },
  frostforge: {
    bpm: 124,
    character: 'Modern crystalline electro',
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0.4, 0.6, 0.9, 0.5, 0.4, 0.6, 0.9, 0.5, 0.4, 0.6, 0.9, 0.5, 0.4, 0.7, 1.0, 0.7],
    bassMidi: [48, 0, 48, 60, 0, 48, 46, 0, 43, 0, 43, 55, 0, 43, 46, 48],
    leadMidi: [72, 75, 79, 84, 79, 75],
    chordMidi: [60, 63, 67, 70],
    filterHz: 2100,
    intensity: 0.96,
  },
  numbers: {
    bpm: 126,
    character: 'Punchy rhythmic staccato',
    kick: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1],
    hat: [0.8, 0.3, 0.9, 0.4, 0.8, 0.3, 0.9, 0.5, 0.8, 0.3, 0.9, 0.4, 0.8, 0.5, 1.0, 0.8],
    bassMidi: [43, 55, 0, 43, 55, 0, 46, 0, 48, 60, 0, 48, 46, 0, 43, 0],
    leadMidi: [67, 74, 79, 74],
    chordMidi: [55, 62, 67, 70],
    filterHz: 2250,
    intensity: 1.0,
  },
  'team-intro': {
    bpm: 118,
    character: 'Emotional build & anticipation',
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1],
    hat: [0.25, 0, 0.4, 0, 0.25, 0, 0.4, 0.2, 0.3, 0.2, 0.5, 0.3, 0.4, 0.4, 0.6, 0.7],
    bassMidi: [41, 0, 0, 0, 41, 0, 0, 0, 43, 0, 0, 0, 45, 0, 48, 0],
    leadMidi: [65, 69, 72, 77],
    chordMidi: [53, 57, 60, 64],
    filterHz: 860,
    intensity: 0.58,
  },
  team: {
    bpm: 120,
    character: 'Memorable beat drop & warmth',
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0.5, 0.2, 0.8, 0.2, 0.5, 0.2, 0.8, 0.3, 0.5, 0.2, 0.8, 0.2, 0.5, 0.3, 0.9, 0.4],
    bassMidi: [41, 0, 53, 0, 45, 0, 43, 0, 48, 0, 60, 0, 43, 0, 45, 0],
    leadMidi: [65, 69, 72, 76, 74, 72],
    chordMidi: [53, 57, 60, 64],
    filterHz: 1720,
    intensity: 0.92,
  },
  awards: {
    bpm: 122,
    character: 'Celebratory electro shimmer',
    kick: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hat: [0.6, 0.4, 0.9, 0.4, 0.6, 0.4, 0.9, 0.5, 0.6, 0.4, 0.9, 0.4, 0.6, 0.5, 1.0, 0.7],
    bassMidi: [46, 0, 58, 0, 48, 0, 46, 0, 50, 0, 62, 0, 48, 0, 50, 53],
    leadMidi: [70, 74, 77, 82, 79, 77],
    chordMidi: [58, 62, 65, 69],
    filterHz: 2300,
    intensity: 1.0,
  },
  beyond: {
    bpm: 116,
    character: 'Modern electronic studio groove',
    kick: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0.5, 0.3, 0.7, 0.3, 0.5, 0.3, 0.8, 0.4, 0.5, 0.3, 0.7, 0.3, 0.5, 0.4, 0.8, 0.5],
    bassMidi: [38, 0, 50, 0, 38, 0, 41, 0, 43, 0, 45, 0, 43, 0, 41, 0],
    leadMidi: [62, 65, 69, 72, 69, 65],
    chordMidi: [50, 53, 57, 60],
    filterHz: 1480,
    intensity: 0.84,
  },
  reflection: {
    bpm: 114,
    character: 'Reflective controlled pulse',
    kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0.35, 0, 0.55, 0.2, 0.35, 0, 0.55, 0.2, 0.35, 0, 0.55, 0.2, 0.35, 0.2, 0.65, 0.3],
    bassMidi: [45, 0, 0, 0, 43, 0, 0, 0, 41, 0, 0, 0, 43, 0, 45, 0],
    leadMidi: [69, 72, 76, 72],
    chordMidi: [57, 60, 64, 67],
    filterHz: 1020,
    intensity: 0.72,
  },
  vision: {
    bpm: 124,
    character: 'Rising energy & anticipation',
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1],
    hat: [0.6, 0.4, 0.9, 0.5, 0.6, 0.4, 0.9, 0.6, 0.7, 0.5, 0.95, 0.6, 0.7, 0.7, 1.0, 0.9],
    bassMidi: [43, 43, 55, 43, 45, 45, 57, 45, 48, 48, 60, 48, 50, 50, 62, 50],
    leadMidi: [67, 72, 74, 79, 83, 79],
    chordMidi: [55, 60, 62, 67],
    filterHz: 2150,
    intensity: 0.98,
  },
  finale: {
    bpm: 126,
    character: 'Celebratory payoff drop',
    kick: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hat: [0.7, 0.5, 1.0, 0.5, 0.7, 0.5, 1.0, 0.6, 0.7, 0.5, 1.0, 0.5, 0.7, 0.6, 1.0, 0.8],
    bassMidi: [48, 0, 60, 48, 43, 0, 55, 43, 45, 0, 57, 45, 41, 0, 53, 43],
    leadMidi: [72, 76, 79, 84, 79, 76],
    chordMidi: [60, 64, 67, 72],
    filterHz: 2600,
    intensity: 1.0,
  },
};

const SCORE_FADE_SEC = 1.1;
const DUCK_ATTACK_SEC = 0.22;
const DUCK_RELEASE_SEC = 0.45;
const NARRATION_LEAD_IN_SEC = 0.35;

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface ScorePlayer {
  url: string;
  el: HTMLAudioElement;
  gain: GainNode;
  stopTimer: number | null;
}

class NarratedWrappedAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private speechGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  // Built-in groove engine state
  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;

  // AI score playback state
  private scorePlayers = new Map<string, ScorePlayer>();
  private activeScoreUrl: string | null = null;

  // Narration state
  private narrationBuffers = new Map<string, AudioBuffer>();
  private narrationRequests = new Map<string, Promise<AudioBuffer | null>>();
  private currentSpeechSource: AudioBufferSourceNode | null = null;
  private activeSpeechBuffer: AudioBuffer | null = null;
  private activeSceneId: string | null = null;
  private speechStartCtxTime = 0;
  private speechOffsetSec = 0;
  private speechDurationSec = 0;
  private loadingSceneId: string | null = null;
  private completedSceneId: string | null = null;
  private playbackEpoch = 0;

  private manifest: AudioManifest | null = null;
  private currentMood: DocumentaryMood = 'opening';
  private enabled = false;
  private paused = false;
  private volume = 0.8;
  private lastError: string | null = null;
  private cueCount = 0;
  private lastCue: SfxCueType | null = null;

  configure(manifest: AudioManifest, volume?: number) {
    this.manifest = manifest;
    if (typeof volume === 'number') {
      this.volume = Math.max(0, Math.min(1, volume));
    }
    this.applyMasterGain();
  }

  setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    this.applyMasterGain();
  }

  private getDuckFactor(): number {
    return this.manifest?.narrationDuckFactor ?? 0.34;
  }

  private isNarrationActive(): boolean {
    return Boolean(this.currentSpeechSource) || Boolean(this.loadingSceneId);
  }

  private applyMasterGain() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.enabled && !this.paused ? Math.max(0.0001, this.volume) : 0.0001;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
  }

  /** Smoothly ducks music under narration and lifts it during visual-only passages. */
  private updateDucking() {
    if (!this.ctx || !this.musicGain) return;
    const ducking = this.isNarrationActive() && this.enabled && !this.paused;
    const target = ducking ? this.getDuckFactor() : 1;
    const tau = ducking ? DUCK_ATTACK_SEC : DUCK_RELEASE_SEC;
    this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, tau);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value =
        this.enabled && !this.paused ? Math.max(0.0001, this.volume) : 0.0001;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.isNarrationActive() ? this.getDuckFactor() : 1;
      this.musicGain.connect(this.masterGain);

      this.speechGain = this.ctx.createGain();
      this.speechGain.gain.value = 1;
      this.speechGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.85;
      this.sfxGain.connect(this.masterGain);
    }
    if (!this.noiseBuffer) {
      const len = Math.floor(this.ctx.sampleRate * 0.35);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  /**
   * Unlocks Web Audio inside the Play gesture so music and narration can start
   * without being blocked by browser autoplay rules.
   */
  unlockAudioContext() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
  }

  getSpeechSnapshot(sceneId?: string): SpeechProgressSnapshot {
    const matchesScene = !sceneId || this.activeSceneId === sceneId;
    const isSpeaking = Boolean(this.currentSpeechSource) && this.enabled && !this.paused && matchesScene;

    let currentTimeSec: number | null = null;
    if (isSpeaking && this.ctx && this.speechDurationSec > 0) {
      currentTimeSec = Math.max(
        0,
        Math.min(this.speechDurationSec, this.ctx.currentTime - this.speechStartCtxTime)
      );
    }

    return {
      sceneId: this.activeSceneId,
      isSpeaking,
      isLoading: Boolean(this.loadingSceneId && (!sceneId || this.loadingSceneId === sceneId)),
      isCompleted: Boolean(sceneId && this.completedSceneId === sceneId),
      currentTimeSec,
      durationSec: isSpeaking ? this.speechDurationSec : null,
      activeLineIndex: null,
      engineMode: 'ai',
      errorMessage: this.lastError,
    };
  }

  getSourceStatus(
    mood: DocumentaryMood,
    sceneId?: string,
    voiceClipId?: string
  ): AudioSourceStatus {
    const scoreUrl = this.resolveScoreUrl(mood);
    const narrationUrl = sceneId ? this.resolveNarrationUrl(sceneId, voiceClipId) : null;
    const voiceClip = voiceClipId ? (this.manifest?.voiceClipUrls[voiceClipId] ?? null) : null;
    const profile = PROFILES[mood];

    return {
      scoreMode: scoreUrl ? 'custom' : 'synth',
      bpm: profile.bpm,
      character: profile.character,
      hasCustomSceneNarration: Boolean(narrationUrl),
      hasVoiceClip: Boolean(voiceClip),
      isSpeechPlaying: Boolean(this.currentSpeechSource) || Boolean(this.loadingSceneId),
      isDucking: this.isNarrationActive() && this.enabled && !this.paused,
      ttsEngineMode: 'ai',
      ttsError: this.lastError,
      narratorVoiceName: this.manifest?.narratorVoiceName ?? 'AI narrator',
    };
  }

  // ---------------------------------------------------------------------------
  // Score layer
  // ---------------------------------------------------------------------------

  private resolveScoreUrl(mood: DocumentaryMood): string | null {
    return this.manifest?.actScoreUrls[mood] ?? this.manifest?.defaultScoreUrl ?? null;
  }

  private getOrCreateScorePlayer(url: string): ScorePlayer | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return null;
    const existing = this.scorePlayers.get(url);
    if (existing) return existing;

    const el = new Audio(url);
    el.loop = true;
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    const srcNode = ctx.createMediaElementSource(el);
    const gain = ctx.createGain();
    gain.gain.value = 0;
    srcNode.connect(gain);
    gain.connect(this.musicGain);

    const player: ScorePlayer = { url, el, gain, stopTimer: null };
    el.addEventListener('error', () => {
      this.lastError = `Soundtrack audio could not be loaded (${url}).`;
    });
    this.scorePlayers.set(url, player);
    return player;
  }

  private fadeOutScorePlayer(player: ScorePlayer) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    player.gain.gain.cancelScheduledValues(now);
    player.gain.gain.setValueAtTime(Math.max(0.0001, player.gain.gain.value), now);
    player.gain.gain.linearRampToValueAtTime(0.0001, now + SCORE_FADE_SEC);
    if (player.stopTimer !== null) window.clearTimeout(player.stopTimer);
    player.stopTimer = window.setTimeout(() => {
      player.stopTimer = null;
      if (this.activeScoreUrl !== player.url) {
        try {
          player.el.pause();
        } catch {
          // ignore
        }
      }
    }, SCORE_FADE_SEC * 1000 + 120);
  }

  private playScoreForMood(mood: DocumentaryMood) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    const url = this.resolveScoreUrl(mood);

    if (!url) {
      // No generated track for this section — use the built-in groove engine.
      if (this.activeScoreUrl) {
        const active = this.scorePlayers.get(this.activeScoreUrl);
        if (active) this.fadeOutScorePlayer(active);
        this.activeScoreUrl = null;
      }
      this.startGrooveLoop();
      return;
    }

    this.stopGrooveLoop();

    // Same track already playing — let it continue so the musical identity is seamless.
    if (this.activeScoreUrl === url) {
      const player = this.scorePlayers.get(url);
      if (player) {
        const now = ctx.currentTime;
        player.gain.gain.cancelScheduledValues(now);
        player.gain.gain.setTargetAtTime(1, now, 0.2);
        if (player.el.paused) {
          void player.el.play().catch(() => {
            this.lastError =
              'Audio was blocked by your browser. Tap to enable sound.';
          });
        }
      }
      return;
    }

    // Fade out any other track currently playing.
    for (const player of this.scorePlayers.values()) {
      if (player.url !== url) this.fadeOutScorePlayer(player);
    }

    const player = this.getOrCreateScorePlayer(url);
    if (!player) return;

    if (player.stopTimer !== null) {
      window.clearTimeout(player.stopTimer);
      player.stopTimer = null;
    }

    try {
      player.el.currentTime = 0;
    } catch {
      // ignore seek failure on a not-yet-loaded element
    }

    const now = ctx.currentTime;
    player.gain.gain.cancelScheduledValues(now);
    player.gain.gain.setValueAtTime(0.0001, now);
    player.gain.gain.linearRampToValueAtTime(1, now + SCORE_FADE_SEC);
    this.activeScoreUrl = url;

    const playResult = player.el.play();
    if (playResult) {
      void playResult.catch(() => {
        this.lastError =
          'Audio was blocked by your browser. Tap to enable sound.';
      });
    }
  }

  private pauseScores() {
    this.scorePlayers.forEach((player) => {
      try {
        player.el.pause();
      } catch {
        // ignore
      }
    });
  }

  private resumeScores() {
    if (this.activeScoreUrl) {
      const player = this.scorePlayers.get(this.activeScoreUrl);
      if (player) {
        const playResult = player.el.play();
        if (playResult) {
          void playResult.catch(() => {
            this.lastError =
              'Audio was blocked by your browser. Tap to enable sound.';
          });
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Narration layer
  // ---------------------------------------------------------------------------

  private resolveNarrationUrl(sceneId: string, voiceClipId?: string): string | null {
    const sceneUrl = this.manifest?.sceneNarrationUrls[sceneId] ?? null;
    if (sceneUrl) return sceneUrl;
    if (voiceClipId) return this.manifest?.voiceClipUrls[voiceClipId] ?? null;
    return null;
  }

  private loadNarrationBuffer(sceneId: string, url: string): Promise<AudioBuffer | null> {
    const cached = this.narrationBuffers.get(sceneId);
    if (cached) return Promise.resolve(cached);

    const inflight = this.narrationRequests.get(sceneId);
    if (inflight) return inflight;

    const request = (async (): Promise<AudioBuffer | null> => {
      const ctx = this.ensureContext();
      if (!ctx) {
        this.lastError = 'Audio is not supported in this browser.';
        return null;
      }
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const bytes = await res.arrayBuffer();
        if (bytes.byteLength < 128) throw new Error('empty audio file');
        const decoded = await ctx.decodeAudioData(bytes.slice(0));
        this.narrationBuffers.set(sceneId, decoded);
        if (this.lastError?.startsWith('Narration audio')) this.lastError = null;
        return decoded;
      } catch (err) {
        const detail = err instanceof Error ? err.message : 'unknown error';
        this.lastError = `Narration audio could not be loaded (${detail}). Check the connection and press Restart to try again.`;
        return null;
      } finally {
        this.narrationRequests.delete(sceneId);
      }
    })();

    this.narrationRequests.set(sceneId, request);
    return request;
  }

  prefetchSceneNarration(sceneId: string, _scriptLines: TimedScriptLine[]) {
    const url = this.resolveNarrationUrl(sceneId);
    if (!url) return;
    if (this.narrationBuffers.has(sceneId)) return;
    void this.loadNarrationBuffer(sceneId, url);
  }

  /** Preloads every narration clip once so playback never waits on the network. */
  prepareAllNarration(scenes: FilmScene[]) {
    scenes.forEach((scene) => {
      const url = this.resolveNarrationUrl(scene.id, scene.voiceClipId);
      if (url && !this.narrationBuffers.has(scene.id)) {
        void this.loadNarrationBuffer(scene.id, url);
      }
    });
  }

  private startBufferPlayback(
    sceneId: string,
    buffer: AudioBuffer,
    offsetSec: number,
    epoch: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.speechGain || epoch !== this.playbackEpoch) return;

    this.stopCurrentBufferNode();

    const speed = this.manifest?.sceneNarrationSpeeds?.[sceneId] ?? 1;
    const effectiveDuration = buffer.duration / speed;
    const safeOffset = Math.max(0, Math.min(effectiveDuration - 0.05, offsetSec));
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = speed;
    src.connect(this.speechGain);

    this.activeSpeechBuffer = buffer;
    this.speechDurationSec = effectiveDuration;
    this.speechOffsetSec = safeOffset;
    this.speechStartCtxTime = ctx.currentTime - safeOffset;
    this.currentSpeechSource = src;
    this.completedSceneId = null;

    src.onended = () => {
      if (this.currentSpeechSource !== src) return;
      this.currentSpeechSource = null;
      this.speechOffsetSec = this.speechDurationSec;
      this.completedSceneId = sceneId;
      this.updateDucking();
    };

    src.start(0, Math.min(buffer.duration, safeOffset * speed));
    this.updateDucking();
  }

  private stopCurrentBufferNode() {
    if (this.currentSpeechSource) {
      const src = this.currentSpeechSource;
      this.currentSpeechSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
  }

  private pauseNarration() {
    if (this.currentSpeechSource && this.ctx) {
      this.speechOffsetSec = Math.max(
        0,
        Math.min(this.speechDurationSec, this.ctx.currentTime - this.speechStartCtxTime)
      );
      this.stopCurrentBufferNode();
    }
  }

  private resumeNarration() {
    if (
      this.activeSpeechBuffer &&
      this.activeSceneId &&
      this.completedSceneId !== this.activeSceneId &&
      this.speechOffsetSec < Math.max(0, this.speechDurationSec - 0.08)
    ) {
      this.startBufferPlayback(
        this.activeSceneId,
        this.activeSpeechBuffer,
        this.speechOffsetSec,
        this.playbackEpoch
      );
    }
  }

  async playSceneAudio(
    mood: DocumentaryMood,
    sceneId?: string,
    scriptLines?: TimedScriptLine[],
    voiceClipId?: string,
    accent: 'none' | 'drop' | 'riser' | 'hit' | 'award' = 'none',
    startProgressRatio = 0
  ) {
    this.currentMood = mood;
    if (!this.enabled || this.paused) return;

    this.ensureContext();

    // 1. Music layer — started synchronously so the first play() stays inside the user gesture.
    this.playScoreForMood(mood);

    // 2. Narration layer
    if (sceneId && scriptLines && scriptLines.length > 0) {
      const epoch = ++this.playbackEpoch;
      this.stopCurrentBufferNode();
      this.activeSceneId = sceneId;
      this.activeSpeechBuffer = null;
      this.completedSceneId = null;
      this.speechOffsetSec = 0;
      this.speechDurationSec = 0;

      const url = this.resolveNarrationUrl(sceneId, voiceClipId);
      if (!url) {
        this.loadingSceneId = null;
        this.lastError = 'No narration audio is available for this scene.';
        this.updateDucking();
        return;
      }

      this.loadingSceneId = sceneId;
      this.updateDucking();

      const buffer = await this.loadNarrationBuffer(sceneId, url);

      if (epoch !== this.playbackEpoch || !this.enabled || this.paused) {
        if (this.loadingSceneId === sceneId) this.loadingSceneId = null;
        this.updateDucking();
        return;
      }

      this.loadingSceneId = null;

      if (!buffer) {
        // Failure was recorded in lastError — music stays up, no silent caption-only fallback.
        this.updateDucking();
        return;
      }

      const speed = this.manifest?.sceneNarrationSpeeds?.[sceneId] ?? 1;
      const effectiveDuration = buffer.duration / speed;
      const offsetSec =
        startProgressRatio > 0.02 && startProgressRatio < 0.92
          ? effectiveDuration * startProgressRatio
          : 0;
      this.startBufferPlayback(sceneId, buffer, offsetSec, epoch);
    } else {
      this.playbackEpoch += 1;
      this.stopCurrentBufferNode();
      this.activeSceneId = null;
      this.activeSpeechBuffer = null;
      this.loadingSceneId = null;
      this.completedSceneId = null;
      this.speechDurationSec = 0;
      this.speechOffsetSec = 0;
      this.updateDucking();
    }

    if (accent !== 'none') {
      this.triggerTransitionAccent(accent, mood);
    }
  }

  /** Read-only snapshot of the live audio graph — used by the audio panel and dev diagnostics. */
  getDiagnostics() {
    const active = this.activeScoreUrl ? (this.scorePlayers.get(this.activeScoreUrl) ?? null) : null;
    return {
      contextState: this.ctx?.state ?? 'none',
      enabled: this.enabled,
      paused: this.paused,
      volume: this.volume,
      masterGain: this.masterGain?.gain.value ?? null,
      musicGain: this.musicGain?.gain.value ?? null,
      scoreUrl: this.activeScoreUrl,
      scorePlaying: Boolean(active && !active.el.paused && active.el.readyState >= 2),
      scoreCurrentTime: active ? active.el.currentTime : null,
      grooveRunning: this.schedulerTimer !== null,
      narrationSceneId: this.activeSceneId,
      narrationSpeaking: Boolean(this.currentSpeechSource),
      narrationLoading: Boolean(this.loadingSceneId),
      narrationTimeSec:
        this.currentSpeechSource && this.ctx ? this.ctx.currentTime - this.speechStartCtxTime : null,
      narrationDurationSec: this.speechDurationSec,
      ducking: this.isNarrationActive() && this.enabled && !this.paused,
      cueCount: this.cueCount,
      lastCue: this.lastCue,
      error: this.lastError,
    };
  }

  // ---------------------------------------------------------------------------
  // Transport controls
  // ---------------------------------------------------------------------------

  async setEnabled(
    next: boolean,
    mood: DocumentaryMood,
    sceneId?: string,
    scriptLines?: TimedScriptLine[],
    voiceClipId?: string
  ): Promise<boolean> {
    this.enabled = next;
    this.currentMood = mood;
    if (!next) {
      this.stopAllAudio();
      return false;
    }
    this.ensureContext();
    this.applyMasterGain();
    if (!this.paused) {
      await this.playSceneAudio(mood, sceneId, scriptLines, voiceClipId, 'none');
    }
    return true;
  }

  setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    if (!this.enabled) return;

    if (paused) {
      this.pauseScores();
      this.stopGrooveLoop();
      this.pauseNarration();
      this.applyMasterGain();
      this.updateDucking();
    } else {
      this.ensureContext();
      this.applyMasterGain();
      this.resumeScores();
      if (!this.activeScoreUrl) this.startGrooveLoop();
      this.resumeNarration();
      this.updateDucking();
    }
  }

  /**
   * Re-attempts playback after the browser blocked audio (autoplay policy).
   * Must be called from a user gesture (click / tap).
   */
  async retryAudioPlayback(
    mood: DocumentaryMood,
    sceneId?: string,
    scriptLines?: TimedScriptLine[],
    voiceClipId?: string,
    startProgressRatio = 0
  ) {
    this.lastError = null;
    this.unlockAudioContext();
    this.enabled = true;
    this.paused = false;
    this.applyMasterGain();
    await this.playSceneAudio(mood, sceneId, scriptLines, voiceClipId, 'none', startProgressRatio);
  }

  restartFilmAudio(mood: DocumentaryMood, sceneId?: string, scriptLines?: TimedScriptLine[]) {
    this.stepIndex = 0;
    this.currentMood = mood;
    this.completedSceneId = null;
    if (this.activeScoreUrl) {
      const player = this.scorePlayers.get(this.activeScoreUrl);
      if (player) {
        try {
          player.el.currentTime = 0;
        } catch {
          // ignore
        }
      }
    }
    if (this.enabled && !this.paused) {
      void this.playSceneAudio(mood, sceneId, scriptLines, undefined, 'hit', 0);
    }
  }

  private stopAllAudio() {
    this.playbackEpoch += 1;
    this.pauseScores();
    this.stopCurrentBufferNode();
    this.stopGrooveLoop();
    this.activeSceneId = null;
    this.activeSpeechBuffer = null;
    this.loadingSceneId = null;
    this.completedSceneId = null;
    this.speechOffsetSec = 0;
    this.speechDurationSec = 0;
    this.applyMasterGain();
    this.updateDucking();
  }

  dispose() {
    this.enabled = false;
    this.stopAllAudio();
    this.scorePlayers.forEach((player) => {
      if (player.stopTimer !== null) window.clearTimeout(player.stopTimer);
      try {
        player.el.pause();
      } catch {
        // ignore
      }
    });
    this.scorePlayers.clear();
    this.activeScoreUrl = null;
    this.narrationBuffers.clear();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.musicGain = null;
    this.speechGain = null;
    this.sfxGain = null;
  }

  // ---------------------------------------------------------------------------
  // Built-in instrumental groove engine (used for sections without a generated track)
  // ---------------------------------------------------------------------------

  private startGrooveLoop() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    if (this.schedulerTimer !== null) return;
    this.nextStepTime = ctx.currentTime + 0.04;
    this.schedulerTimer = window.setInterval(() => {
      if (!this.enabled || this.paused || !this.ctx) return;
      const lookahead = 0.14;
      while (this.nextStepTime < this.ctx.currentTime + lookahead) {
        this.scheduleStep(this.stepIndex, this.nextStepTime);
        const profile = PROFILES[this.currentMood];
        const sixteenthSec = 60 / profile.bpm / 4;
        this.nextStepTime += sixteenthSec;
        this.stepIndex = (this.stepIndex + 1) % 64;
      }
    }, 35);
  }

  private stopGrooveLoop() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private scheduleStep(globalStep: number, time: number) {
    if (!this.ctx || !this.musicGain) return;
    const p = PROFILES[this.currentMood];
    const step = globalStep % 16;

    if (p.kick[step]) this.triggerKick(time, p.intensity);
    if (p.snare[step]) this.triggerSnare(time, p.intensity);
    const hatLevel = p.hat[step];
    if (hatLevel > 0) this.triggerHat(time, hatLevel * p.intensity);

    const bassNote = p.bassMidi[step];
    if (bassNote > 0) this.triggerBass(time, midiToFreq(bassNote), p.filterHz, p.intensity);

    if (step === 0 || step === 6 || step === 10) {
      const stabGain = step === 0 ? 0.11 : 0.065;
      this.triggerChordStab(time, p.chordMidi, p.filterHz, stabGain * p.intensity);
    }

    if (step % 2 === 0 && (step !== 0 || globalStep % 32 === 0)) {
      const leadNote = p.leadMidi[(globalStep / 2) % p.leadMidi.length];
      if (leadNote) this.triggerPluck(time, midiToFreq(leadNote), p.filterHz, p.intensity);
    }
  }

  private triggerKick(time: number, intensity: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.09);

    gain.gain.setValueAtTime(0.42 * intensity, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  private triggerSnare(time: number, intensity: number) {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, time);
    filter.Q.setValueAtTime(0.9, time);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.18 * intensity, time);
    nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + 0.15);

    const body = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, time);
    body.frequency.exponentialRampToValueAtTime(110, time + 0.07);
    bGain.gain.setValueAtTime(0.14 * intensity, time);
    bGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
    body.connect(bGain);
    bGain.connect(this.musicGain);
    body.start(time);
    body.stop(time + 0.1);
  }

  private triggerHat(time: number, level: number) {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.065 * level, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicGain);
    src.start(time);
    src.stop(time + 0.06);
  }

  private triggerBass(time: number, freq: number, cutoff: number, intensity: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.2, time);
    filter.frequency.setValueAtTime(Math.min(1400, cutoff * 0.72), time);
    filter.frequency.exponentialRampToValueAtTime(190, time + 0.18);

    gain.gain.setValueAtTime(0.2 * intensity, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.21);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    sub.start(time);
    osc.stop(time + 0.22);
    sub.stop(time + 0.22);
  }

  private triggerChordStab(
    time: number,
    chordMidi: number[],
    cutoff: number,
    gainLevel: number
  ) {
    if (!this.ctx || !this.musicGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 1.15, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + 0.26);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainLevel, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    filter.connect(g);
    g.connect(this.musicGain);

    chordMidi.forEach((m) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(midiToFreq(m), time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + 0.3);
    });
  }

  private triggerPluck(time: number, freq: number, cutoff: number, intensity: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4200, cutoff * 1.8), time);
    filter.frequency.exponentialRampToValueAtTime(520, time + 0.14);

    g.gain.setValueAtTime(0.075 * intensity, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  // ---------------------------------------------------------------------------
  // Transition sound effects (sit on their own bus, never ducked by narration)
  // ---------------------------------------------------------------------------

  triggerTransitionAccent(
    accent: 'drop' | 'riser' | 'hit' | 'award',
    mood: DocumentaryMood
  ) {
    if (!this.enabled || this.paused) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const profile = PROFILES[mood];

    if (accent === 'hit' || accent === 'drop') {
      this.triggerSfxKick(now, 1.15);
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(accent === 'drop' ? 2400 : 1400, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        src.start(now);
        src.stop(now + 0.3);
      }
      return;
    }

    if (accent === 'riser') {
      if (!this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.Q.setValueAtTime(2.4, now);
      hp.frequency.setValueAtTime(320, now);
      hp.frequency.exponentialRampToValueAtTime(3600, now + 0.45);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.38);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.5);
      return;
    }

    if (accent === 'award') {
      profile.chordMidi.forEach((m, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(midiToFreq(m + 12), now + idx * 0.065);
        g.gain.setValueAtTime(0.0001, now + idx * 0.065);
        g.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.065 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.85);
        osc.connect(g);
        g.connect(this.sfxGain!);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.9);
      });
    }
  }

  private triggerSfxKick(time: number, intensity: number) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.1);
    gain.gain.setValueAtTime(0.4 * intensity, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  private cueTone(
    freq: number,
    start: number,
    duration: number,
    level: number,
    type: OscillatorType = 'sine',
    endFreq?: number
  ) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(level, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  /** Subtle, tasteful sound effects synced to reveals, counters and transitions. */
  triggerCue(cue: SfxCueType) {
    if (!this.enabled || this.paused) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    this.cueCount += 1;
    this.lastCue = cue;
    const now = ctx.currentTime + 0.005;

    if (cue === 'pop') {
      this.cueTone(420, now, 0.11, 0.075, 'sine', 760);
      return;
    }
    if (cue === 'tick') {
      this.cueTone(1180, now, 0.045, 0.045, 'triangle', 900);
      return;
    }
    if (cue === 'chime') {
      this.cueTone(880, now, 0.34, 0.05, 'sine');
      this.cueTone(1320, now + 0.07, 0.4, 0.045, 'sine');
      return;
    }
    if (cue === 'sparkle') {
      [1046, 1318, 1568, 2093].forEach((freq, idx) => {
        this.cueTone(freq, now + idx * 0.05, 0.24, 0.04, 'sine');
      });
      return;
    }
    if (cue === 'impact') {
      this.cueTone(150, now, 0.28, 0.16, 'sine', 46);
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1600, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        src.start(now);
        src.stop(now + 0.2);
      }
      return;
    }
    // whoosh
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(1.6, now);
    bp.frequency.setValueAtTime(380, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.07, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.36);
  }
}

export const audioEngine = new NarratedWrappedAudioEngine();

if (typeof window !== 'undefined' && import.meta.env?.DEV) {
  (window as unknown as { __ttAudioEngine?: NarratedWrappedAudioEngine }).__ttAudioEngine =
    audioEngine;
}
