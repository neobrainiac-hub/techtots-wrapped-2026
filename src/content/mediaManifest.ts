import melToonPortrait from '../assets/images/mel_toon_portrait_1798425311847.jpg';
import type { AudioManifest } from '../types/wrapped';

/**
 * TECHTOTS WRAPPED 2026 — Media, Soundtrack & Narration Asset Manifest
 * -------------------------------------------------------------------------
 * 1. Authentic photography & screenshots live in `documentaryMedia`.
 * 2. Replaceable electronic music tracks live in `defaultScoreUrl` / `actScoreUrls`.
 * 3. Spoken narration is AI-generated once (Base44 speech generation) and stored in
 *    `/assets/audio/narration` — the same files are reused on every playback.
 * 4. Optional recorded overrides can still be placed in `sceneNarrationUrls` or `voiceClipUrls`.
 */

export const brandAssets = {
  logoSrc: null as string | null,
};

export const documentaryMedia: Record<string, string | null> = {
  // Chapter 02 — Easter Takeover (April 2026 · 4 days · Onsite)
  'easter-girls-writing': '/assets/aistudio/iu_798279ea.jpeg',
  'easter-girl-attentive': '/assets/aistudio/WhatsApp_Image_2026-12-28_at_2.53.57_AM_1ff4a813.jpeg',
  'easter-boy-writing': '/assets/aistudio/h_5d03495d.jpeg',
  'easter-laptop-ai': '/assets/aistudio/WhatsApp_Image_2026-12-28_at_2.53.56_AM_22e2119f.jpeg',

  // Chapter 02 — TechVerse 2.0 (August 2026 · 7 days)
  'techverse-lead': '/assets/aistudio/WhatsApp_Image_2026-12-28_at_2.53.57_AM_1ff4a813.jpeg',

  // Chapter 02 — Frostforge Holiday Bootcamp 2.0 (Dec 16–19, 2026 · 4 days · Online)
  'frostforge-meet': '/assets/aistudio/l_19dbf631.jpeg',
  'frostforge-desk': '/assets/aistudio/k_b0f3efed.jpeg',
  'frostforge-notes': '/assets/aistudio/c_22935816.jpeg',

  // Chapter 04 — Core Team
  'team-martha': '/assets/aistudio/mar_42e47fb0.jpeg',
  'team-temple': '/assets/aistudio/tem_fc9981f9.jpeg',
  'team-trinity': '/assets/aistudio/tri_63c53d19.jpeg',

  // Chapter 05 — Special Recognition Awards
  'award-ryan': '/assets/aistudio/RR_f65d65b8.jpeg',
  'award-mel': melToonPortrait,

  // Chapter 06 — Beyond What People Saw / TechTotsGen
  'techtotsgen-home': '/assets/aistudio/Screenshot_2026-12-28_031044_d8eedac7.png',
};

export const documentaryAudio: AudioManifest = {
  /** AI-generated instrumental soundtrack sections (Base44 music generation, no vocals) */
  defaultScoreUrl: null,

  /**
   * Per-mood score overrides. `opening` uses the generated instrumental track;
   * moods left as `null` play the built-in electronic groove engine so the film
   * always has a continuous instrumental score.
   */
  actScoreUrls: {
    opening: '/assets/audio/score/opening.mp3',
    easter: null,
    techverse: null,
    frostforge: null,
    numbers: null,
    'team-intro': null,
    team: null,
    awards: null,
    beyond: null,
    reflection: null,
    vision: null,
    finale: null,
  },

  /**
   * AI-generated narrator audio (Base44 speech generation, voice: spark).
   * Generated once and stored as static files — reused on every playback.
   */
  sceneNarrationUrls: {
    'scene-1-idea': '/assets/audio/narration/scene-1-idea.mp3',
    'scene-1-snapshot': '/assets/audio/narration/scene-1-snapshot.mp3',
    'scene-2-easter': '/assets/audio/narration/scene-2-easter.mp3',
    'scene-2-techverse': '/assets/audio/narration/scene-2-techverse.mp3',
    'scene-2-frostforge': '/assets/audio/narration/scene-2-frostforge.mp3',
    'scene-3-programmes': '/assets/audio/narration/scene-3-programmes.mp3',
    'scene-3-days': '/assets/audio/narration/scene-3-days.mp3',
    'scene-3-split': '/assets/audio/narration/scene-3-split.mp3',
    'scene-3-community': '/assets/audio/narration/scene-3-community.mp3',
    'scene-3-certificates': '/assets/audio/narration/scene-3-certificates.mp3',
    'scene-4-opening': '/assets/audio/narration/scene-4-opening.mp3',
    'scene-4-martha': '/assets/audio/narration/scene-4-martha.mp3',
    'scene-4-temple': '/assets/audio/narration/scene-4-temple.mp3',
    'scene-4-trinity': '/assets/audio/narration/scene-4-trinity.mp3',
    'scene-4-collective': '/assets/audio/narration/scene-4-collective.mp3',
    'scene-5-ryan': '/assets/audio/narration/scene-5-ryan.mp3',
    'scene-5-mel': '/assets/audio/narration/scene-5-mel.mp3',
    'scene-6-behind': '/assets/audio/narration/scene-6-behind.mp3',
    'scene-6-techtotsgen': '/assets/audio/narration/scene-6-techtotsgen.mp3',
    'scene-7-achievement': '/assets/audio/narration/scene-7-achievement.mp3',
    'scene-7-challenge': '/assets/audio/narration/scene-7-challenge.mp3',
    'scene-8-expansion': '/assets/audio/narration/scene-8-expansion.mp3',
    'scene-8-closing': '/assets/audio/narration/scene-8-closing.mp3',
  },

  /** Optional authentic team interviews or real programme clips */
  voiceClipUrls: {
    'clip-easter': null,
    'clip-techverse': null,
    'clip-frostforge': null,
    'clip-team': null,
    'clip-beyond': null,
  },

  /** Narrator identity shown in the audio panel */
  narratorVoiceName: 'Spark · AI narrator',

  /** Automatically dips background music to this fraction while narrator or speech plays */
  narrationDuckFactor: 0.34,

  initialVolume: 0.8,
};
