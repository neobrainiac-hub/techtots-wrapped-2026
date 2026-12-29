/**
 * Spoken caption lines for every narration clip.
 * These follow the actual audio that plays for each scene, split into short
 * readable captions. Visual beats in each scene are keyed off these timings.
 */
export interface NarrationLineSource {
  id: string;
  text: string;
  /** Measured position of this phrase in the raw clip (seconds). Estimated from text length when omitted. */
  clipStartSec?: number;
  clipEndSec?: number;
}

export const narrationLinesByScene: Record<string, NarrationLineSource[]> = {
  'scene-1-idea': [
    { id: 's1-1', text: 'Every year starts with a possibility.' },
    { id: 's1-2', text: 'In 2026, ours became curiosity, creativity, and impact.' },
    { id: 's1-3', text: 'This is TechTots Wrapped 2026.' },
  ],
  'scene-1-snapshot': [
    {
      id: 's1-4',
      text: 'Three programmes. Fifteen days. Three core contributors in 2026.',
      clipStartSec: 0,
      clipEndSec: 4.98,
    },
    {
      id: 's1-5',
      text: 'And countless moments of learning and discovery.',
      clipStartSec: 5.44,
      clipEndSec: 7.56,
    },
  ],
  'scene-2-easter': [
    { id: 's2-e1', text: 'April. Easter Takeover. Four days of play, creation, and discovery.' },
    { id: 's2-e2', text: 'Video editing, web development, games built with AI.' },
    { id: 's2-e3', text: 'Because learning is better when it feels like fun.' },
  ],
  'scene-2-darell': [
    {
      id: 's2-d1',
      text: 'And Easter Takeover had more hands behind it.',
      clipStartSec: 0,
      clipEndSec: 2.32,
    },
    { id: 's2-d2', text: 'A special mention to Darell,', clipStartSec: 3.06, clipEndSec: 4.34 },
    {
      id: 's2-d3',
      text: 'who also contributed to making that experience happen.',
      clipStartSec: 4.7,
      clipEndSec: 7.24,
    },
    {
      id: 's2-d4',
      text: 'Every contribution has a place in the story of 2026.',
      clipStartSec: 8.14,
      clipEndSec: 11.3,
    },
  ],
  'scene-2-techverse': [
    { id: 's2-t1', text: 'August. TechVerse 2.0 took us beyond the screens.' },
    { id: 's2-t2', text: 'Volcanoes, balloon-powered cars, hands-on DIY.' },
    { id: 's2-t3', text: 'Curiosity grows when you give it room to experiment.' },
  ],
  'scene-2-frostforge': [
    {
      id: 's2-f1',
      text: 'And as the year drew to a close, Frostforge Holiday Bootcamp 2.0 challenged learners to build with AI',
    },
    { id: 's2-f2', text: 'across December 16 to 19 on Google Meet.' },
    {
      id: 's2-f3',
      text: 'Across four days, participants explored creative tools —',
    },
    {
      id: 's2-f4',
      text: 'from Google Stitch and Google AI Studio to Gemini, ChatGPT, CapCut and Google Flow.',
    },
    { id: 's2-f5', text: "The focus was simple: don't just use technology. Create with it." },
  ],
  'scene-3-programmes': [
    { id: 's3-1', text: 'Three major programmes. April, August, December.' },
  ],
  'scene-3-days': [{ id: 's3-2', text: 'Fifteen programme days. Four, seven, and four.' }],
  'scene-3-split': [
    { id: 's3-3', text: 'Our programme participation figures tell another part of the story:' },
    {
      id: 's3-4',
      text: 'twenty at Easter Takeover, thirty at TechVerse 2.0, and six at Frostforge.',
    },
  ],
  'scene-3-community': [
    {
      id: 's3-5',
      text: 'And a community reach of over sixty-five — young minds discovering what technology could become.',
    },
  ],
  'scene-3-certificates': [
    { id: 's3-6', text: 'Behind every number is a child who discovered something new —' },
    { id: 's3-7', text: 'and certificates awarded across all three programmes.' },
  ],
  'scene-4-opening': [
    { id: 's4-1', text: 'And behind the TechTots experiences of 2026 were three core contributors.' },
  ],
  'scene-4-martha': [
    {
      id: 's4-m1',
      text: 'First, Martha — the creative force behind the stories people saw and the identity people experienced.',
    },
    {
      id: 's4-m2',
      text: 'Through content strategy, creative direction, visual design, communication and storytelling,',
    },
    { id: 's4-m3', text: 'she shaped how TechTots presented its programmes.' },
  ],
  'scene-4-temple': [
    {
      id: 's4-te1',
      text: 'Then, Temple — a contributor to the planning, teaching, organisation and execution behind the programmes.',
    },
    { id: 's4-te2', text: 'From Easter Takeover to TechVerse 2.0 and Frostforge,' },
    { id: 's4-te3', text: 'Temple helped turn plans into experiences and kept things moving.' },
  ],
  'scene-4-trinity': [
    {
      id: 's4-tr1',
      text: 'And Trinity — another essential part of the team that helped bring the programmes to life.',
    },
    { id: 's4-tr2', text: 'Through planning, teaching, organisation and execution across all three programmes,' },
    { id: 's4-tr3', text: 'Trinity helped make every experience happen.' },
  ],
  'scene-4-collective': [
    {
      id: 's4-col1',
      text: 'Three people. Different contributions. One shared vision across a year of learning, creativity and growth.',
    },
    { id: 's4-col2', text: 'The team was small. The commitment was anything but.' },
  ],
  'scene-5-ryan': [
    {
      id: 's5-r1',
      text: 'Some people make a difference through the knowledge they share, the guidance they give and the people they help grow.',
    },
    { id: 's5-r2', text: 'This recognition celebrates Ryan — our Mentor of the Year.' },
  ],
  'scene-5-mel': [
    {
      id: 's5-m1',
      text: 'And some contributions are felt in the care, support and thoughtfulness that help a community feel like a community.',
    },
    {
      id: 's5-m2',
      text: 'This recognition goes to Mel — the Heart of TechTots, for Welfare and Support.',
    },
  ],
  'scene-6-behind': [
    { id: 's6-1', text: 'What the audience experienced was only part of the story.' },
    {
      id: 's6-2',
      text: 'Behind every programme were plans, preparation, coordination and dedicated teamwork.',
    },
  ],
  'scene-6-techtotsgen': [
    { id: 's6-3', text: 'And beyond the programmes, TechTotsGen took shape —' },
    {
      id: 's6-4',
      text: 'an ongoing digital initiative, already live and continuing to build spaces for connection, learning and collaboration.',
    },
  ],
  'scene-7-achievement': [
    { id: 's7-1', text: 'Of course, no year of growth comes without reflection.' },
    {
      id: 's7-2',
      text: 'One of our biggest achievements was growing our programmes and introducing more practical learning.',
    },
  ],
  'scene-7-challenge': [
    {
      id: 's7-3',
      text: 'But we also encountered a challenge: inconsistent participation and contributions across the team.',
    },
  ],
  'scene-8-expansion': [
    { id: 's8-1', text: 'Expanding physically into more schools, churches and communities' },
    { id: 's8-2', text: 'while expanding digitally through online audiences and accessible courses.' },
  ],
  'scene-8-closing': [
    {
      id: 's8-3',
      text: '2026 gave us experiences to remember, lessons to carry forward and a foundation to build on.',
    },
    {
      id: 's8-4',
      text: 'The next chapter is about reaching further and sparking curiosity wherever we go.',
    },
  ],
};
