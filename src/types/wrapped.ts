export type ChapterId =
  | 'chapter-1-year-we-made'
  | 'chapter-2-programmes'
  | 'chapter-3-numbers'
  | 'chapter-4-core-team'
  | 'chapter-5-recognitions'
  | 'chapter-6-beyond'
  | 'chapter-7-honest-recap'
  | 'chapter-8-expansion';

export type SurfaceTheme = 'dark' | 'light';

export type ProgrammeSlug = 'easter' | 'techverse' | 'frostforge';

export type DocumentaryMood =
  | 'opening'
  | 'easter'
  | 'techverse'
  | 'frostforge'
  | 'numbers'
  | 'team-intro'
  | 'team'
  | 'awards'
  | 'beyond'
  | 'reflection'
  | 'vision'
  | 'finale';

export interface TileHighlightRegion {
  year: '2026' | '2027';
  xStart: number;
  xEnd: number;
  mode: 'assemble' | 'band' | 'full' | 'columns' | 'split' | 'morph';
  density: number;
  activeDigits: number[];
}

export interface TilePalette {
  accent: string;
  mid: string;
  light: string;
  dim: string;
  ambient: string;
  bg: string;
  halo: string;
}

export interface MediaSlot {
  id: string;
  label: string;
  aspect: '16/9' | '4/3' | '4/5' | '1/1';
  kind: 'image' | 'video';
  src: string | null;
  alt: string;
  caption: string;
  objectPosition?: 'top' | 'center' | 'bottom';
  missingNote?: string;
}

export interface ProgrammeFigure {
  id: string;
  label: string;
  value: string;
  numericValue?: number;
  suffix?: string;
  subtitle: string;
  programmeSlug?: ProgrammeSlug;
}

export interface TimedScriptLine {
  id: string;
  /** Offset in seconds from the start of the scene */
  startOffsetSec: number;
  /** Offset in seconds from the start of the scene */
  endOffsetSec: number;
  /** Optional authentic speaker label when backed by a real recording */
  speaker?: string;
  text: string;
  /** True when the offsets were measured from the narration audio rather than estimated */
  isMeasured?: boolean;
}

export type FilmSceneKind =
  | 'c1-idea'
  | 'c1-snapshot'
  | 'c2-programme'
  | 'c2-contributor'
  | 'c3-stat-single'
  | 'c3-stat-days'
  | 'c3-stat-split'
  | 'c3-stat-community'
  | 'c3-stat-certificates'
  | 'c4-opening'
  | 'c4-member'
  | 'c4-collective'
  | 'c5-award'
  | 'c6-behind'
  | 'c6-techtotsgen'
  | 'c7-achievement'
  | 'c7-challenge'
  | 'c8-expansion'
  | 'c8-closing';

export interface FilmScene {
  id: string;
  chapterId: ChapterId;
  chapterNumber: string;
  chapterTitle: string;
  sceneLabel: string;
  kind: FilmSceneKind;
  /** Editable scene duration in seconds */
  durationSec: number;
  /** Absolute timeline start time computed automatically */
  startSec: number;
  /** Absolute timeline end time computed automatically */
  endSec: number;
  surfaceTheme: SurfaceTheme;
  canvasColor: string;
  accentColor: string;
  mood: DocumentaryMood;
  /** Optional musical transition accent on scene entry */
  entryAccent?: 'drop' | 'riser' | 'hit' | 'award';
  /** Reference key for scene payload (e.g. programme slug, member id, award id) */
  refId?: string;
  /** Extra visual time after the narration ends (seconds) */
  outroSec?: number;
  /** Synchronized narrator script lines for this scene */
  scriptLines: TimedScriptLine[];
  /** Optional authentic interview / genuine event clip key in mediaManifest.ts */
  voiceClipId?: string;
}

export interface FilmChapterSummary {
  id: ChapterId;
  index: number;
  code: string;
  title: string;
  subtitle: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  canvasColor: string;
  accentColor: string;
  surfaceTheme: SurfaceTheme;
}

export interface ProgrammeStory {
  slug: ProgrammeSlug;
  index: string;
  name: string;
  shortName: string;
  monthLabel: string;
  dates: string;
  durationDays: number;
  durationLabel: string;
  format: string;
  statements: string[];
  summary: string;
  highlights: string[];
  tools?: string[];
  certificateNote: string;
  participationFigure: ProgrammeFigure;
  surfaceTheme: SurfaceTheme;
  colors: {
    canvas: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    border: string;
  };
  media: MediaSlot[];
  /** Contributor acknowledged for this programme only */
  contributor?: {
    name: string;
    designation: string;
    media: MediaSlot;
  };
}

export interface TeamMemberProfile {
  id: string;
  index: string;
  name: string;
  roleLabel: string;
  identityLine: string;
  narrative: string;
  contributions: string[];
  programmes?: string[];
  accentColor: string;
  canvasColor: string;
  media: MediaSlot;
}

export interface AwardRecognition {
  id: string;
  index: string;
  awardTitle: string;
  recipient: string;
  recognitionNote?: string;
  subtitle: string;
  media: MediaSlot;
}

export interface BrandConfig {
  organisationName: string;
  filmTitle: string;
  filmYear: string;
  nextYear: string;
  openingSupportingLines: string[];
  tagline: string;
  logoSrc: string | null;
}

export interface AudioManifest {
  defaultScoreUrl: string | null;
  actScoreUrls: Partial<Record<DocumentaryMood, string | null>>;
  /** Per-scene studio narrator audio URLs keyed by FilmScene.id */
  sceneNarrationUrls: Record<string, string | null>;
  /** Measured raw duration of each narration MP3 in seconds */
  sceneNarrationDurationsSec?: Record<string, number>;
  /** Playback speed multiplier per narration clip (used to tighten pacing) */
  sceneNarrationSpeeds?: Record<string, number>;
  /** Optional authentic human voice / interview clips keyed by FilmScene.voiceClipId */
  voiceClipUrls: Record<string, string | null>;
  /** Label for the AI narrator shown in the audio panel */
  narratorVoiceName?: string;
  /** Background music gain multiplier while narration or speech plays */
  narrationDuckFactor: number;
  initialVolume: number;
}

export type SfxCueType = 'pop' | 'whoosh' | 'chime' | 'sparkle' | 'tick' | 'impact';

export interface FilmExperienceContent {
  brand: BrandConfig;
  audio: AudioManifest;
  numbersSummary: {
    certificatesNote: string;
    totalProgrammes: number;
    totalDays: number;
    activeCoreTeam: number;
    communityReach: string;
    figures: ProgrammeFigure[];
  };
  programmes: ProgrammeStory[];
  people: {
    openingLineOne: string;
    openingLineTwo: string;
    openingRevealHeadline: string;
    collectiveHeadline: string;
    collectiveBody: string;
    collectiveClosingLine: string;
    members: TeamMemberProfile[];
    awards: AwardRecognition[];
  };
  beyond: {
    statementOne: string;
    statementTwo: string;
    workItems: string[];
    productTitle: string;
    productStatus: string;
    productDescription: string;
    productHighlights: string[];
    productScreenshot: MediaSlot;
    behindScenesMedia: MediaSlot[];
  };
  honestRecap: {
    achievementLabel: string;
    achievementStatement: string;
    challengeLabel: string;
    challengeStatement: string;
    challengeContext: string;
    lessonLabel: string;
    lessonStatement: string;
  };
  expansion: {
    ambitionHeadline: string;
    physical: {
      title: string;
      items: string[];
    };
    digital: {
      title: string;
      items: string[];
    };
    closingOne: string;
    closingTwo: string;
    finaleLineOne: string;
    finaleLineTwo: string;
    thankYouLine: string;
    finaleSignOff: string;
  };
  scenes: FilmScene[];
  chapters: FilmChapterSummary[];
  totalDurationSec: number;
}
