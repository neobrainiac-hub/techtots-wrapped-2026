import { useMemo, useState } from 'react';
import { getYearTiles, TOTAL_COLS, TOTAL_ROWS, type YearTile } from '../data/tileGlyphs';
import type { TileHighlightRegion, TilePalette } from '../types/wrapped';

interface YearTileMatrixProps {
  tileState: TileHighlightRegion;
  isAssembled: boolean;
  variant?: 'hero' | 'compact' | 'finale';
  palette?: TilePalette;
  reducedMotion?: boolean;
  className?: string;
}

const DEFAULT_PALETTE: TilePalette = {
  accent: '#2F6BFF',
  mid: '#A9C4FF',
  light: '#F8FAFF',
  dim: '#0C1F5C',
  ambient: '#0C1F5C',
  bg: '#050B1F',
  halo: '#2F6BFF',
};

const CELL_SIZE = 16;
const TILE_SIZE = 12.6;
const TILE_OFFSET = (CELL_SIZE - TILE_SIZE) / 2;
const VIEWBOX_W = TOTAL_COLS * CELL_SIZE;
const VIEWBOX_H = TOTAL_ROWS * CELL_SIZE;

function computeTileTone(
  tile: YearTile,
  state: TileHighlightRegion,
  isMorphingTo2027: boolean,
  p: TilePalette
) {
  const isPartOfActiveYear = isMorphingTo2027 ? tile.in2027 : tile.in2026;

  if (!isPartOfActiveYear) {
    if (tile.morphDelta === 'exit-2026' && isMorphingTo2027) {
      return { isPartOfActiveYear: false, isEmphasized: false, fill: p.dim, opacity: 0.22 };
    }
    if (tile.morphDelta === 'enter-2027' && !isMorphingTo2027) {
      return { isPartOfActiveYear: false, isEmphasized: false, fill: p.dim, opacity: 0.16 };
    }
    return {
      isPartOfActiveYear: false,
      isEmphasized: false,
      fill: tile.seed > 0.88 ? p.accent : p.ambient,
      opacity: tile.seed > 0.9 ? 0.22 : 0.11,
    };
  }

  const inX = tile.nx >= state.xStart && tile.nx <= state.xEnd;
  const inDigit = state.activeDigits.includes(tile.digitIndex);

  let isEmphasized = false;
  switch (state.mode) {
    case 'assemble':
    case 'full':
    case 'morph':
      isEmphasized = true;
      break;
    case 'band':
      isEmphasized = inX || (inDigit && tile.seed < state.density);
      break;
    case 'columns':
      isEmphasized = inDigit && (inX || tile.col % 2 === 0);
      break;
    case 'split':
      isEmphasized = inDigit && (tile.row <= 6 ? tile.col % 2 === 0 : tile.seed < state.density);
      break;
  }

  if (state.mode !== 'assemble' && state.mode !== 'morph' && isEmphasized) {
    if (tile.seed > state.density && state.density < 1) {
      isEmphasized = false;
    }
  }

  if (!isEmphasized) {
    return { isPartOfActiveYear: true, isEmphasized: false, fill: p.dim, opacity: 0.55 };
  }

  if (tile.morphDelta === 'enter-2027' && isMorphingTo2027) {
    return { isPartOfActiveYear: true, isEmphasized: true, fill: p.accent, opacity: 1 };
  }

  if (tile.seed > 0.84) {
    return { isPartOfActiveYear: true, isEmphasized: true, fill: p.accent, opacity: 0.96 };
  }
  if (tile.seed > 0.44) {
    return { isPartOfActiveYear: true, isEmphasized: true, fill: p.mid, opacity: 0.95 };
  }
  return { isPartOfActiveYear: true, isEmphasized: true, fill: p.light, opacity: 0.97 };
}

export function YearTileMatrix({
  tileState,
  isAssembled,
  variant = 'hero',
  palette = DEFAULT_PALETTE,
  reducedMotion = false,
  className = '',
}: YearTileMatrixProps) {
  const tiles = useMemo(() => getYearTiles(), []);
  const [pointerGrid, setPointerGrid] = useState<{ col: number; row: number } | null>(null);
  const isMorphingTo2027 = tileState.year === '2027';

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setPointerGrid({
      col: ((e.clientX - rect.left) / rect.width) * TOTAL_COLS,
      row: ((e.clientY - rect.top) / rect.height) * TOTAL_ROWS,
    });
  };

  const maxWidthClass =
    variant === 'compact'
      ? 'max-w-[460px]'
      : variant === 'finale'
        ? 'max-w-[min(100%,940px,calc(36dvh*2.7))]'
        : 'max-w-[min(100%,1020px,calc(34dvh*2.7))]';

  return (
    <div
      className={`relative mx-auto w-full select-none ${maxWidthClass} ${className}`}
      role="img"
      aria-label={`Signature square-tile composition displaying ${tileState.year}`}
    >
      <svg
        viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
        className="h-auto w-full overflow-visible"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setPointerGrid(null)}
        shapeRendering="geometricPrecision"
      >
        <defs>
          <radialGradient id={`tt-halo-${variant}-${palette.halo.replace('#', '')}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.halo} stopOpacity="0.18" />
            <stop offset="55%" stopColor={palette.dim} stopOpacity="0.06" />
            <stop offset="100%" stopColor={palette.bg} stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse
          cx={VIEWBOX_W / 2}
          cy={VIEWBOX_H / 2}
          rx={VIEWBOX_W * 0.48}
          ry={VIEWBOX_H * 0.62}
          fill={`url(#tt-halo-${variant}-${palette.halo.replace('#', '')})`}
          style={{
            opacity: isAssembled ? 1 : 0.3,
            transition: reducedMotion ? 'none' : 'opacity 1000ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        <g>
          {tiles.map((tile) => {
            const tone = computeTileTone(tile, tileState, isMorphingTo2027, palette);
            const x = tile.col * CELL_SIZE + TILE_OFFSET;
            const y = tile.row * CELL_SIZE + TILE_OFFSET;

            let pointerBoost = 0;
            if (pointerGrid && isAssembled) {
              const dist = Math.hypot(tile.col + 0.5 - pointerGrid.col, tile.row + 0.5 - pointerGrid.row);
              if (dist < 4.5) pointerBoost = Math.max(0, 1 - dist / 4.5);
            }

            let tx = 0;
            let ty = 0;
            let scale = 1;
            let rotate = 0;
            let targetOpacity = tone.opacity;
            let targetFill = tone.fill;

            if (!isAssembled && !reducedMotion) {
              tx = tile.scatterX;
              ty = tile.scatterY;
              scale = tile.scatterScale;
              rotate = tile.scatterRotate;
              targetOpacity = tile.in2026 ? 0.14 + tile.seed * 0.24 : 0.05;
              targetFill = tile.in2026 ? palette.accent : palette.ambient;
            } else if (isMorphingTo2027 && tile.morphDelta === 'exit-2026') {
              tx = -14 * tile.seed;
              ty = 18 * (tile.seed - 0.3);
              scale = 0.5;
              targetOpacity = 0.15;
            } else if (isMorphingTo2027 && tile.morphDelta === 'enter-2027') {
              scale = 1 + pointerBoost * 0.14;
              targetOpacity = 1;
            } else if (pointerBoost > 0) {
              scale = 1 + pointerBoost * 0.14;
              targetOpacity = Math.min(1, tone.opacity + pointerBoost * 0.45);
              if (!tone.isEmphasized && pointerBoost > 0.35) targetFill = palette.accent;
              else if (tone.isPartOfActiveYear && pointerBoost > 0.45) targetFill = palette.light;
            }

            let delayMs = 0;
            let durationMs = 520;
            if (!reducedMotion) {
              if (!isAssembled) {
                delayMs = 0;
                durationMs = 360;
              } else if (tileState.mode === 'assemble') {
                delayMs = tile.assemblyDelayMs;
                durationMs = 1000;
              } else if (tileState.mode === 'morph') {
                delayMs =
                  tile.digitIndex === 3
                    ? Math.round(tile.ny * 260 + tile.seed * 170)
                    : Math.round(tile.seed * 90);
                durationMs = 740;
              } else {
                delayMs = pointerBoost > 0 ? 0 : Math.round(tile.nx * 160 + tile.seed * 80);
                durationMs = pointerBoost > 0 ? 140 : 520;
              }
            } else {
              durationMs = 0;
            }

            return (
              <rect
                key={tile.id}
                x={x}
                y={y}
                width={TILE_SIZE}
                height={TILE_SIZE}
                rx={1.5}
                className="year-tile"
                fill={targetFill}
                style={{
                  opacity: targetOpacity,
                  transformOrigin: `${x + TILE_SIZE / 2}px ${y + TILE_SIZE / 2}px`,
                  transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${rotate}deg)`,
                  transition: reducedMotion
                    ? 'none'
                    : `transform ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, opacity ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, fill ${pointerBoost > 0 ? 140 : 420}ms ease`,
                }}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}
