import type {
  ChapterId,
  FilmChapterSummary,
  FilmExperienceContent,
  FilmScene,
} from '../types/wrapped';
import { brandAssets, documentaryAudio, documentaryMedia } from './mediaManifest';
import { narrationLinesByScene } from './narrationScripts';

/**
 * TECHTOTS WRAPPED 2026 — NARRATED CINEMATIC SCREENPLAY & TIMELINE
 * -------------------------------------------------------------------------
 * Combines Spotify Wrapped-inspired visual pacing & electronic soundtrack
 * progression with synchronized documentary voice-over narration.
 *
 * Total film duration and chapter timestamps calculate automatically from
 * each scene's `durationSec`.
 */

type RawFilmScene = Omit<FilmScene, 'startSec' | 'endSec'>;

const RAW_SCENES: RawFilmScene[] = [
  // =========================================================================
  // CHAPTER 01 — THE YEAR WE MADE
  // =========================================================================
  {
    id: 'scene-1-idea',
    chapterId: 'chapter-1-year-we-made',
    chapterNumber: '01',
    chapterTitle: 'The Year We Made',
    sceneLabel: 'This Was Our 2026',
    kind: 'c1-idea',
    durationSec: 24,
    surfaceTheme: 'dark',
    canvasColor: '#050B1F',
    accentColor: '#2F6BFF',
    mood: 'opening',
    entryAccent: 'riser',
    scriptLines: [
      {
        id: 's1-1',
        startOffsetSec: 0.6,
        endOffsetSec: 4.0,
        text: 'Every year begins with possibilities. But some years become something more.',
      },
      {
        id: 's1-2',
        startOffsetSec: 4.4,
        endOffsetSec: 10.6,
        text: 'They become a collection of ideas brought to life, people discovering what they can do, and moments that remind us why we started.',
      },
      {
        id: 's1-3',
        startOffsetSec: 11.0,
        endOffsetSec: 15.2,
        text: 'For TechTots, 2026 was a year of curiosity, creativity and impact.',
      },
      {
        id: 's1-4',
        startOffsetSec: 15.6,
        endOffsetSec: 19.4,
        text: 'This is our year. This is TechTots Wrapped 2026.',
      },
    ],
  },
  {
    id: 'scene-1-snapshot',
    chapterId: 'chapter-1-year-we-made',
    chapterNumber: '01',
    chapterTitle: 'The Year We Made',
    sceneLabel: 'Year in One Frame',
    kind: 'c1-snapshot',
    durationSec: 11,
    surfaceTheme: 'dark',
    canvasColor: '#071232',
    accentColor: '#A9C4FF',
    mood: 'opening',
    entryAccent: 'drop',
    scriptLines: [
      {
        id: 's1-5',
        startOffsetSec: 0.6,
        endOffsetSec: 5.4,
        text: 'Three major programmes. Fifteen programme days. Three core contributors in 2026.',
      },
      {
        id: 's1-6',
        startOffsetSec: 5.8,
        endOffsetSec: 9.4,
        text: 'Countless moments of learning, experimentation and discovery.',
      },
    ],
  },

  // =========================================================================
  // CHAPTER 02 — THREE PROGRAMMES. THREE STORIES.
  // =========================================================================
  {
    id: 'scene-2-easter',
    chapterId: 'chapter-2-programmes',
    chapterNumber: '02',
    chapterTitle: 'Three Programmes. Three Stories.',
    sceneLabel: 'April · Easter Takeover',
    kind: 'c2-programme',
    refId: 'easter',
    voiceClipId: 'clip-easter',
    durationSec: 19,
    surfaceTheme: 'light',
    canvasColor: '#FFF5EA',
    accentColor: '#E0432D',
    mood: 'easter',
    entryAccent: 'drop',
    scriptLines: [
      {
        id: 's2-e1',
        startOffsetSec: 0.6,
        endOffsetSec: 6.0,
        text: 'In April, we kicked things off with Easter Takeover. Four days of fun, exploration and discovering just how exciting technology could be.',
      },
      {
        id: 's2-e2',
        startOffsetSec: 6.4,
        endOffsetSec: 12.2,
        text: 'From video editing and web development to building games with AI, the experience was about giving children room to play, create and explore.',
      },
      {
        id: 's2-e3',
        startOffsetSec: 12.6,
        endOffsetSec: 17.4,
        text: "Because learning doesn't always have to feel like a classroom. Sometimes, the best way to learn is simply to have fun.",
      },
    ],
  },
  {
    id: 'scene-2-darell',
    chapterId: 'chapter-2-programmes',
    chapterNumber: '02',
    chapterTitle: 'Three Programmes. Three Stories.',
    sceneLabel: 'Special Mention · Darell',
    kind: 'c2-contributor',
    refId: 'easter',
    durationSec: 14,
    // Time for the Easter highlights to return once the narrator finishes.
    outroSec: 1.8,
    surfaceTheme: 'light',
    canvasColor: '#FFF5EA',
    accentColor: '#E0432D',
    mood: 'easter',
    // Spoken lines and their measured timings live in narrationScripts.ts.
    scriptLines: [],
  },
  {
    id: 'scene-2-techverse',
    chapterId: 'chapter-2-programmes',
    chapterNumber: '02',
    chapterTitle: 'Three Programmes. Three Stories.',
    sceneLabel: 'August · TechVerse 2.0',
    kind: 'c2-programme',
    refId: 'techverse',
    voiceClipId: 'clip-techverse',
    durationSec: 18,
    surfaceTheme: 'dark',
    canvasColor: '#0D261F',
    accentColor: '#C9F26B',
    mood: 'techverse',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's2-t1',
        startOffsetSec: 0.6,
        endOffsetSec: 5.4,
        text: 'Then came August. And this time, we went beyond the screens.',
      },
      {
        id: 's2-t2',
        startOffsetSec: 5.8,
        endOffsetSec: 11.4,
        text: 'TechVerse 2.0 brought practical STEM learning to life — volcanoes, balloon-powered cars, and hands-on DIY building.',
      },
      {
        id: 's2-t3',
        startOffsetSec: 11.8,
        endOffsetSec: 15.4,
        text: 'Because curiosity grows when you give it room to experiment.',
      },
    ],
  },
  {
    id: 'scene-2-frostforge',
    chapterId: 'chapter-2-programmes',
    chapterNumber: '02',
    chapterTitle: 'Three Programmes. Three Stories.',
    sceneLabel: 'December · Frostforge 2.0',
    kind: 'c2-programme',
    refId: 'frostforge',
    voiceClipId: 'clip-frostforge',
    durationSec: 22,
    surfaceTheme: 'light',
    canvasColor: '#EAF2FF',
    accentColor: '#1D5BFF',
    mood: 'frostforge',
    entryAccent: 'drop',
    scriptLines: [
      {
        id: 's2-f1',
        startOffsetSec: 0.6,
        endOffsetSec: 6.0,
        text: 'And as the year drew to a close, Frostforge Holiday Bootcamp 2.0 challenged learners to build with AI across December 16 to 19 on Google Meet.',
      },
      {
        id: 's2-f2',
        startOffsetSec: 6.4,
        endOffsetSec: 12.6,
        text: 'Across four days, participants explored creative tools — from Google Stitch and Google AI Studio to Gemini, ChatGPT, CapCut and Google Flow.',
      },
      {
        id: 's2-f3',
        startOffsetSec: 13.0,
        endOffsetSec: 17.4,
        text: "The focus was simple: don't just use technology. Create with it.",
      },
    ],
  },

  // =========================================================================
  // CHAPTER 03 — THE YEAR IN NUMBERS
  // =========================================================================
  {
    id: 'scene-3-programmes',
    chapterId: 'chapter-3-numbers',
    chapterNumber: '03',
    chapterTitle: 'The Year in Numbers',
    sceneLabel: '03 Major Programmes',
    kind: 'c3-stat-single',
    durationSec: 8,
    surfaceTheme: 'dark',
    canvasColor: '#1A45C6',
    accentColor: '#FFD166',
    mood: 'numbers',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's3-1',
        startOffsetSec: 0.5,
        endOffsetSec: 6.4,
        text: 'Now, let us put the year into perspective. Three major programmes across April, August, and December.',
      },
    ],
  },
  {
    id: 'scene-3-days',
    chapterId: 'chapter-3-numbers',
    chapterNumber: '03',
    chapterTitle: 'The Year in Numbers',
    sceneLabel: '15 Programme Days',
    kind: 'c3-stat-days',
    durationSec: 9,
    surfaceTheme: 'dark',
    canvasColor: '#111116',
    accentColor: '#FFD166',
    mood: 'numbers',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's3-2',
        startOffsetSec: 0.5,
        endOffsetSec: 7.4,
        text: 'Fifteen programme days in total — four days at Easter Takeover, seven days at TechVerse 2.0, and four days at Frostforge 2.0.',
      },
    ],
  },
  {
    id: 'scene-3-split',
    chapterId: 'chapter-3-numbers',
    chapterNumber: '03',
    chapterTitle: 'The Year in Numbers',
    sceneLabel: 'Programme Participation',
    kind: 'c3-stat-split',
    durationSec: 10,
    surfaceTheme: 'light',
    canvasColor: '#F6F2E9',
    accentColor: '#E0432D',
    mood: 'numbers',
    entryAccent: 'drop',
    scriptLines: [
      {
        id: 's3-3',
        startOffsetSec: 0.5,
        endOffsetSec: 8.8,
        text: 'Our programme participation figures tell another part of the story: twenty at Easter Takeover, thirty at TechVerse 2.0, and six at Frostforge.',
      },
    ],
  },
  {
    id: 'scene-3-community',
    chapterId: 'chapter-3-numbers',
    chapterNumber: '03',
    chapterTitle: 'The Year in Numbers',
    sceneLabel: '65+ Community Reach',
    kind: 'c3-stat-community',
    durationSec: 7,
    surfaceTheme: 'dark',
    canvasColor: '#B92F22',
    accentColor: '#FFD166',
    mood: 'numbers',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's3-4',
        startOffsetSec: 0.5,
        endOffsetSec: 6.9,
        text: 'And a community reach of over sixty-five — young minds discovering what technology could become.',
      },
    ],
  },
  {
    id: 'scene-3-certificates',
    chapterId: 'chapter-3-numbers',
    chapterNumber: '03',
    chapterTitle: 'The Year in Numbers',
    sceneLabel: 'Certificates Awarded',
    kind: 'c3-stat-certificates',
    durationSec: 8,
    surfaceTheme: 'dark',
    canvasColor: '#0C1F5C',
    accentColor: '#A9C4FF',
    mood: 'numbers',
    entryAccent: 'award',
    scriptLines: [
      {
        id: 's3-5',
        startOffsetSec: 0.5,
        endOffsetSec: 7.4,
        text: 'Behind every number is a child who discovered something new — and certificates awarded across all three programmes.',
      },
    ],
  },

  // =========================================================================
  // CHAPTER 04 — THE PEOPLE BEHIND THE PROGRESS
  // =========================================================================
  {
    id: 'scene-4-opening',
    chapterId: 'chapter-4-core-team',
    chapterNumber: '04',
    chapterTitle: 'The People Behind the Progress',
    sceneLabel: 'Three People. One Vision.',
    kind: 'c4-opening',
    durationSec: 7,
    surfaceTheme: 'dark',
    canvasColor: '#090B12',
    accentColor: '#A9C4FF',
    mood: 'team-intro',
    entryAccent: 'riser',
    scriptLines: [
      {
        id: 's4-1',
        startOffsetSec: 0.6,
        endOffsetSec: 5.6,
        text: "But programmes don't happen by themselves. Behind every experience are people who give their time, creativity, energy and commitment.",
      },
      {
        id: 's4-2',
        startOffsetSec: 6.0,
        endOffsetSec: 10.4,
        text: 'And behind the TechTots experiences of 2026 were three core contributors.',
      },
    ],
  },
  {
    id: 'scene-4-martha',
    chapterId: 'chapter-4-core-team',
    chapterNumber: '04',
    chapterTitle: 'The People Behind the Progress',
    sceneLabel: 'Martha',
    kind: 'c4-member',
    refId: 'member-martha',
    durationSec: 17,
    surfaceTheme: 'dark',
    canvasColor: '#151015',
    accentColor: '#E8B89A',
    mood: 'team',
    entryAccent: 'drop',
    scriptLines: [
      {
        id: 's4-m1',
        startOffsetSec: 0.5,
        endOffsetSec: 5.4,
        text: 'First, Martha — the creative force behind the stories people saw and the identity people experienced.',
      },
      {
        id: 's4-m2',
        startOffsetSec: 5.8,
        endOffsetSec: 10.8,
        text: 'Through content strategy, creative direction, visual design, communication and storytelling, she shaped how TechTots presented its programmes.',
      },
      {
        id: 's4-m3',
        startOffsetSec: 11.2,
        endOffsetSec: 14.4,
        text: "She wasn't just documenting the journey. She was helping give it a voice and visual identity.",
      },
    ],
  },
  {
    id: 'scene-4-temple',
    chapterId: 'chapter-4-core-team',
    chapterNumber: '04',
    chapterTitle: 'The People Behind the Progress',
    sceneLabel: 'Temple',
    kind: 'c4-member',
    refId: 'member-temple',
    durationSec: 16,
    surfaceTheme: 'dark',
    canvasColor: '#0A1329',
    accentColor: '#6EA3FF',
    mood: 'team',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's4-te1',
        startOffsetSec: 0.5,
        endOffsetSec: 5.6,
        text: 'Then, Temple — a contributor to the planning, teaching, organisation and execution behind the programmes.',
      },
      {
        id: 's4-te2',
        startOffsetSec: 6.0,
        endOffsetSec: 10.9,
        text: 'From Easter Takeover to TechVerse 2.0 and Frostforge, Temple helped turn plans into experiences and kept things moving.',
      },
    ],
  },
  {
    id: 'scene-4-trinity',
    chapterId: 'chapter-4-core-team',
    chapterNumber: '04',
    chapterTitle: 'The People Behind the Progress',
    sceneLabel: 'Trinity',
    kind: 'c4-member',
    refId: 'member-trinity',
    durationSec: 15,
    surfaceTheme: 'dark',
    canvasColor: '#0A1B1D',
    accentColor: '#8CE2CF',
    mood: 'team',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's4-tr1',
        startOffsetSec: 0.5,
        endOffsetSec: 5.6,
        text: 'And Trinity — another essential part of the team that helped bring the programmes to life.',
      },
      {
        id: 's4-tr2',
        startOffsetSec: 6.0,
        endOffsetSec: 10.9,
        text: 'Through planning, teaching, organisation and execution across all three programmes, Trinity helped make every experience happen.',
      },
    ],
  },
  {
    id: 'scene-4-collective',
    chapterId: 'chapter-4-core-team',
    chapterNumber: '04',
    chapterTitle: 'The People Behind the Progress',
    sceneLabel: 'Three People. One Vision. A Year of Impact.',
    kind: 'c4-collective',
    voiceClipId: 'clip-team',
    durationSec: 13,
    surfaceTheme: 'dark',
    canvasColor: '#090B12',
    accentColor: '#A9C4FF',
    mood: 'team',
    entryAccent: 'award',
    scriptLines: [
      {
        id: 's4-col1',
        startOffsetSec: 0.6,
        endOffsetSec: 6.4,
        text: 'Three people. Different contributions. One shared vision across a year of learning, creativity and growth.',
      },
      {
        id: 's4-col2',
        startOffsetSec: 6.8,
        endOffsetSec: 11.4,
        text: 'The team was small. The commitment was anything but.',
      },
    ],
  },

  // =========================================================================
  // CHAPTER 05 — THE PEOPLE WHO MAKE IT POSSIBLE (SPECIAL RECOGNITION)
  // =========================================================================
  {
    id: 'scene-5-ryan',
    chapterId: 'chapter-5-recognitions',
    chapterNumber: '05',
    chapterTitle: 'The People Who Make It Possible',
    sceneLabel: 'Mentor of the Year',
    kind: 'c5-award',
    refId: 'award-mentor',
    durationSec: 11,
    surfaceTheme: 'dark',
    canvasColor: '#120E0A',
    accentColor: '#E2B96F',
    mood: 'awards',
    entryAccent: 'award',
    scriptLines: [
      {
        id: 's5-r1',
        startOffsetSec: 0.6,
        endOffsetSec: 5.6,
        text: 'Some people make a difference through the knowledge they share, the guidance they give and the people they help grow.',
      },
      {
        id: 's5-r2',
        startOffsetSec: 6.0,
        endOffsetSec: 9.9,
        text: 'This recognition celebrates Ryan — our Mentor of the Year.',
      },
    ],
  },
  {
    id: 'scene-5-mel',
    chapterId: 'chapter-5-recognitions',
    chapterNumber: '05',
    chapterTitle: 'The People Who Make It Possible',
    sceneLabel: 'Heart of TechTots',
    kind: 'c5-award',
    refId: 'award-heart',
    durationSec: 14,
    surfaceTheme: 'dark',
    canvasColor: '#15100B',
    accentColor: '#E2B96F',
    mood: 'awards',
    entryAccent: 'award',
    scriptLines: [
      {
        id: 's5-m1',
        startOffsetSec: 0.6,
        endOffsetSec: 6.0,
        text: 'And some contributions are felt in the care, support and thoughtfulness that help a community feel like a community.',
      },
      {
        id: 's5-m2',
        startOffsetSec: 6.4,
        endOffsetSec: 9.9,
        text: 'This recognition goes to Mel — the Heart of TechTots, for Welfare and Support.',
      },
    ],
  },

  // =========================================================================
  // CHAPTER 06 — BEYOND WHAT PEOPLE SAW
  // =========================================================================
  {
    id: 'scene-6-behind',
    chapterId: 'chapter-6-beyond',
    chapterNumber: '06',
    chapterTitle: 'Beyond What People Saw',
    sceneLabel: 'The Work Behind It',
    kind: 'c6-behind',
    voiceClipId: 'clip-beyond',
    durationSec: 11,
    surfaceTheme: 'dark',
    canvasColor: '#0A0F1E',
    accentColor: '#9BB8FF',
    mood: 'beyond',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's6-1',
        startOffsetSec: 0.6,
        endOffsetSec: 9.2,
        text: 'What the audience experienced was only part of the story. Behind every programme were plans, preparation, coordination and dedicated teamwork.',
      },
    ],
  },
  {
    id: 'scene-6-techtotsgen',
    chapterId: 'chapter-6-beyond',
    chapterNumber: '06',
    chapterTitle: 'Beyond What People Saw',
    sceneLabel: 'TechTotsGen · Live Initiative',
    kind: 'c6-techtotsgen',
    durationSec: 12,
    surfaceTheme: 'dark',
    canvasColor: '#0A0F1E',
    accentColor: '#2F6BFF',
    mood: 'beyond',
    entryAccent: 'drop',
    scriptLines: [
      {
        id: 's6-2',
        startOffsetSec: 0.6,
        endOffsetSec: 10.8,
        text: 'And beyond the programmes, TechTotsGen took shape — an ongoing digital initiative, already live and continuing to build spaces for connection, learning and collaboration.',
      },
    ],
  },

  // =========================================================================
  // CHAPTER 07 — THE HONEST RECAP
  // =========================================================================
  {
    id: 'scene-7-achievement',
    chapterId: 'chapter-7-honest-recap',
    chapterNumber: '07',
    chapterTitle: 'The Honest Recap',
    sceneLabel: 'The Biggest Achievement',
    kind: 'c7-achievement',
    durationSec: 9,
    surfaceTheme: 'light',
    canvasColor: '#F3EFE7',
    accentColor: '#14532D',
    mood: 'reflection',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's7-1',
        startOffsetSec: 0.6,
        endOffsetSec: 7.9,
        text: 'Of course, no year of growth comes without reflection. One of our biggest achievements was growing our programmes and introducing more practical learning.',
      },
    ],
  },
  {
    id: 'scene-7-challenge',
    chapterId: 'chapter-7-honest-recap',
    chapterNumber: '07',
    chapterTitle: 'The Honest Recap',
    sceneLabel: 'The Challenge & The Lesson',
    kind: 'c7-challenge',
    durationSec: 7,
    surfaceTheme: 'light',
    canvasColor: '#F3EFE7',
    accentColor: '#9A3412',
    mood: 'reflection',
    entryAccent: 'hit',
    scriptLines: [
      {
        id: 's7-2',
        startOffsetSec: 0.6,
        endOffsetSec: 5.8,
        text: 'But we also encountered a challenge: inconsistent participation and contributions across the team.',
      },
      {
        id: 's7-3',
        startOffsetSec: 6.2,
        endOffsetSec: 11.9,
        text: "It reminded us that having a vision is only the beginning — progress also requires consistency, commitment and people willing to show up.",
      },
    ],
  },

  // =========================================================================
  // CHAPTER 08 — 2027: THE EXPANSION & FINAL FRAME
  // =========================================================================
  {
    id: 'scene-8-expansion',
    chapterId: 'chapter-8-expansion',
    chapterNumber: '08',
    chapterTitle: '2027: The Expansion',
    sceneLabel: 'Physical & Digital Expansion',
    kind: 'c8-expansion',
    durationSec: 10,
    surfaceTheme: 'dark',
    canvasColor: '#07111C',
    accentColor: '#C9F26B',
    mood: 'vision',
    entryAccent: 'riser',
    scriptLines: [
      {
        id: 's8-1',
        startOffsetSec: 0.6,
        endOffsetSec: 6.2,
        text: "So, what's next? We're looking at 2027 as an opportunity to take the TechTots vision further — more programmes, more reach, more impact.",
      },
      {
        id: 's8-2',
        startOffsetSec: 6.6,
        endOffsetSec: 11.6,
        text: 'Expanding physically into more schools, churches and communities while expanding digitally through online audiences and accessible courses.',
      },
      {
        id: 's8-3',
        startOffsetSec: 12.0,
        endOffsetSec: 15.9,
        text: "2026 was about growing the experience. 2027 is about expanding the impact.",
      },
    ],
  },
  {
    id: 'scene-8-closing',
    chapterId: 'chapter-8-expansion',
    chapterNumber: '08',
    chapterTitle: '2027: The Expansion',
    sceneLabel: 'See You in 2027',
    kind: 'c8-closing',
    durationSec: 13,
    surfaceTheme: 'dark',
    canvasColor: '#050B1F',
    accentColor: '#2F6BFF',
    mood: 'finale',
    entryAccent: 'drop',
    scriptLines: [
      {
        id: 's8-4',
        startOffsetSec: 0.6,
        endOffsetSec: 5.8,
        text: '2026 gave us experiences to remember, lessons to carry forward and a foundation to build on.',
      },
      {
        id: 's8-5',
        startOffsetSec: 6.2,
        endOffsetSec: 10.6,
        text: 'The next chapter is about reaching further and sparking curiosity wherever we go.',
      },
      {
        id: 's8-6',
        startOffsetSec: 11.0,
        endOffsetSec: 14.4,
        text: "This is TechTots. And we're only getting started. See you in 2027.",
      },
    ],
  },
];

/** Hard runtime ceiling for the complete film (4 minutes). */
const TARGET_RUNTIME_SEC = 239.8;
/** Breathing room after each narration clip for visual pay-off and transitions. */
const BASE_TAIL_SEC = 1.3;
const MIN_TAIL_SEC = 0.45;

function distributeLines(
  sceneId: string,
  speechDurationSec: number,
  speed: number
): FilmScene['scriptLines'] {
  const sources = narrationLinesByScene[sceneId] ?? [];
  // Scenes without a narration clip (e.g. a visual-only acknowledgement) have
  // no captions and leave the music unducked.
  if (!sources.length) return [];
  if (sources.every((l) => l.clipStartSec !== undefined && l.clipEndSec !== undefined)) {
    return sources.map((l) => ({
      id: l.id,
      text: l.text,
      startOffsetSec: l.clipStartSec! / speed,
      endOffsetSec: l.clipEndSec! / speed,
      isMeasured: true,
    }));
  }
  const lines = sources;
  const gap = lines.length > 1 ? 0.08 : 0;
  const weights = lines.map((l) => Math.max(12, l.text.length) + 8);
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  const available = Math.max(0.4, speechDurationSec - gap * (lines.length - 1));
  let cursor = 0.02;
  return lines.map((line, index) => {
    const dur = (available * weights[index]) / totalWeight;
    const start = cursor;
    const end = Math.min(speechDurationSec, start + dur);
    cursor = end + gap;
    return {
      id: line.id,
      text: line.text,
      startOffsetSec: start,
      endOffsetSec: end,
    };
  });
}

function compileTimeline(rawScenes: RawFilmScene[]): {
  scenes: FilmScene[];
  chapters: FilmChapterSummary[];
  totalDurationSec: number;
} {
  const durations = documentaryAudio.sceneNarrationDurationsSec ?? {};
  const speeds = documentaryAudio.sceneNarrationSpeeds ?? {};

  const prepared = rawScenes.map((scene) => {
    const fallbackSpeech = Math.max(
      2,
      scene.scriptLines.reduce((max, l) => Math.max(max, l.endOffsetSec), 0)
    );
    const rawDurationSec = durations[scene.id] ?? fallbackSpeech;
    const speed = speeds[scene.id] ?? 1;
    return { scene, speed, speechDurationSec: rawDurationSec / speed, outroSec: scene.outroSec ?? 0 };
  });

  const speechTotal = prepared.reduce((acc, p) => acc + p.speechDurationSec + p.outroSec, 0);
  let tailSec = BASE_TAIL_SEC;
  if (speechTotal + tailSec * prepared.length > TARGET_RUNTIME_SEC) {
    tailSec = Math.max(MIN_TAIL_SEC, (TARGET_RUNTIME_SEC - speechTotal) / prepared.length);
  }

  const durationsSec = prepared.map((p) => p.speechDurationSec + p.outroSec + tailSec);
  const baseTotal = durationsSec.reduce((acc, d) => acc + d, 0);
  // Let the closing frame breathe with music until the exact 4-minute finish.
  durationsSec[durationsSec.length - 1] += Math.max(0, TARGET_RUNTIME_SEC - baseTotal);

  let cursor = 0;
  const scenes: FilmScene[] = prepared.map((p, index) => {
    const durationSec = durationsSec[index];
    const startSec = cursor;
    const endSec = cursor + durationSec;
    cursor = endSec;
    return {
      ...p.scene,
      durationSec,
      startSec,
      endSec,
      scriptLines: distributeLines(p.scene.id, p.speechDurationSec, p.speed),
    };
  });

  const chapterMap = new Map<ChapterId, FilmChapterSummary>();
  scenes.forEach((s) => {
    const existing = chapterMap.get(s.chapterId);
    if (!existing) {
      chapterMap.set(s.chapterId, {
        id: s.chapterId,
        index: chapterMap.size,
        code: s.chapterNumber,
        title: s.chapterTitle,
        subtitle: s.sceneLabel,
        startSec: s.startSec,
        endSec: s.endSec,
        durationSec: s.durationSec,
        canvasColor: s.canvasColor,
        accentColor: s.accentColor,
        surfaceTheme: s.surfaceTheme,
      });
    } else {
      existing.endSec = s.endSec;
      existing.durationSec = existing.endSec - existing.startSec;
    }
  });

  return {
    scenes,
    chapters: Array.from(chapterMap.values()),
    totalDurationSec: cursor,
  };
}

const timeline = compileTimeline(RAW_SCENES);

export const filmContent: FilmExperienceContent = {
  brand: {
    organisationName: 'TechTots',
    filmTitle: 'Wrapped 2026',
    filmYear: '2026',
    nextYear: '2027',
    openingSupportingLines: ['A YEAR OF CURIOSITY.', 'CREATIVITY.', 'IMPACT.'],
    tagline: 'Sparking Curiosity, Building the Future.',
    logoSrc: brandAssets.logoSrc,
  },
  audio: documentaryAudio,
  numbersSummary: {
    certificatesNote: 'Certificates awarded across all three programmes.',
    totalProgrammes: 3,
    totalDays: 15,
    activeCoreTeam: 3,
    communityReach: '65+',
    figures: [
      {
        id: 'fig-easter',
        label: 'Easter Takeover',
        value: '20',
        numericValue: 20,
        subtitle: 'April 2026 · 4 days',
        programmeSlug: 'easter',
      },
      {
        id: 'fig-techverse',
        label: 'TechVerse 2.0',
        value: '30',
        numericValue: 30,
        subtitle: 'August 2026 · 7 days',
        programmeSlug: 'techverse',
      },
      {
        id: 'fig-frostforge',
        label: 'Frostforge Holiday Bootcamp 2.0',
        value: '6',
        numericValue: 6,
        subtitle: 'Dec 16–19, 2026 · 4 days',
        programmeSlug: 'frostforge',
      },
      {
        id: 'fig-community',
        label: 'Community reach',
        value: '65+',
        numericValue: 65,
        suffix: '+',
        subtitle: 'Across TechTots 2026',
      },
    ],
  },
  programmes: [
    {
      slug: 'easter',
      index: '01',
      name: 'Easter Takeover',
      shortName: 'Easter Takeover',
      monthLabel: 'April 2026',
      dates: 'April 2026',
      durationDays: 4,
      durationLabel: '4 days · Onsite',
      format: 'Holiday experience',
      statements: ['PLAY. CREATE. EXPLORE.', 'TECHNOLOGY, BUT MAKE IT FUN.'],
      summary: 'A four-day onsite holiday experience built around fun, relaxation, and playful exploration of technology.',
      highlights: ['Video editing', 'Web development', 'Building games with AI'],
      certificateNote: 'Certificates awarded',
      participationFigure: {
        id: 'fig-easter',
        label: 'Participants',
        value: '20',
        numericValue: 20,
        subtitle: 'Easter Takeover · April',
        programmeSlug: 'easter',
      },
      surfaceTheme: 'light',
      colors: {
        canvas: '#FFF5EA',
        surface: '#FBE8D3',
        ink: '#1A131C',
        muted: '#5D4E55',
        accent: '#E0432D',
        border: 'rgba(26, 19, 28, 0.14)',
      },
      media: [
        {
          id: 'easter-girls-writing',
          label: 'Easter Takeover onsite session',
          aspect: '4/3',
          kind: 'image',
          src: documentaryMedia['easter-girls-writing'],
          alt: 'Young learners seated indoors writing in notebooks during Easter Takeover',
          caption: 'Easter Takeover · Onsite holiday learning',
          objectPosition: 'top',
        },
        {
          id: 'easter-boy-writing',
          label: 'Focused sketching & notes',
          aspect: '4/5',
          kind: 'image',
          src: documentaryMedia['easter-boy-writing'],
          alt: 'Young learner writing intently in a notebook during a TechTots session',
          caption: 'Playful exploration in action',
          objectPosition: 'top',
        },
        {
          id: 'easter-laptop-ai',
          label: 'Exploring AI tools on laptop',
          aspect: '4/5',
          kind: 'image',
          src: documentaryMedia['easter-laptop-ai'],
          alt: 'Hands working on a laptop displaying ChatGPT during a practical session',
          caption: 'Building games and exploring tech',
          objectPosition: 'center',
        },
      ],
      contributor: {
        name: 'Darell',
        designation: 'Easter Takeover Contributor',
        media: {
          id: 'easter-darell',
          label: "Darell's photograph",
          aspect: '4/5',
          kind: 'image',
          src: documentaryMedia['easter-darell'],
          alt: 'Portrait of Darell, Easter Takeover contributor',
          caption: 'Darell · Easter Takeover',
          objectPosition: 'top',
          missingNote: 'Photo to be added',
        },
      },
    },
    {
      slug: 'techverse',
      index: '02',
      name: 'TechVerse 2.0',
      shortName: 'TechVerse 2.0',
      monthLabel: 'August 2026',
      dates: 'August 2026',
      durationDays: 7,
      durationLabel: '7 days · Practical STEM',
      format: 'Hands-on experimentation',
      statements: ['BEYOND THE SCREENS.', 'INTO THE WORLD OF STEM.'],
      summary: 'Seven days of practical STEM learning and hands-on experimentation that extended far beyond screens.',
      highlights: ['Volcano projects', 'Balloon-powered cars', 'DIY activities'],
      certificateNote: 'Certificates awarded',
      participationFigure: {
        id: 'fig-techverse',
        label: 'Participants',
        value: '30',
        numericValue: 30,
        subtitle: 'TechVerse 2.0 · August',
        programmeSlug: 'techverse',
      },
      surfaceTheme: 'dark',
      colors: {
        canvas: '#0D261F',
        surface: '#14382E',
        ink: '#F6F2E9',
        muted: '#B5C6BA',
        accent: '#C9F26B',
        border: 'rgba(246, 242, 233, 0.16)',
      },
      media: [
        {
          id: 'techverse-lead',
          label: 'TechVerse 2.0 participant moment',
          aspect: '4/3',
          kind: 'image',
          src: documentaryMedia['techverse-lead'],
          alt: 'Young learner looking up attentively with an open notebook during a TechTots session',
          caption: 'TechVerse 2.0 · August 2026',
          objectPosition: 'top',
        },
      ],
    },
    {
      slug: 'frostforge',
      index: '03',
      name: 'Frostforge Holiday Bootcamp 2.0',
      shortName: 'Frostforge 2.0',
      monthLabel: 'December 2026',
      dates: 'December 16–19, 2026',
      durationDays: 4,
      durationLabel: '4 days · Online via Google Meet',
      format: 'Free participation · Certificates awarded',
      statements: ['BUILD WITH AI.', 'FROM CURIOSITY TO CREATION.'],
      summary: 'Four focused online days exploring creativity and building directly with modern AI tools.',
      highlights: ['Theme: BUILD WITH AI', 'Free participation', 'Certificates awarded'],
      tools: ['Google Stitch', 'Google AI Studio', 'Gemini', 'ChatGPT', 'CapCut', 'Google Flow'],
      certificateNote: 'Certificates awarded',
      participationFigure: {
        id: 'fig-frostforge',
        label: 'Participants',
        value: '6',
        numericValue: 6,
        subtitle: 'Frostforge 2.0 · Dec 16–19',
        programmeSlug: 'frostforge',
      },
      surfaceTheme: 'light',
      colors: {
        canvas: '#EAF2FF',
        surface: '#DAE7FF',
        ink: '#08132E',
        muted: '#3D5278',
        accent: '#1D5BFF',
        border: 'rgba(8, 19, 46, 0.14)',
      },
      media: [
        {
          id: 'frostforge-meet',
          label: 'Live Dec 17 Google Meet session',
          aspect: '4/3',
          kind: 'image',
          src: documentaryMedia['frostforge-meet'],
          alt: 'Wall-mounted screen displaying the December 17 TechTots Google Meet session',
          caption: 'Live Google Meet · Dec 17, 2026',
          objectPosition: 'center',
        },
        {
          id: 'frostforge-desk',
          label: 'Session recording desk',
          aspect: '4/5',
          kind: 'image',
          src: documentaryMedia['frostforge-desk'],
          alt: 'Backlit laptop keyboard running Google Meet with the recording panel open',
          caption: 'Live host & recording setup',
          objectPosition: 'center',
        },
        {
          id: 'frostforge-notes',
          label: 'Reviewing handwritten notes',
          aspect: '4/5',
          kind: 'image',
          src: documentaryMedia['frostforge-notes'],
          alt: 'Team member reviewing handwritten notes beside live Google Meet session',
          caption: 'Notes behind the call',
          objectPosition: 'top',
        },
      ],
    },
  ],
  people: {
    openingLineOne: 'BEHIND EVERY EXPERIENCE...',
    openingLineTwo: 'THERE ARE PEOPLE.',
    openingRevealHeadline: 'THREE PEOPLE. ONE VISION.',
    collectiveHeadline: 'THREE PEOPLE. ONE VISION. A YEAR OF IMPACT.',
    collectiveBody:
      'Three core contributors helped carry the TechTots vision through a year of learning, experimentation, creativity and growth.',
    collectiveClosingLine: 'The team was small. The commitment was anything but.',
    members: [
      {
        id: 'member-martha',
        index: '01',
        name: 'Martha',
        roleLabel: 'Content Lead · Design · Creative Direction',
        identityLine: 'THE VOICE AND VISUAL STORYTELLER.',
        narrative:
          'Helped shape how TechTots presented itself, communicated its vision, and documented its experiences across 2026.',
        contributions: [
          'Content strategy and planning',
          'Content creation',
          'Visual design',
          'Creative direction',
          'Brand communication',
          'Programme storytelling and presentation',
        ],
        accentColor: '#E8B89A',
        canvasColor: '#151015',
        media: {
          id: 'team-martha',
          label: 'Martha portrait',
          aspect: '1/1',
          kind: 'image',
          src: documentaryMedia['team-martha'],
          alt: 'Portrait of Martha wearing a white collared shirt against a blue background',
          caption: 'Martha',
          objectPosition: 'top',
        },
      },
      {
        id: 'member-temple',
        index: '02',
        name: 'Temple',
        roleLabel: 'Core Contributor · Educator & Programme Contributor',
        identityLine: 'PLANNING. TEACHING. EXECUTION.',
        narrative:
          'Recognised for planning, teaching and facilitation, programme organisation, and supporting successful programme delivery across all three programmes.',
        contributions: [
          'Planning',
          'Teaching and facilitation',
          'Programme organisation',
          'Execution',
          'Supporting successful programme delivery',
        ],
        programmes: ['Easter Takeover', 'TechVerse 2.0', 'Frostforge Holiday Bootcamp 2.0'],
        accentColor: '#6EA3FF',
        canvasColor: '#0A1329',
        media: {
          id: 'team-temple',
          label: 'Temple portrait',
          aspect: '1/1',
          kind: 'image',
          src: documentaryMedia['team-temple'],
          alt: 'Portrait of Temple wearing a white polo shirt against a blue background',
          caption: 'Temple',
          objectPosition: 'top',
        },
      },
      {
        id: 'member-trinity',
        index: '03',
        name: 'Trinity',
        roleLabel: 'Core Contributor · Educator & Programme Contributor',
        identityLine: 'PLANNING. TEACHING. EXECUTION.',
        narrative:
          'Recognised for planning, teaching and facilitation, programme organisation, and supporting successful programme delivery across all three programmes.',
        contributions: [
          'Planning',
          'Teaching and facilitation',
          'Programme organisation',
          'Execution',
          'Supporting successful programme delivery',
        ],
        programmes: ['Easter Takeover', 'TechVerse 2.0', 'Frostforge Holiday Bootcamp 2.0'],
        accentColor: '#8CE2CF',
        canvasColor: '#0A1B1D',
        media: {
          id: 'team-trinity',
          label: 'Trinity portrait',
          aspect: '1/1',
          kind: 'image',
          src: documentaryMedia['team-trinity'],
          alt: 'Portrait of Trinity wearing a white shirt with a dark stripe against a blue background',
          caption: 'Trinity',
          objectPosition: 'top',
        },
      },
    ],
    awards: [
      {
        id: 'award-mentor',
        index: '01',
        awardTitle: 'MENTOR OF THE YEAR',
        recipient: 'Ryan',
        subtitle: 'Special Recognition · 2026',
        media: {
          id: 'award-ryan',
          label: 'Ryan portrait',
          aspect: '1/1',
          kind: 'image',
          src: documentaryMedia['award-ryan'],
          alt: 'Portrait of Ryan, Mentor of the Year',
          caption: 'Ryan — Mentor of the Year',
          objectPosition: 'top',
        },
      },
      {
        id: 'award-heart',
        index: '02',
        awardTitle: 'HEART OF TECHTOTS',
        recipient: 'Mel',
        recognitionNote: 'Recognition for Welfare & Support',
        subtitle: 'Special Recognition · 2026',
        media: {
          id: 'award-mel',
          label: 'Mel toon portrait',
          aspect: '1/1',
          kind: 'image',
          src: documentaryMedia['award-mel'],
          alt: 'Illustrated toon portrait of Mel, Heart of TechTots',
          caption: 'Mel — Heart of TechTots',
          objectPosition: 'top',
        },
      },
    ],
  },
  beyond: {
    statementOne: "WE WEREN'T JUST RUNNING PROGRAMMES.",
    statementTwo: 'WE WERE BUILDING WHAT COMES NEXT.',
    workItems: [
      'Programme preparation',
      'Planning and coordination',
      'Teaching and facilitation',
      'Creative work',
      'Organisation and execution',
    ],
    productTitle: 'TechTotsGen',
    productStatus: 'Ongoing digital initiative · Live and continuing to develop',
    productDescription:
      'An active digital initiative already live and continuing to develop — part of a bigger ambition to create more opportunities for connection, learning and collaboration.',
    productHighlights: [
      'Live and continuing to develop',
      'Connection, learning and collaboration',
      'techtotsgen.vercel.app',
    ],
    productScreenshot: {
      id: 'techtotsgen-home',
      label: 'TechTotsGen live build',
      aspect: '16/9',
      kind: 'image',
      src: documentaryMedia['techtotsgen-home'],
      alt: 'Screenshot of the TechTotsGen web interface',
      caption: 'TechTotsGen — ongoing digital initiative',
      objectPosition: 'top',
    },
    behindScenesMedia: [
      {
        id: 'bts-notes',
        label: 'Planning & preparation',
        aspect: '4/5',
        kind: 'image',
        src: documentaryMedia['frostforge-notes'],
        alt: 'Team member reviewing handwritten notes beside a live Google Meet session',
        caption: 'Planning, notes, and preparation',
        objectPosition: 'top',
      },
      {
        id: 'bts-desk',
        label: 'Coordination & facilitation',
        aspect: '4/5',
        kind: 'image',
        src: documentaryMedia['frostforge-desk'],
        alt: 'Backlit laptop running Google Meet with recording panel open beside phone notes',
        caption: 'Session coordination and delivery',
        objectPosition: 'center',
      },
    ],
  },
  honestRecap: {
    achievementLabel: 'THE BIGGEST ACHIEVEMENT',
    achievementStatement: 'Growing the programmes and introducing more practical learning.',
    challengeLabel: 'THE BIGGEST CHALLENGE',
    challengeStatement: 'Inconsistent participation and contributions across the team.',
    challengeContext:
      'Shared constructively and openly — looking at what sustained growth asks of every contributor.',
    lessonLabel: 'THE LESSON',
    lessonStatement:
      'Progress requires more than a vision. It requires consistency, commitment and people willing to show up.',
  },
  expansion: {
    ambitionHeadline: 'MORE PROGRAMMES. MORE REACH. MORE IMPACT.',
    physical: {
      title: 'PHYSICAL EXPANSION',
      items: [
        'Schools',
        'Churches',
        'Communities',
        'Partnerships',
        'Onsite programmes',
      ],
    },
    digital: {
      title: 'DIGITAL EXPANSION',
      items: [
        'Online audience growth',
        'More courses',
        'Digital learning',
        'Wider access',
        'More learners reached',
      ],
    },
    closingOne: '2026 WAS ABOUT GROWING THE EXPERIENCE.',
    closingTwo: '2027 IS ABOUT EXPANDING THE IMPACT.',
    finaleLineOne: '2026 WAS THE FOUNDATION.',
    finaleLineTwo: '2027 IS THE EXPANSION.',
    thankYouLine: 'THANK YOU FOR BEING PART OF THE STORY.',
    finaleSignOff: 'SEE YOU IN 2027.',
  },
  scenes: timeline.scenes,
  chapters: timeline.chapters,
  totalDurationSec: timeline.totalDurationSec,
};

export function collectPreloadUrls(): string[] {
  return Object.values(documentaryMedia).filter((v): v is string => Boolean(v));
}
