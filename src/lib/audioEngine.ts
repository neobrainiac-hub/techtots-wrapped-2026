import type {
  AudioManifest,
  DocumentaryMood,
  FilmScene,
  TimedScriptLine,
} from '../types/wrapped';

/**
 * TechTots Wrapped 2026 — Narrated Audio & Spotify Wrapped Groove Mixing Engine
 * -----------------------------------------------------------------------------
 * 1. Background Music Layer: Uses `actScoreUrls[mood]` / `defaultScoreUrl` when supplied,
 *    or drives a built-in Spotify Wrapped electronic groove engine (kick, snare/clap,
 *    hi-hats, funky synth basslines, chord stabs, melodic plucks, risers, drops).
 * 2. Batched Neural TTS Layer: Synthesizes all 8 chapters in 5 disk-cached batch calls via
 *    `/api/tts/batch` + `/api/tts` with dual-model failover (`gemini-3.8-flash-lite-tts` ->
 *    `gemini-3.8-flash-tts`), routing through Web Audio GainNodes for cross-device ducking.
 * 3. Watchdog-Guarded SpeechSynthesis Fallback: Primed synchronously on Play click,
 *    uses a single locked English voice, guards Chrome's 15s timeout & cancel race, and
 *    keeps speaking through to Chapter 08 if cloud TTS quota is temporarily unavailable.
 */

export type TtsEngineMode = 'gemini' | 'custom' | 'browser-fallback' | 'unavailable';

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

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function buildNarrationPromptText(lines: TimedScriptLine[]): string {
  return lines
    .map((line) => line.text.trim())
    .filter(Boolean)
    .join(' ');
}

function pickConsistentEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredOrder = [
    'Google US English',
    'Google UK English Male',
    'Google UK English Female',
    'Microsoft Aria Online (Natural)',
    'Microsoft Guy Online (Natural)',
    'Samantha',
    'Daniel',
    'Karen',
  ];

  for (const name of preferredOrder) {
    const found = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'));
    if (found) return found;
  }

  return voices.find((v) => v.lang.startsWith('en')) ?? voices[0] ?? null;
}

class NarratedWrappedAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private speechGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;

  private scoreAudio: HTMLAudioElement | null = null;
  private currentScoreSrc: string | null = null;

  // TTS buffers, batch queue, and runtime state
  private rawWavCache = new Map<string, ArrayBuffer>();
  private decodedSpeechCache = new Map<string, AudioBuffer>();
  private inFlightFetch = new Map<string, Promise<ArrayBuffer | null>>();
  private batchPromiseBySceneId = new Map<string, Promise<boolean>>();
  private warmupStarted = false;

  private currentSpeechSource: AudioBufferSourceNode | null = null;
  private activeSpeechBuffer: AudioBuffer | null = null;
  private activeSceneId: string | null = null;
  private speechStartCtxTime = 0;
  private speechOffsetSec = 0;
  private speechDurationSec = 0;
  private loadingSceneId: string | null = null;
  private completedSceneId: string | null = null;

  // Browser speechSynthesis fallback state & Chrome timers
  private fallbackLines: TimedScriptLine[] = [];
  private fallbackLineIdx: number | null = null;
  private fallbackVoice: SpeechSynthesisVoice | null = null;
  private fallbackSpeaking = false;
  private fallbackActiveEpoch = 0;
  private fallbackTimerId: number | null = null;
  private fallbackWatchdogId: number | null = null;
  private fallbackKeepaliveId: number | null = null;
  private voicesListenerRegistered = false;
  private speechSynthPrimed = false;

  private playbackEpoch = 0;
  private ttsEngineMode: TtsEngineMode = 'gemini';
  private lastTtsError: string | null = null;

  private manifest: AudioManifest | null = null;
  private currentMood: DocumentaryMood = 'opening';
  private enabled = false;
  private paused = false;
  private volume = 0.44;

  configure(manifest: AudioManifest, volume?: number) {
    this.manifest = manifest;
    if (typeof volume === 'number') {
      this.volume = Math.max(0, Math.min(1, volume));
    }
    this.registerVoicesListener();
    this.applyVolume();
  }

  private registerVoicesListener() {
    if (
      this.voicesListenerRegistered ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    this.voicesListenerRegistered = true;
    const refreshVoice = () => {
      if (!this.fallbackVoice) {
        this.fallbackVoice = pickConsistentEnglishVoice();
      }
    };
    refreshVoice();
    try {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoice);
    } catch {
      // Safari legacy browser fallback
    }
  }

  async checkServerTtsHealth(): Promise<void> {
    try {
      const res = await fetch('/api/tts/health');
      if (!res.ok) return;
      const data = (await res.json()) as { configured?: boolean };
      if (data.configured === false) {
        this.lastTtsError =
          'GEMINI_API_KEY is not configured in Settings > Secrets. Browser speech fallback will be used.';
        this.ttsEngineMode = 'browser-fallback';
      }
    } catch {
      // Ignore early boot error
    }
  }

  /**
   * Groups all 23 scenes into 5 clean batches so the ENTIRE 8-chapter documentary
   * synthesizes in at most 5 Gemini TTS requests total and persists to server disk cache.
   */
  prepareAllBatches(scenes: FilmScene[]) {
    if (this.warmupStarted || scenes.length === 0) return;
    this.warmupStarted = true;

    const chunks: FilmScene[][] = [];
    const batchSize = 5;
    for (let i = 0; i < scenes.length; i += batchSize) {
      chunks.push(scenes.slice(i, i + batchSize));
    }

    let chain: Promise<void> = Promise.resolve();
    let uncachedCount = 0;

    chunks.forEach((group) => {
      const items = group
        .map((s) => ({
          sceneId: s.id,
          text: buildNarrationPromptText(s.scriptLines),
        }))
        .filter((it) => it.text.length > 0);

      if (items.length === 0) return;

      let resolveBatch!: (ok: boolean) => void;
      const batchPromise = new Promise<boolean>((resolve) => {
        resolveBatch = resolve;
      });
      items.forEach((it) => this.batchPromiseBySceneId.set(it.sceneId, batchPromise));

      chain = chain.then(async () => {
        if (uncachedCount >= 2) {
          await new Promise((resolve) => window.setTimeout(resolve, 21000));
        }
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 48000);
        try {
          const res = await fetch('/api/tts/batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items }),
            signal: controller.signal,
          });
          if (!res.ok) {
            try {
              const payload = (await res.json()) as { error?: string };
              if (payload?.error) this.lastTtsError = payload.error;
            } catch {
              // noop
            }
            uncachedCount += 1;
            resolveBatch(false);
            return;
          }
          const data = (await res.json()) as { cached?: boolean };
          if (!data?.cached) {
            uncachedCount += 1;
          }
          resolveBatch(true);
        } catch {
          resolveBatch(false);
        } finally {
          window.clearTimeout(timeoutId);
        }
      });
    });
  }

  getSpeechSnapshot(sceneId?: string): SpeechProgressSnapshot {
    const matchesScene = !sceneId || this.activeSceneId === sceneId;
    const isSpeakingBuffer =
      Boolean(this.currentSpeechSource) && this.enabled && !this.paused && matchesScene;
    const isSpeakingFallback =
      this.fallbackSpeaking && this.enabled && !this.paused && matchesScene;
    const isSpeaking = isSpeakingBuffer || isSpeakingFallback;

    let currentTimeSec: number | null = null;
    if (isSpeakingBuffer && this.ctx && this.speechDurationSec > 0) {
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
      durationSec: isSpeakingBuffer ? this.speechDurationSec : null,
      activeLineIndex: isSpeakingFallback ? this.fallbackLineIdx : null,
      engineMode: this.ttsEngineMode,
      errorMessage: this.lastTtsError,
    };
  }

  getSourceStatus(
    mood: DocumentaryMood,
    sceneId?: string,
    voiceClipId?: string
  ): AudioSourceStatus {
    const customScore = this.manifest?.actScoreUrls[mood] ?? this.manifest?.defaultScoreUrl ?? null;
    const customNarration = sceneId ? (this.manifest?.sceneNarrationUrls[sceneId] ?? null) : null;
    const voiceClip = voiceClipId ? (this.manifest?.voiceClipUrls[voiceClipId] ?? null) : null;
    const profile = PROFILES[mood];
    const snap = this.getSpeechSnapshot(sceneId);
    const isSpeaking = snap.isSpeaking || snap.isLoading;

    return {
      scoreMode: customScore ? 'custom' : 'synth',
      bpm: profile.bpm,
      character: profile.character,
      hasCustomSceneNarration: Boolean(customNarration),
      hasVoiceClip: Boolean(voiceClip),
      isSpeechPlaying: snap.isSpeaking,
      isDucking: isSpeaking && this.enabled && !this.paused,
      ttsEngineMode: this.ttsEngineMode,
      ttsError: this.lastTtsError,
      narratorVoiceName:
        this.ttsEngineMode === 'browser-fallback'
          ? (this.fallbackVoice?.name ?? 'Browser Speech')
          : 'Zephyr (Gemini TTS)',
    };
  }

  setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    this.applyVolume();
  }

  private isDuckingActive(): boolean {
    const isSpeaking = Boolean(this.currentSpeechSource) || this.fallbackSpeaking;
    const isLoading = Boolean(this.loadingSceneId);
    return (isSpeaking || isLoading) && this.enabled && !this.paused;
  }

  private getEffectiveMusicVolume(): number {
    const factor = this.isDuckingActive() ? (this.manifest?.narrationDuckFactor ?? 0.34) : 1;
    return this.volume * factor;
  }

  private applyVolume() {
    const effectiveMusic = this.getEffectiveMusicVolume();
    if (this.scoreAudio) {
      this.scoreAudio.volume = Math.max(0, Math.min(1, effectiveMusic * 0.85));
    }
    if (this.ctx) {
      if (this.masterGain && this.enabled && !this.paused) {
        this.masterGain.gain.setTargetAtTime(
          Math.max(0.0001, effectiveMusic * 0.72),
          this.ctx.currentTime,
          0.14
        );
      }
      if (this.speechGain && this.enabled && !this.paused) {
        const voiceLevel = this.volume <= 0.01 ? 0.0001 : Math.min(1.0, this.volume * 1.45 + 0.14);
        this.speechGain.gain.setTargetAtTime(voiceLevel, this.ctx.currentTime, 0.06);
      }
    }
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
      this.masterGain.gain.setValueAtTime(
        this.enabled && !this.paused ? Math.max(0.0001, this.getEffectiveMusicVolume() * 0.72) : 0.0001,
        this.ctx.currentTime
      );
      this.masterGain.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.setValueAtTime(1, this.ctx.currentTime);
      this.musicBus.connect(this.masterGain);
    }
    if (!this.speechGain) {
      this.speechGain = this.ctx.createGain();
      const voiceLevel =
        this.enabled && !this.paused && this.volume > 0.01
          ? Math.min(1.0, this.volume * 1.45 + 0.14)
          : 0.0001;
      this.speechGain.gain.setValueAtTime(voiceLevel, this.ctx.currentTime);
      this.speechGain.connect(this.ctx.destination);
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
   * Synchronously unlocks Web Audio & primes browser SpeechSynthesis inside the Play gesture
   * so async audio and fallback speech both work seamlessly across all 8 chapters.
   */
  unlockAudioContext() {
    this.ensureContext();
    this.registerVoicesListener();
    if (
      !this.speechSynthPrimed &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    ) {
      this.speechSynthPrimed = true;
      try {
        if (!this.fallbackVoice) {
          this.fallbackVoice = pickConsistentEnglishVoice();
        }
        const prime = new SpeechSynthesisUtterance(' ');
        prime.volume = 0;
        prime.rate = 2;
        window.speechSynthesis.speak(prime);
      } catch {
        // Ignore if synthesis restricted
      }
    }
  }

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
      this.scoreAudio?.pause();
      this.stopGrooveLoop();
      this.pauseSpeechOnly();
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
    } else {
      this.ensureContext();
      this.resumeScoreAndGroove();
      this.resumeSpeechOnly();
      this.applyVolume();
    }
  }

  private pauseSpeechOnly() {
    if (this.currentSpeechSource && this.ctx) {
      this.speechOffsetSec = Math.max(
        0,
        Math.min(this.speechDurationSec, this.ctx.currentTime - this.speechStartCtxTime)
      );
      const src = this.currentSpeechSource;
      this.currentSpeechSource = null;
      try {
        src.stop();
        src.disconnect();
      } catch {
        // noop
      }
    }

    if (this.fallbackSpeaking && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.clearFallbackTimers();
      try {
        window.speechSynthesis.pause();
      } catch {
        // noop
      }
    }
  }

  private resumeSpeechOnly() {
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
      return;
    }

    if (
      this.ttsEngineMode === 'browser-fallback' &&
      this.activeSceneId &&
      this.completedSceneId !== this.activeSceneId &&
      this.fallbackLines.length > 0
    ) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          this.startFallbackKeepalive();
        } else if (!window.speechSynthesis.speaking) {
          const startIdx = this.fallbackLineIdx ?? 0;
          this.speakWithBrowserFallback(
            this.activeSceneId,
            this.fallbackLines,
            startIdx,
            this.playbackEpoch
          );
        }
      }
    }
  }

  private resumeScoreAndGroove() {
    const customScore =
      this.manifest?.actScoreUrls[this.currentMood] ?? this.manifest?.defaultScoreUrl ?? null;
    if (customScore && this.scoreAudio) {
      void this.scoreAudio.play().catch(() => this.startGrooveLoop());
    } else {
      this.startGrooveLoop();
    }
  }

  async prefetchSceneNarration(sceneId: string, scriptLines: TimedScriptLine[]) {
    if (!scriptLines.length) return;
    if (this.rawWavCache.has(sceneId) || this.decodedSpeechCache.has(sceneId)) return;
    // Wait for batch warmup if scheduled instead of firing redundant single calls
    if (this.batchPromiseBySceneId.has(sceneId)) return;
    void this.fetchSceneAudioBytes(sceneId, scriptLines);
  }

  private async fetchSceneAudioBytes(
    sceneId: string,
    scriptLines: TimedScriptLine[]
  ): Promise<ArrayBuffer | null> {
    const existing = this.rawWavCache.get(sceneId);
    if (existing) return existing;

    const customUrl = this.manifest?.sceneNarrationUrls[sceneId] ?? null;
    const text = buildNarrationPromptText(scriptLines);
    if (!customUrl && !text) return null;

    // Await active batch promise if this scene is inside the batch warmup queue
    if (!customUrl) {
      const batchWait = this.batchPromiseBySceneId.get(sceneId);
      if (batchWait) {
        await batchWait;
      }
    }

    const cacheKey = customUrl ? `custom:${customUrl}` : `tts:${sceneId}`;
    const inflight = this.inFlightFetch.get(cacheKey);
    if (inflight) return inflight;

    const reqPromise = (async (): Promise<ArrayBuffer | null> => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 16000);
      try {
        if (customUrl) {
          const res = await fetch(customUrl, { signal: controller.signal });
          if (!res.ok) throw new Error(`Custom audio failed (${res.status})`);
          const buf = await res.arrayBuffer();
          this.rawWavCache.set(sceneId, buf);
          this.ttsEngineMode = 'custom';
          this.lastTtsError = null;
          return buf;
        }

        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sceneId, text }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errMsg = `Speech API unavailable (${res.status})`;
          try {
            const payload = (await res.json()) as { error?: string };
            if (payload?.error) errMsg = payload.error;
          } catch {
            // noop
          }
          this.lastTtsError = errMsg;
          return null;
        }

        const wavBuffer = await res.arrayBuffer();
        if (wavBuffer.byteLength < 64) {
          this.lastTtsError = 'Received empty narration audio.';
          return null;
        }

        this.rawWavCache.set(sceneId, wavBuffer);
        this.lastTtsError = null;
        return wavBuffer;
      } catch (err) {
        this.lastTtsError =
          err instanceof Error ? err.message : 'Unable to reach TTS narration service.';
        return null;
      } finally {
        window.clearTimeout(timeoutId);
        this.inFlightFetch.delete(cacheKey);
      }
    })();

    this.inFlightFetch.set(cacheKey, reqPromise);
    return reqPromise;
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

    // 1. Background Soundtrack Layer
    const customScore =
      this.manifest?.actScoreUrls[mood] ?? this.manifest?.defaultScoreUrl ?? null;

    if (customScore) {
      this.stopGrooveLoop();
      try {
        if (!this.scoreAudio || this.currentScoreSrc !== customScore) {
          this.scoreAudio?.pause();
          this.scoreAudio = new Audio(customScore);
          this.scoreAudio.loop = true;
          this.currentScoreSrc = customScore;
        }
        this.scoreAudio.volume = Math.max(0, Math.min(1, this.getEffectiveMusicVolume() * 0.85));
        await this.scoreAudio.play();
      } catch {
        this.startGrooveLoop();
      }
    } else {
      this.scoreAudio?.pause();
      this.startGrooveLoop();
    }

    // 2. Spoken Narration Layer (only when inside a film scene with script lines)
    if (sceneId && scriptLines && scriptLines.length > 0) {
      const epoch = ++this.playbackEpoch;
      this.stopSpeechAudioInternal(false);
      this.activeSceneId = sceneId;
      this.completedSceneId = null;
      this.speechOffsetSec = 0;

      const customClipUrl = voiceClipId ? (this.manifest?.voiceClipUrls[voiceClipId] ?? null) : null;
      const effectiveUrl = this.manifest?.sceneNarrationUrls[sceneId] ?? customClipUrl;

      this.loadingSceneId = sceneId;
      this.applyVolume();

      let decoded = effectiveUrl ? undefined : this.decodedSpeechCache.get(sceneId);
      if (!decoded) {
        const bytes = await this.fetchSceneAudioBytes(sceneId, scriptLines);
        if (epoch !== this.playbackEpoch || !this.enabled || this.paused) {
          if (this.loadingSceneId === sceneId) this.loadingSceneId = null;
          this.applyVolume();
          return;
        }

        if (bytes && this.ctx) {
          try {
            decoded = await this.ctx.decodeAudioData(bytes.slice(0));
            this.decodedSpeechCache.set(sceneId, decoded);
            this.ttsEngineMode = effectiveUrl ? 'custom' : 'gemini';
          } catch {
            decoded = undefined;
            this.lastTtsError = 'Failed to decode WAV narration audio.';
          }
        }
      } else {
        this.ttsEngineMode = effectiveUrl ? 'custom' : 'gemini';
      }

      if (epoch !== this.playbackEpoch || !this.enabled || this.paused) {
        if (this.loadingSceneId === sceneId) this.loadingSceneId = null;
        this.applyVolume();
        return;
      }

      this.loadingSceneId = null;

      if (decoded) {
        const offsetSec =
          startProgressRatio > 0.02 && startProgressRatio < 0.92
            ? decoded.duration * startProgressRatio
            : 0;
        this.startBufferPlayback(sceneId, decoded, offsetSec, epoch);
      } else {
        const startLineIdx =
          startProgressRatio > 0.05
            ? Math.min(scriptLines.length - 1, Math.floor(startProgressRatio * scriptLines.length))
            : 0;
        this.speakWithBrowserFallback(sceneId, scriptLines, startLineIdx, epoch);
      }
    } else {
      this.playbackEpoch += 1;
      this.stopSpeechAudioInternal(true);
    }

    if (accent !== 'none') {
      this.triggerTransitionAccent(accent, mood);
    }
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

    const safeOffset = Math.max(0, Math.min(buffer.duration - 0.05, offsetSec));
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.speechGain);

    this.activeSpeechBuffer = buffer;
    this.speechDurationSec = buffer.duration;
    this.speechOffsetSec = safeOffset;
    this.speechStartCtxTime = ctx.currentTime - safeOffset;
    this.currentSpeechSource = src;
    this.completedSceneId = null;

    src.onended = () => {
      if (this.currentSpeechSource !== src) return;
      this.currentSpeechSource = null;
      this.speechOffsetSec = this.speechDurationSec;
      this.completedSceneId = sceneId;
      this.applyVolume();
    };

    src.start(0, safeOffset);
    this.applyVolume();
  }

  private clearFallbackTimers() {
    if (this.fallbackTimerId !== null) {
      window.clearTimeout(this.fallbackTimerId);
      this.fallbackTimerId = null;
    }
    if (this.fallbackWatchdogId !== null) {
      window.clearTimeout(this.fallbackWatchdogId);
      this.fallbackWatchdogId = null;
    }
    if (this.fallbackKeepaliveId !== null) {
      window.clearInterval(this.fallbackKeepaliveId);
      this.fallbackKeepaliveId = null;
    }
  }

  private startFallbackKeepalive() {
    if (this.fallbackKeepaliveId !== null) {
      window.clearInterval(this.fallbackKeepaliveId);
    }
    // Prevents Chrome from pausing SpeechSynthesis mid-utterance (~15s bug)
    this.fallbackKeepaliveId = window.setInterval(() => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (!this.fallbackSpeaking || this.paused) return;
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        try {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        } catch {
          // noop
        }
      }
    }, 9500);
  }

  private speakWithBrowserFallback(
    sceneId: string,
    lines: TimedScriptLine[],
    startIdx: number,
    epoch: number
  ) {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      this.ttsEngineMode = 'unavailable';
      this.fallbackSpeaking = false;
      this.applyVolume();
      return;
    }

    this.ttsEngineMode = 'browser-fallback';
    this.fallbackLines = lines;
    this.fallbackActiveEpoch = epoch;
    this.clearFallbackTimers();

    const needsDelay = window.speechSynthesis.speaking || window.speechSynthesis.pending;
    if (needsDelay) {
      window.speechSynthesis.cancel();
    }

    if (!this.fallbackVoice) {
      this.fallbackVoice = pickConsistentEnglishVoice();
    }

    const speakIndex = (idx: number) => {
      if (
        epoch !== this.fallbackActiveEpoch ||
        epoch !== this.playbackEpoch ||
        !this.enabled ||
        this.paused
      ) {
        return;
      }

      if (idx >= lines.length) {
        this.clearFallbackTimers();
        this.fallbackSpeaking = false;
        this.fallbackLineIdx = null;
        this.completedSceneId = sceneId;
        this.applyVolume();
        return;
      }

      const line = lines[idx];
      const utterance = new SpeechSynthesisUtterance(line.text);
      if (this.fallbackVoice) {
        utterance.voice = this.fallbackVoice;
      }
      utterance.lang = 'en-US';
      utterance.rate = 0.96;
      utterance.pitch = 1.0;
      utterance.volume = this.volume <= 0.01 ? 0 : Math.min(1, this.volume * 1.35 + 0.15);

      let settled = false;
      const advanceLine = () => {
        if (settled) return;
        settled = true;
        if (this.fallbackWatchdogId !== null) {
          window.clearTimeout(this.fallbackWatchdogId);
          this.fallbackWatchdogId = null;
        }
        if (epoch !== this.playbackEpoch || this.paused) return;
        speakIndex(idx + 1);
      };

      utterance.onstart = () => {
        if (epoch !== this.playbackEpoch) return;
        this.fallbackSpeaking = true;
        this.fallbackLineIdx = idx;
        this.applyVolume();
      };

      utterance.onend = advanceLine;

      utterance.onerror = (evt) => {
        if (evt.error === 'canceled' || evt.error === 'interrupted') return;
        this.clearFallbackTimers();
        this.fallbackSpeaking = false;
        this.fallbackLineIdx = null;
        this.ttsEngineMode = 'unavailable';
        this.lastTtsError =
          this.lastTtsError ?? `Browser speech synthesis error: ${evt.error}`;
        this.applyVolume();
      };

      // Safety watchdog in case browser speech fails to emit `onend`
      const estimatedMs = Math.max(7000, Math.round(line.text.length * 85) + 4500);
      this.fallbackWatchdogId = window.setTimeout(advanceLine, estimatedMs);

      this.fallbackSpeaking = true;
      this.fallbackLineIdx = idx;
      this.applyVolume();
      window.speechSynthesis.speak(utterance);
      this.startFallbackKeepalive();
    };

    if (needsDelay) {
      this.fallbackSpeaking = true;
      this.fallbackLineIdx = startIdx;
      this.applyVolume();
      this.fallbackTimerId = window.setTimeout(() => speakIndex(startIdx), 55);
    } else {
      speakIndex(startIdx);
    }
  }

  restartFilmAudio(mood: DocumentaryMood, sceneId?: string, scriptLines?: TimedScriptLine[]) {
    this.stepIndex = 0;
    this.currentMood = mood;
    this.completedSceneId = null;
    if (this.scoreAudio) {
      try {
        this.scoreAudio.currentTime = 0;
      } catch {
        // noop
      }
    }
    if (this.enabled && !this.paused) {
      void this.playSceneAudio(mood, sceneId, scriptLines, undefined, 'hit', 0);
    }
  }

  private stopCurrentBufferNode() {
    if (this.currentSpeechSource) {
      const src = this.currentSpeechSource;
      this.currentSpeechSource = null;
      try {
        src.stop();
        src.disconnect();
      } catch {
        // noop
      }
    }
  }

  private stopSpeechAudioInternal(clearScene: boolean) {
    this.stopCurrentBufferNode();
    this.loadingSceneId = null;
    this.clearFallbackTimers();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.fallbackActiveEpoch += 1;
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // noop
      }
    }
    this.fallbackSpeaking = false;
    this.fallbackLineIdx = null;

    if (clearScene) {
      this.activeSceneId = null;
      this.activeSpeechBuffer = null;
      this.speechOffsetSec = 0;
      this.speechDurationSec = 0;
      this.completedSceneId = null;
    }
    this.applyVolume();
  }

  private startGrooveLoop() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.masterGain.gain.setTargetAtTime(
      Math.max(0.0001, this.getEffectiveMusicVolume() * 0.72),
      ctx.currentTime,
      0.12
    );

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
    if (!this.ctx || !this.musicBus) return;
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
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.09);

    gain.gain.setValueAtTime(0.42 * intensity, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  private triggerSnare(time: number, intensity: number) {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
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
    nGain.connect(this.musicBus);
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
    bGain.connect(this.musicBus);
    body.start(time);
    body.stop(time + 0.1);
  }

  private triggerHat(time: number, level: number) {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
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
    g.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.06);
  }

  private triggerBass(time: number, freq: number, cutoff: number, intensity: number) {
    if (!this.ctx || !this.musicBus) return;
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
    gain.connect(this.musicBus);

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
    if (!this.ctx || !this.musicBus) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 1.15, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + 0.26);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainLevel, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    filter.connect(g);
    g.connect(this.musicBus);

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
    if (!this.ctx || !this.musicBus) return;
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
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  triggerTransitionAccent(
    accent: 'drop' | 'riser' | 'hit' | 'award',
    mood: DocumentaryMood
  ) {
    if (!this.enabled || this.paused) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;

    const now = ctx.currentTime;
    const profile = PROFILES[mood];

    if (accent === 'hit' || accent === 'drop') {
      this.triggerKick(now, 1.15);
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
        g.connect(this.musicBus);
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
      g.connect(this.musicBus);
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
        g.connect(this.musicBus!);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.9);
      });
    }
  }

  private stopAllAudio() {
    this.playbackEpoch += 1;
    this.scoreAudio?.pause();
    this.stopSpeechAudioInternal(true);
    this.stopGrooveLoop();
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
    }
  }

  dispose() {
    this.enabled = false;
    this.stopAllAudio();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.musicBus = null;
    this.speechGain = null;
  }
}

export const audioEngine = new NarratedWrappedAudioEngine();
