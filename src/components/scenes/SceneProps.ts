import type { FilmExperienceContent, FilmScene, MediaSlot } from '../../types/wrapped';

export interface SceneProps {
  content: FilmExperienceContent;
  scene: FilmScene;
  elapsedSec: number;
  isPaused: boolean;
  reducedMotion: boolean;
  onInspectMedia: (slot: MediaSlot) => void;
}

export function sceneClamp(sec: number): number {
  return Math.max(0, sec);
}
