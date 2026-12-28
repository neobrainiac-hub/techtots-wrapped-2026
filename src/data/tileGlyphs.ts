/**
 * Architectural square-tile geometry for the 2026 → 2027 composition.
 * Each digit is hand-crafted on a 9×13 grid for balanced, editorial proportions
 * rather than generic pixelated fonts.
 */

export const DIGIT_COLS = 9;
export const DIGIT_ROWS = 13;
export const DIGIT_GAP = 2;

export const GRID_COLS = DIGIT_COLS * 4 + DIGIT_GAP * 3; // 42 columns
export const GRID_ROWS = DIGIT_ROWS; // 13 rows

// Subtle framing rows above/below for ambient architectural scaffold tiles
export const PAD_X = 2;
export const PAD_Y = 2;
export const TOTAL_COLS = GRID_COLS + PAD_X * 2; // 46 columns
export const TOTAL_ROWS = GRID_ROWS + PAD_Y * 2; // 17 rows

const GLYPHS: Record<string, string[]> = {
  '2': [
    '..#####..',
    '.#######.',
    '###...###',
    '##.....##',
    '.......##',
    '......###',
    '....####.',
    '..#####..',
    '.####....',
    '###......',
    '##.......',
    '#########',
    '#########',
  ],
  '0': [
    '..#####..',
    '.#######.',
    '###...###',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '###...###',
    '.#######.',
    '..#####..',
  ],
  '6': [
    '...#####.',
    '.#######.',
    '###...###',
    '##.......',
    '##.####..',
    '########.',
    '###...###',
    '##.....##',
    '##.....##',
    '##.....##',
    '###...###',
    '.#######.',
    '..#####..',
  ],
  '7': [
    '#########',
    '#########',
    '......###',
    '......##.',
    '.....###.',
    '.....##..',
    '....###..',
    '....##...',
    '...###...',
    '...##....',
    '..###....',
    '..##.....',
    '..##.....',
  ],
};

export interface YearTile {
  id: string;
  col: number;
  row: number;
  /** Normalized coordinates [0..1] within the full matrix */
  nx: number;
  ny: number;
  /** Digit slot (0..3) if inside a glyph bounding box, else -1 */
  digitIndex: number;
  /** True if part of the 2026 glyph form */
  in2026: boolean;
  /** True if part of the 2027 glyph form */
  in2027: boolean;
  /** True if only in one year (morphs cleanly during the finale) */
  morphDelta: 'stable' | 'exit-2026' | 'enter-2027' | 'ambient';
  /** Deterministic scatter offsets for the opening assembly choreography */
  scatterX: number;
  scatterY: number;
  scatterScale: number;
  scatterRotate: number;
  /** Deterministic timing seed [0..1] */
  seed: number;
  /** Wave delay (ms) computed from diagonal distance for crisp assembly */
  assemblyDelayMs: number;
  /** Subtle distance from center [0..1] */
  centerDist: number;
}

/** Simple deterministic PRNG so layout is identical across renders and SSR */
function hash01(x: number, y: number, salt: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function isGlyphFilled(year: string, gridCol: number, gridRow: number): { filled: boolean; digitIndex: number } {
  if (gridCol < 0 || gridCol >= GRID_COLS || gridRow < 0 || gridRow >= GRID_ROWS) {
    return { filled: false, digitIndex: -1 };
  }

  const stride = DIGIT_COLS + DIGIT_GAP;
  const digitIndex = Math.floor(gridCol / stride);
  const localCol = gridCol - digitIndex * stride;

  if (digitIndex < 0 || digitIndex > 3 || localCol >= DIGIT_COLS) {
    return { filled: false, digitIndex: -1 };
  }

  const char = year[digitIndex];
  const glyph = GLYPHS[char];
  if (!glyph) {
    return { filled: false, digitIndex };
  }

  return {
    filled: glyph[gridRow]?.[localCol] === '#',
    digitIndex,
  };
}

let cachedTiles: YearTile[] | null = null;

export function getYearTiles(): YearTile[] {
  if (cachedTiles) {
    return cachedTiles;
  }

  const tiles: YearTile[] = [];
  const cx = (TOTAL_COLS - 1) / 2;
  const cy = (TOTAL_ROWS - 1) / 2;
  const maxDist = Math.hypot(cx, cy);

  for (let row = 0; row < TOTAL_ROWS; row++) {
    for (let col = 0; col < TOTAL_COLS; col++) {
      const gridCol = col - PAD_X;
      const gridRow = row - PAD_Y;

      const res2026 = isGlyphFilled('2026', gridCol, gridRow);
      const res2027 = isGlyphFilled('2027', gridCol, gridRow);

      const in2026 = res2026.filled;
      const in2027 = res2027.filled;
      const isDigitTile = in2026 || in2027;

      const seed = hash01(col, row, 1);
      // Keep ambient background sparse and architectural so the foreground numerals stay razor-sharp
      const keepAmbient = isDigitTile || seed > 0.72;
      if (!keepAmbient) {
        continue;
      }

      const angle = hash01(col, row, 2) * Math.PI * 2;
      const radialBoost = isDigitTile ? 140 + hash01(col, row, 3) * 260 : 80 + hash01(col, row, 3) * 140;
      const scatterX = Math.cos(angle) * radialBoost;
      const scatterY = Math.sin(angle) * radialBoost * 0.72;

      const dist = Math.hypot(col - cx, row - cy) / maxDist;
      const nx = col / (TOTAL_COLS - 1);
      const ny = row / (TOTAL_ROWS - 1);

      // Left-to-right + subtle center wave so "2026" builds purposefully across the canvas
      const assemblyDelayMs = Math.round(nx * 560 + Math.abs(ny - 0.5) * 220 + hash01(col, row, 4) * 180);

      let morphDelta: YearTile['morphDelta'] = 'ambient';
      if (in2026 && in2027) morphDelta = 'stable';
      else if (in2026 && !in2027) morphDelta = 'exit-2026';
      else if (!in2026 && in2027) morphDelta = 'enter-2027';

      tiles.push({
        id: `t-${col}-${row}`,
        col,
        row,
        nx,
        ny,
        digitIndex: res2026.digitIndex !== -1 ? res2026.digitIndex : res2027.digitIndex,
        in2026,
        in2027,
        morphDelta,
        scatterX,
        scatterY,
        scatterScale: isDigitTile ? 0.35 + hash01(col, row, 5) * 0.55 : 0.45,
        scatterRotate: isDigitTile ? (hash01(col, row, 6) - 0.5) * 32 : 0,
        seed,
        assemblyDelayMs,
        centerDist: dist,
      });
    }
  }

  cachedTiles = tiles;
  return tiles;
}
