import melToonPortrait from '../assets/images/mel_toon_portrait_1798425311847.jpg';
import type { AudioManifest } from '../types/wrapped';

/**
 * TECHTOTS WRAPPED 2026 — Media, Soundtrack & Narration Asset Manifest
 * -------------------------------------------------------------------------
 * 1. Authentic photography & screenshots live in `documentaryMedia`.
 * 2. Replaceable electronic music tracks live in `defaultScoreUrl` / `actScoreUrls`.
 * 3. Spoken narration is generated automatically via Gemini Neural TTS (`/api/tts`).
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
  /** Global electronic soundtrack URL (e.g. '/audio/techtots-wrapped-score.mp3') */
  defaultScoreUrl: null,

  /** Optional per-chapter electronic track overrides */
  actScoreUrls: {
    opening: null,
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

  /** Per-scene narrator voice-over audio recordings (matching scenes in filmScript.ts) */
  sceneNarrationUrls: {
    'scene-1-idea': null,
    'scene-1-snapshot': null,
    'scene-2-easter': null,
    'scene-2-techverse': null,
    'scene-2-frostforge': null,
    'scene-3-programmes': null,
    'scene-3-days': null,
    'scene-3-split': null,
    'scene-3-community': null,
    'scene-3-certificates': null,
    'scene-4-opening': null,
    'scene-4-martha': null,
    'scene-4-temple': null,
    'scene-4-trinity': null,
    'scene-4-collective': null,
    'scene-5-ryan': null,
    'scene-5-mel': null,
    'scene-6-behind': null,
    'scene-6-techtotsgen': null,
    'scene-7-achievement': null,
    'scene-7-challenge': null,
    'scene-8-expansion': null,
    'scene-8-closing': null,
  },

  /** Optional authentic team interviews or real programme clips */
  voiceClipUrls: {
    'clip-easter': null,
    'clip-techverse': null,
    'clip-frostforge': null,
    'clip-team': null,
    'clip-beyond': null,
  },

  /** Automatically dips background music to this fraction while narrator or speech plays */
  narrationDuckFactor: 0.34,

  initialVolume: 0.44,
};
