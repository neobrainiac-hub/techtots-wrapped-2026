import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { collectPreloadUrls } from '../content/filmScript';
import { audioEngine, type SpeechProgressSnapshot } from '../lib/audioEngine';
import type {
  AudioManifest,
  FilmChapterSummary,
  FilmScene,
  MediaSlot,
  SfxCueType,
  TimedScriptLine,
} from '../types/wrapped';

export type FilmPhase = 'premiere' | 'playing' | 'ended';

interface UseFilmPlayerProps {
  scenes: FilmScene[];
  chapters: FilmChapterSummary[];
  totalDurationSec: number;
  audioManifest: AudioManifest;
}

const INITIAL_SPEECH_SNAPSHOT: SpeechProgressSnapshot = {
  sceneId: null,
  isSpeaking: false,
  isLoading: false,
  isCompleted: false,
  currentTimeSec: null,
  durationSec: null,
  activeLineIndex: null,
  engineMode: 'ai',
  errorMessage: null,
};

function cueForScene(scene: FilmScene, lineIndex: number, total: number): SfxCueType {
  if (
    scene.kind === 'c3-stat-single' ||
    scene.kind === 'c3-stat-days' ||
    scene.kind === 'c3-stat-split' ||
    scene.kind === 'c3-stat-community'
  ) {
    return 'chime';
  }
  if (scene.kind === 'c5-award') {
    return lineIndex === total - 1 ? 'sparkle' : 'pop';
  }
  if (scene.kind === 'c8-closing' || scene.kind === 'c8-expansion') return 'chime';
  if (scene.kind === 'c1-idea' && lineIndex === total - 1) return 'impact';
  return lineIndex === 0 ? 'pop' : 'tick';
}

function resolveSpokenScriptLine(
  lines: TimedScriptLine[],
  snap: SpeechProgressSnapshot,
  sceneId: string,
  sceneElapsedSec: number,
  isSoundOn: boolean
): TimedScriptLine | null {
  if (!lines.length) return null;

  const snapMatches = snap.sceneId === sceneId;

  // Browser fallback speaks line-by-line cleanly
  if (snapMatches && snap.activeLineIndex !== null && snap.isSpeaking) {
    return lines[snap.activeLineIndex] ?? null;
  }

  // Gemini Neural TTS (or custom studio WAV) maps caption to live AudioBuffer position
  if (
    snapMatches &&
    snap.isSpeaking &&
    typeof snap.currentTimeSec === 'number' &&
    typeof snap.durationSec === 'number' &&
    snap.durationSec > 0
  ) {
    const clipTimeSec = snap.currentTimeSec;
    if (lines.every((l) => l.isMeasured)) {
      return lines.filter((l) => clipTimeSec >= l.startOffsetSec).at(-1) ?? lines[0];
    }
    const weights = lines.map((l) => Math.max(12, l.text.length) + 10);
    const totalWeight = weights.reduce((acc, w) => acc + w, 0);
    const targetWeight = (snap.currentTimeSec / snap.durationSec) * totalWeight;

    let cumulative = 0;
    for (let i = 0; i < lines.length; i += 1) {
      cumulative += weights[i];
      if (targetWeight <= cumulative || i === lines.length - 1) {
        return lines[i];
      }
    }
  }

  // Once spoken audio finishes for this scene, clear captions during musical outro
  if (isSoundOn && snapMatches && snap.isCompleted) {
    return null;
  }

  // If muted or awaiting audio buffer start, align cleanly to scripted scene offsets
  return (
    lines.find(
      (line) => sceneElapsedSec >= line.startOffsetSec && sceneElapsedSec <= line.endOffsetSec
    ) ?? null
  );
}

export function useFilmPlayer({
  scenes,
  chapters,
  totalDurationSec,
  audioManifest,
}: UseFilmPlayerProps) {
  const [phase, setPhase] = useState<FilmPhase>('premiere');
  const [filmTimeSec, setFilmTimeSec] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [isSoundOn, setIsSoundOn] = useState(false);
  const [musicVolume, setMusicVolume] = useState(audioManifest.initialVolume);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isProjectorMode, setIsProjectorMode] = useState(false);
  const [isChaptersOpen, setIsChaptersOpen] = useState(false);
  const [isAudioPanelOpen, setIsAudioPanelOpen] = useState(false);
  const [isHudVisible, setIsHudVisible] = useState(true);
  const [inspectedMedia, setInspectedMedia] = useState<MediaSlot | null>(null);
  const [speechSnapshot, setSpeechSnapshot] = useState<SpeechProgressSnapshot>(
    INITIAL_SPEECH_SNAPSHOT
  );
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const lastTickRef = useRef<number | null>(null);
  const hudTimerRef = useRef<number | null>(null);
  const prevSceneIdRef = useRef<string | null>(null);
  const pendingSeekRatioRef = useRef<number>(0);
  const speechDoneHoldUntilRef = useRef<number>(0);
  const wasSpeakingAtHoldRef = useRef<boolean>(false);
  const firedCuesRef = useRef<Set<string>>(new Set());
  const filmTimeRef = useRef<number>(0);
  filmTimeRef.current = filmTimeSec;

  // Preload documentary photographs & synthesize all 8 chapters in 5 sequential batches
  useEffect(() => {
    if (typeof window === 'undefined') return;
    collectPreloadUrls().forEach((url) => {
      const img = new Image();
      img.src = url;
    });
    audioEngine.prepareAllNarration(scenes);
  }, [scenes]);

  // Configure continuous instrumental + narration audio mixer
  useEffect(() => {
    audioEngine.configure(audioManifest, musicVolume);
    return () => {
      audioEngine.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioManifest]);

  useEffect(() => {
    audioEngine.setVolume(musicVolume);
  }, [musicVolume]);

  // Resolve current scene, elapsed time inside scene, and active chapter
  const currentSceneIndex = useMemo(() => {
    const idx = scenes.findIndex(
      (s) => filmTimeSec >= s.startSec && filmTimeSec < s.endSec
    );
    return idx >= 0 ? idx : scenes.length - 1;
  }, [scenes, filmTimeSec]);

  const currentScene = scenes[currentSceneIndex] ?? scenes[0];
  const sceneElapsedSec = Math.max(0, filmTimeSec - currentScene.startSec);

  const currentSceneRef = useRef(currentScene);
  currentSceneRef.current = currentScene;

  const isSoundOnRef = useRef(isSoundOn);
  isSoundOnRef.current = isSoundOn;

  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const activeChapter = useMemo(() => {
    return chapters.find((c) => c.id === currentScene.chapterId) ?? chapters[0];
  }, [chapters, currentScene.chapterId]);

  const activeScriptLine: TimedScriptLine | null = useMemo(() => {
    if (phase === 'premiere') return null;
    return resolveSpokenScriptLine(
      currentScene.scriptLines,
      speechSnapshot,
      currentScene.id,
      sceneElapsedSec,
      isSoundOn
    );
  }, [phase, currentScene.scriptLines, currentScene.id, speechSnapshot, sceneElapsedSec, isSoundOn]);

  // Prefetch next 2 scenes in the background whenever the active scene advances
  useEffect(() => {
    if (phase !== 'playing') return;
    const next1 = scenes[currentSceneIndex + 1];
    const next2 = scenes[currentSceneIndex + 2];
    if (next1) void audioEngine.prefetchSceneNarration(next1.id, next1.scriptLines);
    if (next2) void audioEngine.prefetchSceneNarration(next2.id, next2.scriptLines);
  }, [phase, currentSceneIndex, scenes]);

  // Reset speech completion breath tracker when switching scenes
  useEffect(() => {
    wasSpeakingAtHoldRef.current = false;
    speechDoneHoldUntilRef.current = 0;
  }, [currentScene.id]);

  // Continuous film playback clock synced cleanly to spoken narration completion
  useEffect(() => {
    const shouldTick =
      phase === 'playing' && !isPaused && !isChaptersOpen && !inspectedMedia;
    if (!shouldTick) {
      lastTickRef.current = null;
      setSpeechSnapshot(audioEngine.getSpeechSnapshot(currentSceneRef.current.id));
      return;
    }

    let rafId = 0;
    let lastSnapSyncMs = 0;

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const deltaSec = Math.min(0.08, Math.max(0, (now - lastTickRef.current) / 1000));
      lastTickRef.current = now;

      const scene = currentSceneRef.current;
      const snap = audioEngine.getSpeechSnapshot(scene.id);

      if (now - lastSnapSyncMs >= 75) {
        lastSnapSyncMs = now;
        setSpeechSnapshot(snap);
      }

      // Fire a subtle cue each time a narration beat begins on screen.
      const elapsedNow = Math.max(0, filmTimeRef.current - scene.startSec);
      for (let i = 0; i < scene.scriptLines.length; i += 1) {
        const line = scene.scriptLines[i];
        if (elapsedNow >= line.startOffsetSec && !firedCuesRef.current.has(line.id)) {
          firedCuesRef.current.add(line.id);
          if (isSoundOnRef.current && !isPausedRef.current) {
            audioEngine.triggerCue(cueForScene(scene, i, scene.scriptLines.length));
          }
        }
      }

      setFilmTimeSec((prev) => {
        const next = prev + deltaSec;
        const holdBoundary = scene.endSec - 0.06;

        if (isSoundOnRef.current && next >= holdBoundary) {
          if (snap.isSpeaking || snap.isLoading) {
            wasSpeakingAtHoldRef.current = true;
            speechDoneHoldUntilRef.current = 0;
            return Math.min(prev, holdBoundary);
          }

          // Give a brief 0.35s musical transition breath if narration held past visual end
          if (wasSpeakingAtHoldRef.current) {
            if (speechDoneHoldUntilRef.current === 0) {
              speechDoneHoldUntilRef.current = now + 350;
            }
            if (now < speechDoneHoldUntilRef.current) {
              return Math.min(prev, holdBoundary);
            }
          }
        }

        if (next >= totalDurationSec) {
          setPhase('ended');
          return totalDurationSec;
        }
        return next;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastTickRef.current = null;
    };
  }, [phase, isPaused, isChaptersOpen, inspectedMedia, totalDurationSec]);

  // Sync audio pause state
  useEffect(() => {
    if (phase === 'playing') {
      audioEngine.setPaused(isPaused || isChaptersOpen || Boolean(inspectedMedia));
    } else if (phase === 'ended') {
      audioEngine.setPaused(false);
    }
  }, [phase, isPaused, isChaptersOpen, inspectedMedia]);

  // Trigger mood progression, TTS narration playback & beat accents on scene transitions
  useEffect(() => {
    if (phase !== 'playing') {
      prevSceneIdRef.current = null;
      return;
    }

    const isNewScene = prevSceneIdRef.current !== currentScene.id;
    prevSceneIdRef.current = currentScene.id;
    if (!isNewScene) return;

    const ratio = pendingSeekRatioRef.current;
    pendingSeekRatioRef.current = 0;
    firedCuesRef.current = new Set();

    void audioEngine.playSceneAudio(
      currentScene.mood,
      currentScene.id,
      currentScene.scriptLines,
      currentScene.voiceClipId,
      currentScene.entryAccent ?? 'none',
      ratio
    );
  }, [
    phase,
    currentScene.id,
    currentScene.mood,
    currentScene.scriptLines,
    currentScene.voiceClipId,
    currentScene.entryAccent,
  ]);

  // Track native fullscreen changes cleanly
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        setIsProjectorMode(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Auto-hide HUD during uninterrupted playback
  const revealHud = useCallback(() => {
    setIsHudVisible(true);
    if (hudTimerRef.current !== null) {
      window.clearTimeout(hudTimerRef.current);
      hudTimerRef.current = null;
    }
    if (phase === 'playing' && !isPaused && !isAudioPanelOpen && !isChaptersOpen) {
      hudTimerRef.current = window.setTimeout(() => {
        setIsHudVisible(false);
      }, 2800);
    }
  }, [phase, isPaused, isAudioPanelOpen, isChaptersOpen]);

  useEffect(() => {
    if (phase !== 'playing' || isPaused || isAudioPanelOpen || isChaptersOpen) {
      setIsHudVisible(true);
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
        hudTimerRef.current = null;
      }
      return;
    }
    revealHud();
    return () => {
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
        hudTimerRef.current = null;
      }
    };
  }, [phase, isPaused, isAudioPanelOpen, isChaptersOpen, revealHud]);

  const startFilm = useCallback(() => {
    audioEngine.unlockAudioContext();
    setIsSoundOn(true);
    void audioEngine.setEnabled(true, scenes[0].mood);

    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      void document.documentElement
        .requestFullscreen()
        .then(() => setIsProjectorMode(true))
        .catch(() => setIsProjectorMode(true));
    } else {
      setIsProjectorMode(true);
    }

    pendingSeekRatioRef.current = 0;
    prevSceneIdRef.current = null;
    setFilmTimeSec(0);
    setIsPaused(false);
    setPhase('playing');
  }, [scenes]);

  const retryAudio = useCallback(() => {
    audioEngine.unlockAudioContext();
    setIsSoundOn(true);
    const ratio =
      phase === 'playing' && currentScene.durationSec > 0
        ? Math.max(0, Math.min(0.95, sceneElapsedSec / currentScene.durationSec))
        : 0;
    void audioEngine.retryAudioPlayback(
      phase === 'premiere' ? 'opening' : currentScene.mood,
      phase === 'premiere' ? undefined : currentScene.id,
      phase === 'premiere' ? undefined : currentScene.scriptLines,
      phase === 'premiere' ? undefined : currentScene.voiceClipId,
      ratio
    );
  }, [phase, currentScene, sceneElapsedSec]);

  const previewOpeningAudio = useCallback(async () => {
    audioEngine.unlockAudioContext();
    const next = !isSoundOn;
    setIsSoundOn(next);
    await audioEngine.setEnabled(next, 'opening');
  }, [isSoundOn]);

  const toggleSound = useCallback(async () => {
    audioEngine.unlockAudioContext();
    const next = !isSoundOn;
    setIsSoundOn(next);
    if (phase === 'playing') {
      const ratio =
        currentScene.durationSec > 0
          ? Math.max(0, Math.min(0.95, sceneElapsedSec / currentScene.durationSec))
          : 0;
      const active = await audioEngine.setEnabled(
        next,
        currentScene.mood,
        currentScene.id,
        currentScene.scriptLines,
        currentScene.voiceClipId
      );
      if (active && ratio > 0.05) {
        void audioEngine.playSceneAudio(
          currentScene.mood,
          currentScene.id,
          currentScene.scriptLines,
          currentScene.voiceClipId,
          'none',
          ratio
        );
      }
    } else {
      await audioEngine.setEnabled(next, currentScene.mood);
    }
  }, [
    isSoundOn,
    phase,
    currentScene.mood,
    currentScene.id,
    currentScene.scriptLines,
    currentScene.voiceClipId,
    currentScene.durationSec,
    sceneElapsedSec,
  ]);

  const togglePause = useCallback(() => {
    if (phase === 'premiere') {
      startFilm();
      return;
    }
    if (phase === 'ended') {
      pendingSeekRatioRef.current = 0;
      prevSceneIdRef.current = scenes[0].id;
      setFilmTimeSec(0);
      setIsPaused(false);
      setPhase('playing');
      audioEngine.restartFilmAudio(scenes[0].mood, scenes[0].id, scenes[0].scriptLines);
      return;
    }
    setIsPaused((p) => !p);
  }, [phase, startFilm, scenes]);

  const restartFilm = useCallback(() => {
    audioEngine.unlockAudioContext();
    pendingSeekRatioRef.current = 0;
    prevSceneIdRef.current = scenes[0].id;
    setFilmTimeSec(0);
    setIsPaused(false);
    setPhase('playing');
    if (!isSoundOn) {
      setIsSoundOn(true);
      void audioEngine.setEnabled(
        true,
        scenes[0].mood,
        scenes[0].id,
        scenes[0].scriptLines,
        scenes[0].voiceClipId
      );
    } else {
      audioEngine.restartFilmAudio(scenes[0].mood, scenes[0].id, scenes[0].scriptLines);
    }
  }, [isSoundOn, scenes]);

  const returnToPremiere = useCallback(() => {
    setIsPaused(false);
    setFilmTimeSec(0);
    setPhase('premiere');
    setIsChaptersOpen(false);
    setIsAudioPanelOpen(false);
    if (isSoundOn) {
      void audioEngine.playSceneAudio('opening', undefined, undefined, undefined, 'none');
    }
  }, [isSoundOn]);

  const seekToSec = useCallback(
    (targetSec: number) => {
      audioEngine.unlockAudioContext();
      const clamped = Math.max(0, Math.min(totalDurationSec - 0.05, targetSec));
      const matched =
        scenes.find((s) => clamped >= s.startSec && clamped < s.endSec) ?? scenes[0];
      const ratio =
        matched.durationSec > 0 ? (clamped - matched.startSec) / matched.durationSec : 0;
      pendingSeekRatioRef.current = ratio > 0.04 ? ratio : 0;
      prevSceneIdRef.current = null;
      setFilmTimeSec(clamped);
      setIsPaused(false);
      setPhase('playing');
      if (!isSoundOn) {
        setIsSoundOn(true);
        void audioEngine.setEnabled(true, matched.mood);
      }
    },
    [totalDurationSec, isSoundOn, scenes]
  );

  const jumpToChapter = useCallback(
    (chapterIndex: number) => {
      const target = chapters[chapterIndex];
      if (!target) return;
      setIsChaptersOpen(false);
      seekToSec(target.startSec);
    },
    [chapters, seekToSec]
  );

  const prevScene = useCallback(() => {
    if (phase === 'premiere') return;
    if (sceneElapsedSec > 2.2 && currentSceneIndex >= 0) {
      seekToSec(currentScene.startSec);
      return;
    }
    const prevIdx = Math.max(0, currentSceneIndex - 1);
    seekToSec(scenes[prevIdx].startSec);
  }, [phase, sceneElapsedSec, currentSceneIndex, currentScene.startSec, scenes, seekToSec]);

  const nextScene = useCallback(() => {
    if (phase === 'premiere') {
      startFilm();
      return;
    }
    const nextIdx = currentSceneIndex + 1;
    if (nextIdx >= scenes.length) {
      setFilmTimeSec(totalDurationSec);
      setPhase('ended');
      return;
    }
    seekToSec(scenes[nextIdx].startSec);
  }, [phase, startFilm, currentSceneIndex, scenes, totalDurationSec, seekToSec]);

  const toggleProjectorMode = useCallback(async () => {
    const next = !isProjectorMode;
    setIsProjectorMode(next);
    if (typeof document === 'undefined') return;
    try {
      if (next && !document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // CSS fullscreen fallback active
    }
  }, [isProjectorMode]);

  // Global keyboard & presenter controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (inspectedMedia) {
          setInspectedMedia(null);
          return;
        }
        if (isAudioPanelOpen) {
          setIsAudioPanelOpen(false);
          return;
        }
        if (isChaptersOpen) {
          setIsChaptersOpen(false);
          return;
        }
        if (isProjectorMode) {
          setIsProjectorMode(false);
          if (document.fullscreenElement) {
            void document.exitFullscreen().catch(() => {});
          }
        }
        return;
      }

      if (inspectedMedia) return;

      revealHud();

      if (e.key === ' ' || e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        togglePause();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextScene();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevScene();
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        void toggleSound();
        return;
      }
      if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setShowCaptions((c) => !c);
        return;
      }
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        void toggleProjectorMode();
        return;
      }
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        restartFilm();
        return;
      }
      if (e.key.toLowerCase() === 'i' || e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setIsAudioPanelOpen(false);
        setIsChaptersOpen((o) => !o);
        return;
      }
      if (/^[1-8]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < chapters.length) {
          e.preventDefault();
          jumpToChapter(idx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    inspectedMedia,
    isAudioPanelOpen,
    isChaptersOpen,
    isProjectorMode,
    chapters.length,
    revealHud,
    togglePause,
    nextScene,
    prevScene,
    toggleSound,
    toggleProjectorMode,
    restartFilm,
    jumpToChapter,
  ]);

  return {
    phase,
    filmTimeSec,
    totalDurationSec,
    progressRatio: totalDurationSec > 0 ? Math.min(1, filmTimeSec / totalDurationSec) : 0,
    currentScene,
    currentSceneIndex,
    sceneElapsedSec,
    activeChapter,
    activeScriptLine,
    isPaused,
    isSoundOn,
    audioError: speechSnapshot.errorMessage,
    isNarrationLoading: speechSnapshot.isLoading,
    musicVolume,
    setMusicVolume,
    showCaptions,
    toggleCaptions: () => setShowCaptions((c) => !c),
    isProjectorMode,
    toggleProjectorMode,
    isChaptersOpen,
    setIsChaptersOpen,
    isAudioPanelOpen,
    setIsAudioPanelOpen,
    isHudVisible,
    revealHud,
    inspectedMedia,
    setInspectedMedia,
    reducedMotion,
    toggleReducedMotion: () => setReducedMotion((r) => !r),
    startFilm,
    previewOpeningAudio,
    retryAudio,
    toggleSound,
    togglePause,
    restartFilm,
    returnToPremiere,
    seekToSec,
    jumpToChapter,
    prevScene,
    nextScene,
  };
}
