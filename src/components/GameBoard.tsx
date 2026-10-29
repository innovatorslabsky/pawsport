/**
 * Interactive Kawaii Game Board for Pawsport.
 * Features:
 * - 9 theme-driven pastel region colors + 9 color-blind accessible patterns
 * - Bone cells show the current theme's treat icon and cannot be tapped
 * - Placing a pet always places that region's species (3D pet figurines)
 * - Long-press empty cell (600ms) triggers the "Why" helper: softly highlights every cell that a pet there would block
 * - Double tap places pet sticker; single tap toggles X; drag marks a stroke of Xs
 */

import React, { useRef, useState, useEffect, useMemo } from 'react';
import { CellState, computeCompletedUnits } from '../engine/hintEngine.ts';
import { PatternDefs } from './PatternDefs.tsx';
import { Pet } from './Pet.tsx';
import { PetSpecies, useTheme, ALL_BREEDS } from '../themes/index.ts';
import { feedback } from '../utils/haptics.ts';

export interface UndoFadingCell {
  r: number;
  c: number;
  state: 'pet' | 'x';
  id: number;
}

interface GameBoardProps {
  size: number;
  regions: number[][];
  species?: PetSpecies[];
  breeds?: string[];
  bones?: [number, number][];
  board: CellState[][];
  highlightCell?: [number, number] | null;
  hintPulseKey?: number;
  shakingCell?: [number, number] | null;
  shakeKey?: number;
  justPlacedCell?: [number, number] | null;
  undoFadingCells?: UndoFadingCell[];
  winStarsPreview?: { earned: number; lit: number } | null;
  isWon?: boolean;
  onToggleX: (r: number, c: number) => void;
  onPlacePet: (r: number, c: number) => void;
  onDragMarkX: (cells: [number, number][]) => void;
  onLongPressBlockedCells?: (blockedCount: number) => void;
}

const PATTERN_IDS = [
  'pattern-dots',
  'pattern-diag-stripes',
  'pattern-waves',
  'pattern-tiles',
  'pattern-stars',
  'pattern-horiz-stripes',
  'pattern-sprinkles',
  'pattern-scales',
  'pattern-hearts',
];

const SPECIES_CYCLE: PetSpecies[] = ['cat', 'dog', 'rabbit'];

// Hand-drawn crisp X marker for Liquid Glass tiles (crisp white with shadow)
const HandDrawnX: React.FC = () => (
  <svg
    viewBox="0 0 32 32"
    className="w-[62%] h-[62%] select-none pointer-events-none filter drop-shadow-[0_2px_3px_rgba(0,0,0,0.7)] transition-transform duration-100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M 8 8 C 13.5 13.5 18.5 18.5 24 24"
      stroke="#FFFFFF"
      strokeWidth="3.4"
      strokeLinecap="round"
    />
    <path
      d="M 24 8 C 18.5 13.5 13.5 18.5 8 24"
      stroke="#FFFFFF"
      strokeWidth="3.4"
      strokeLinecap="round"
    />
  </svg>
);

export const GameBoard: React.FC<GameBoardProps> = ({
  size,
  regions,
  species = [],
  breeds,
  bones = [],
  board,
  highlightCell,
  hintPulseKey = 0,
  shakingCell,
  shakeKey = 0,
  justPlacedCell,
  undoFadingCells = [],
  winStarsPreview = null,
  isWon = false,
  onToggleX,
  onPlacePet,
  onDragMarkX,
  onLongPressBlockedCells,
}) => {
  const { theme } = useTheme();
  const boneSet = new Set(bones.map(([br, bc]) => `${br},${bc}`));

  const completedUnits = useMemo(
    () => computeCompletedUnits(size, regions, species, bones, board),
    [size, regions, species, bones, board]
  );

  // "Why" Helper state: cells blocked when long-pressing an empty cell for 600ms
  const [blockedCells, setBlockedCells] = useState<Set<string>>(new Set());
  const [longPressActiveCell, setLongPressActiveCell] = useState<[number, number] | null>(null);

  // Quick 120ms cell tap feedback state
  const [tappedCell, setTappedCell] = useState<{ key: string; id: number } | null>(null);
  const tapTimerRef = useRef<NodeJS.Timeout | null>(null);

  const isDraggingRef = useRef(false);
  const startCellRef = useRef<[number, number] | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressTriggeredRef = useRef(false);
  const lastTapTimeRef = useRef<number>(0);
  const lastTapCellRef = useRef<[number, number] | null>(null);
  const strokeCellsRef = useRef<[number, number][]>([]);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [boardSidePx, setBoardSidePx] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextSide = Math.max(160, Math.floor(Math.min(rect.width, rect.height, 428)));
        setBoardSidePx(nextSide);
      }
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => updateSize());
      observer.observe(el);
      return () => observer.disconnect();
    } else {
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }
  }, []);

  // Compute cells that a pet placed at (r, c) would block according to species rules
  const computeBlockedCells = (r: number, c: number): Set<string> => {
    const blocked = new Set<string>();
    const reg = regions[r]?.[c] ?? -1;
    const petSpecies: PetSpecies =
      reg >= 0 && species[reg] ? species[reg] : 'cat';

    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (row === r && col === c) continue;
        if (boneSet.has(`${row},${col}`)) continue;

        const otherReg = regions[row]?.[col] ?? -1;
        const otherSpec = otherReg >= 0 && species[otherReg] ? species[otherReg] : 'cat';

        let isBlocked = false;

        // 1. Same row, column, or region
        if (row === r || col === c || otherReg === reg) {
          isBlocked = true;
        }

        // 2. Cat rule: cat cannot touch any pet (8 neighbors)
        const dr = Math.abs(row - r);
        const dc = Math.abs(col - c);
        if (petSpecies === 'cat' && dr <= 1 && dc <= 1) {
          isBlocked = true;
        }

        // Cross-species: if neighbor belongs to a CAT region
        if (dr <= 1 && dc <= 1 && otherSpec === 'cat') {
          isBlocked = true;
        }

        // 3. Rabbit rule: rabbit cannot have any pet at knight's move
        const isKnight = (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
        if (petSpecies === 'rabbit' && isKnight) {
          isBlocked = true;
        }

        // Cross-species: if knight cell belongs to a RABBIT region
        if (isKnight && otherSpec === 'rabbit') {
          isBlocked = true;
        }

        if (isBlocked) {
          blocked.add(`${row},${col}`);
        }
      }
    }

    return blocked;
  };

  // Helper to parse cell coordinate from element
  const getCellFromElement = (element: Element | null): [number, number] | null => {
    const cellEl = element?.closest('[data-cell]');
    if (!cellEl) return null;
    const attr = cellEl.getAttribute('data-cell');
    if (!attr) return null;
    const [r, c] = attr.split(',').map(Number);
    if (isNaN(r) || isNaN(c)) return null;
    return [r, c];
  };

  const triggerCellTap = (r: number, c: number) => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    setTappedCell({ key: `${r},${c}`, id: Date.now() });
    tapTimerRef.current = setTimeout(() => {
      setTappedCell(null);
    }, 120);
  };

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    const target = e.target as Element;
    const cell = getCellFromElement(target);
    if (!cell) return;

    const [r, c] = cell;
    if (boneSet.has(`${r},${c}`)) return; // Bone cells cannot be tapped

    triggerCellTap(r, c);
    startCellRef.current = [r, c];
    isDraggingRef.current = false;
    isLongPressTriggeredRef.current = false;
    strokeCellsRef.current = [[r, c]];

    // 600ms long-press timer for the "Why" helper on empty cells
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);

    longPressTimerRef.current = setTimeout(() => {
      if (!isDraggingRef.current && startCellRef.current) {
        isLongPressTriggeredRef.current = true;
        const [lr, lc] = startCellRef.current;
        const blocked = computeBlockedCells(lr, lc);
        setBlockedCells(blocked);
        setLongPressActiveCell([lr, lc]);
        feedback.playTap();
        onLongPressBlockedCells?.(blocked.size);
      }
    }, 600);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!startCellRef.current) return;

    const target = document.elementFromPoint(e.clientX, e.clientY);
    const cell = getCellFromElement(target);
    if (!cell) return;

    const [r, c] = cell;
    if (boneSet.has(`${r},${c}`)) return;

    const [sr, sc] = startCellRef.current;
    if (r !== sr || c !== sc) {
      isDraggingRef.current = true;
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      // If long press was active, clear it
      if (isLongPressTriggeredRef.current) {
        setBlockedCells(new Set());
        setLongPressActiveCell(null);
      }

      const alreadyInStroke = strokeCellsRef.current.some(
        ([cr, cc]) => cr === r && cc === c
      );
      if (!alreadyInStroke) {
        strokeCellsRef.current.push([r, c]);
        triggerCellTap(r, c);
        onDragMarkX([[r, c]]);
      }
    }
  };

  const handlePointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    // Always clear the "Why" helper highlight upon pointer release
    if (isLongPressTriggeredRef.current || blockedCells.size > 0) {
      setBlockedCells(new Set());
      setLongPressActiveCell(null);
      isLongPressTriggeredRef.current = false;
      startCellRef.current = null;
      return;
    }

    if (!startCellRef.current) return;
    const [r, c] = startCellRef.current;
    startCellRef.current = null;

    if (boneSet.has(`${r},${c}`)) return;

    // Drag-sweep was handled during pointerMove
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      return;
    }

    // If cell already has a pet, tap clears it
    if (board[r]?.[c] === 'pet') {
      onPlacePet(r, c); // toggles back to empty
      return;
    }

    const now = Date.now();
    const lastTap = lastTapTimeRef.current;
    const lastCell = lastTapCellRef.current;

    const isDoubleTap =
      lastCell &&
      lastCell[0] === r &&
      lastCell[1] === c &&
      now - lastTap < 320;

    if (isDoubleTap) {
      onPlacePet(r, c);
      lastTapTimeRef.current = 0;
      lastTapCellRef.current = null;
    } else {
      lastTapTimeRef.current = now;
      lastTapCellRef.current = [r, c];
      onToggleX(r, c);
    }
  };

  const handlePointerCancel = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    setBlockedCells(new Set());
    setLongPressActiveCell(null);
    isLongPressTriggeredRef.current = false;
    startCellRef.current = null;
    isDraggingRef.current = false;
  };

  return (
    <div
      ref={wrapperRef}
      className="relative w-full h-full min-h-0 min-w-0 flex items-center justify-center mx-auto select-none touch-none"
    >
      <PatternDefs />

      {/* Cozy Textured Board Container with Ambient Shadow — fits strictly within min(width, height) */}
      <div
        className="relative p-1.5 sm:p-2.5 rounded-3xl shadow-2xl border-2 transition-colors duration-300 flex flex-col aspect-square max-w-full max-h-full"
        style={{
          width: boardSidePx ? `${boardSidePx}px` : 'min(100%, 420px)',
          height: boardSidePx ? `${boardSidePx}px` : 'min(100%, 420px)',
          backgroundColor: theme.palette.card,
          borderColor: 'rgba(74, 46, 24, 0.16)',
        }}
      >
        {/* Progressive Win Stars Strip (brightens one by one ~200ms each before win modal, non-blocking) */}
        {winStarsPreview && (
          <div
            data-win-stars-preview="true"
            className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 rounded-full border-2 border-[#FFE082] bg-[#FFF8E1]/95 px-3 py-0.5 shadow-md pointer-events-none"
          >
            {[1, 2, 3].map((idx) => {
              const isEarned = idx <= winStarsPreview.earned;
              const isLit = isEarned && idx <= winStarsPreview.lit;
              return (
                <span
                  key={idx}
                  data-win-star-index={idx}
                  data-win-star-lit={isLit ? 'true' : 'false'}
                  className={`text-sm leading-none select-none ${
                    isLit
                      ? 'text-[#FFB300] drop-shadow-[0_0_6px_rgba(255,179,0,0.85)] animate-win-star-pop'
                      : 'text-[#D7CCC8] opacity-45'
                  }`}
                >
                  ★
                </span>
              );
            })}
          </div>
        )}

        {/* N×N Interactive Tile Grid */}
        <div
          className="relative flex-1 w-full h-full min-h-0 min-w-0 rounded-2xl p-1.5 sm:p-2 border border-black/20 shadow-inner bg-[#1A120B]/18 dark:bg-black/45"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
            gap: size <= 6 ? '4.5px' : '3px',
          }}
        >
          {Array.from({ length: size }).map((_, r) =>
            Array.from({ length: size }).map((_, c) => {
              const cellKey = `${r},${c}`;
              const isBone = boneSet.has(cellKey);
              const regionId = regions[r]?.[c] ?? -1;
              const regionBg = isBone
                ? '#334155'
                : regionId >= 0
                ? theme.palette.regions[regionId % theme.palette.regions.length]
                : '#1E293B';
              const patternId = isBone ? '' : PATTERN_IDS[Math.max(0, regionId) % PATTERN_IDS.length];
              const state = board[r]?.[c] ?? 'empty';

              // Species determined by region's assigned species
              const petSpecies: PetSpecies =
                regionId >= 0 && species[regionId]
                  ? species[regionId]
                  : SPECIES_CYCLE[Math.max(0, regionId) % 3];
              const breedId = regionId >= 0 && breeds?.[regionId] ? breeds[regionId] : undefined;
              const petBreedConfig = (breedId && ALL_BREEDS[breedId]) || theme.breeds[petSpecies];
              const breed = petBreedConfig?.name?.en || theme.breeds[petSpecies].name.en;

              const isHighlighted =
                highlightCell && highlightCell[0] === r && highlightCell[1] === c;
              const isShaking =
                shakingCell && shakingCell[0] === r && shakingCell[1] === c;

              const isConflicting = completedUnits.conflictingCells.has(cellKey);
              const isCellShaking = Boolean(shakingCell) && (isConflicting || isShaking);
              const isCellTapped = tappedCell?.key === cellKey;
              const undoFadeEntry = undoFadingCells.find(
                (u) => u.r === r && u.c === c
              );

              const isRowDone = completedUnits.completedRows.has(r);
              const isColDone = completedUnits.completedCols.has(c);
              const isRegionDone =
                regionId >= 0 && completedUnits.completedRegions.has(regionId);
              const isUnitDone = isRowDone || isColDone || isRegionDone;

              // Why Helper: cell blocked by long-pressed cell
              const isSoftBlocked = blockedCells.has(cellKey);
              const isLongPressSource =
                longPressActiveCell &&
                longPressActiveCell[0] === r &&
                longPressActiveCell[1] === c;

              // Region boundaries: distinct dark seams between different regions
              const isTopBorder = r > 0 && regions[r - 1]?.[c] !== regionId;
              const isBottomBorder =
                r < size - 1 && regions[r + 1]?.[c] !== regionId;
              const isLeftBorder = c > 0 && regions[r]?.[c - 1] !== regionId;
              const isRightBorder =
                c < size - 1 && regions[r]?.[c + 1] !== regionId;

              // Hop delay for winning sequence (row by row ripple)
              const hopDelayMs = (r * size + c) * 75;

              return (
                <div
                  key={`${r}-${c}`}
                  data-cell={cellKey}
                  data-tap-feedback={isCellTapped ? 'true' : undefined}
                  data-conflict={isConflicting ? 'true' : undefined}
                  data-conflict-shake={isCellShaking ? 'true' : undefined}
                  data-unit-done={isUnitDone ? 'true' : undefined}
                  data-row-done={isRowDone ? 'true' : undefined}
                  data-col-done={isColDone ? 'true' : undefined}
                  data-region-done={isRegionDone ? 'true' : undefined}
                  className={`relative flex items-center justify-center w-full h-full min-h-0 min-w-0 select-none overflow-hidden transition-colors duration-150 ${
                    size <= 6 ? 'rounded-xl sm:rounded-2xl' : 'rounded-lg sm:rounded-xl'
                  } ${isCellShaking ? 'animate-conflict-shake' : isCellTapped ? 'animate-cell-tap-feedback' : ''}`}
                  style={{
                    backgroundColor: regionBg,
                    boxShadow: isBone
                      ? 'inset 0 1.5px 0.5px rgba(255, 255, 255, 0.75), inset 0 3px 5px rgba(255, 255, 255, 0.35), inset 0 -3px 5px rgba(0, 0, 0, 0.4), 0 3.5px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 3px rgba(0, 0, 0, 0.2)'
                      : 'inset 0 1.5px 0.5px rgba(255, 255, 255, 0.8), inset 0 3px 6px rgba(255, 255, 255, 0.3), inset 0 -3px 6px rgba(0, 0, 0, 0.45), inset 1.5px 0 2px rgba(255, 255, 255, 0.15), inset -1.5px 0 2px rgba(0, 0, 0, 0.2), 0 4px 8px -1px rgba(0, 0, 0, 0.38), 0 2px 4px rgba(0, 0, 0, 0.25)',
                    border: '1px solid rgba(255, 255, 255, 0.24)',
                    borderTop: isTopBorder
                      ? '2.5px solid rgba(15, 23, 42, 0.82)'
                      : '1px solid rgba(255, 255, 255, 0.35)',
                    borderBottom: isBottomBorder
                      ? '2.5px solid rgba(15, 23, 42, 0.82)'
                      : '1px solid rgba(255, 255, 255, 0.18)',
                    borderLeft: isLeftBorder
                      ? '2.5px solid rgba(15, 23, 42, 0.82)'
                      : '1px solid rgba(255, 255, 255, 0.25)',
                    borderRight: isRightBorder
                      ? '2.5px solid rgba(15, 23, 42, 0.82)'
                      : '1px solid rgba(255, 255, 255, 0.18)',
                  }}
                >
                  {/* Distinct Region Boundary Inner Accent Rim (Enhances boundary clarity at a glance) */}
                  {(isTopBorder || isBottomBorder || isLeftBorder || isRightBorder) && (
                    <div
                      className="absolute inset-0 pointer-events-none z-7 rounded-[inherit]"
                      style={{
                        borderTop: isTopBorder ? '1.5px solid rgba(15, 23, 42, 0.45)' : 'none',
                        borderBottom: isBottomBorder ? '1.5px solid rgba(15, 23, 42, 0.45)' : 'none',
                        borderLeft: isLeftBorder ? '1.5px solid rgba(15, 23, 42, 0.45)' : 'none',
                        borderRight: isRightBorder ? '1.5px solid rgba(15, 23, 42, 0.45)' : 'none',
                      }}
                      aria-hidden="true"
                    />
                  )}

                  {/* 1. Soft 120ms Cell Tap Ripple */}
                  {isCellTapped && !isBone && (
                    <div
                      key={tappedCell?.id}
                      data-tap-ripple="true"
                      className="absolute inset-1 rounded-full bg-white/45 pointer-events-none z-15 animate-cell-tap-ripple"
                      aria-hidden="true"
                    />
                  )}

                  {/* Liquid Glass Translucent Surface & Depth Gradient Layer */}
                  <div
                    className="absolute inset-0 rounded-[inherit] pointer-events-none z-2"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.06) 40%, rgba(0, 0, 0, 0.05) 65%, rgba(0, 0, 0, 0.25) 100%)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Bright Specular Highlight Streak Across the Top (iOS Liquid Glass Arc) */}
                  <div
                    className="absolute top-0.5 inset-x-1 h-[44%] rounded-t-[inherit] pointer-events-none z-5 overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className="w-full h-full"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0.35) 45%, rgba(255, 255, 255, 0.0) 90%)',
                        clipPath: 'ellipse(72% 85% at 50% 0%)',
                      }}
                    />
                  </div>

                  {/* Top Edge Specular Rim Glint */}
                  <div
                    className="absolute top-0 inset-x-2 h-[1px] bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none z-6"
                    aria-hidden="true"
                  />

                  {/* Subtle Bottom Caustic Bounce Light */}
                  <div
                    className="absolute bottom-0.5 inset-x-2 h-[22%] rounded-b-[inherit] pointer-events-none z-4 opacity-35"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 100%, rgba(255, 255, 255, 0.5) 0%, transparent 70%)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Bone cell rendering: theme's treat icon on frosted glass tile */}
                  {isBone && (
                    <div className="z-10 flex flex-col items-center justify-center select-none pointer-events-none p-1">
                      {theme.treatSvg ? (
                        <div className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                          {theme.treatSvg({ className: 'w-full h-full' })}
                        </div>
                      ) : (
                        <span
                          className="text-xl sm:text-2xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] select-none"
                          role="img"
                          aria-label="Treat"
                        >
                          {theme.treatIcon || '🦴'}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Subtle Color-Blind Accessibility Pattern Overlay (Etched Frosted Glass) */}
                  {!isBone && patternId && (
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none opacity-90 select-none z-3"
                      aria-hidden="true"
                    >
                      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
                    </svg>
                  )}

                  {/* Completed Unit ("Done") Subtle Tint & Check Indicator */}
                  {isUnitDone && state !== 'pet' && !isBone && !isConflicting && (
                    <div
                      className="absolute inset-0 rounded-[inherit] bg-emerald-950/24 ring-1 ring-inset ring-emerald-200/35 z-10 pointer-events-none transition-opacity duration-200"
                      aria-hidden="true"
                    >
                      <span className="absolute top-1 left-1.5 text-[9px] leading-none font-black text-emerald-100/85 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]">
                        ✓
                      </span>
                    </div>
                  )}

                  {/* Instant Rule-Conflict Warning Highlight */}
                  {isConflicting && !isBone && (
                    <div
                      className="absolute inset-0.5 rounded-[inherit] bg-rose-600/42 ring-3 ring-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.9)] z-25 pointer-events-none"
                      aria-hidden="true"
                    >
                      <span
                        data-conflict-badge="true"
                        className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-rose-600 border border-white text-white text-[10px] font-black flex items-center justify-center shadow-md"
                      >
                        !
                      </span>
                    </div>
                  )}

                  {/* 5. Hint Highlight Halo (Gentle 2-cycle soft glow pulse instead of static/infinite pulse) */}
                  {isHighlighted && !isBone && (
                    <div
                      key={hintPulseKey}
                      data-hint-cell-pulse="true"
                      className="absolute inset-0.5 rounded-[inherit] bg-amber-400/40 ring-4 ring-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.75)] animate-hint-pulse z-20 pointer-events-none"
                    />
                  )}

                  {/* Long-Press Source Cell Highlight */}
                  {isLongPressSource && !isBone && (
                    <div className="absolute inset-0.5 rounded-[inherit] bg-sky-400/35 ring-4 ring-sky-300 z-20 pointer-events-none flex items-center justify-center">
                      <span className="text-xs font-bold text-white drop-shadow-md">★</span>
                    </div>
                  )}

                  {/* "Why" Helper: Softly highlight blocked cells */}
                  {isSoftBlocked && !isBone && (
                    <div className="absolute inset-0 rounded-[inherit] bg-rose-600/35 z-15 pointer-events-none flex items-center justify-center transition-all duration-200">
                      <span className="text-[11px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] opacity-90">
                        ✕
                      </span>
                    </div>
                  )}

                  {/* Pet Placed (3D Figurine with Drop Shadow) */}
                  {state === 'pet' && !isBone && (
                    <div className="z-20 w-[86%] h-[86%] flex items-center justify-center filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)] pointer-events-none">
                      <Pet
                        species={petSpecies}
                        breed={breed}
                        breedConfig={petBreedConfig}
                        state={
                          isWon
                            ? 'win'
                            : isCellShaking
                            ? 'wrong'
                            : justPlacedCell &&
                                justPlacedCell[0] === r &&
                                justPlacedCell[1] === c
                              ? 'placed'
                              : 'idle'
                        }
                        hopDelayMs={hopDelayMs}
                        className="w-full h-full"
                      />
                      {!isConflicting && isRegionDone && (
                        <span
                          data-completed-badge="true"
                          className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white/90 text-white text-[8px] font-black flex items-center justify-center shadow-sm pointer-events-none"
                        >
                          ✓
                        </span>
                      )}
                    </div>
                  )}

                  {/* Hand-drawn Crisp White X Marker with Shadow */}
                  {state === 'x' && !isBone && (
                    <div className="z-20 flex items-center justify-center w-full h-full pointer-events-none">
                      <HandDrawnX />
                    </div>
                  )}

                  {/* 6. Undo Fade-Out (~150ms) for removed mark/pet */}
                  {state === 'empty' && undoFadeEntry && !isBone && (
                    <div
                      key={undoFadeEntry.id}
                      data-undo-fade="true"
                      className="absolute inset-0 z-20 flex items-center justify-center w-full h-full pointer-events-none animate-undo-fade-out"
                    >
                      {undoFadeEntry.state === 'pet' ? (
                        <div className="w-[86%] h-[86%] flex items-center justify-center filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]">
                          <Pet
                            species={petSpecies}
                            breed={breed}
                            breedConfig={petBreedConfig}
                            state="idle"
                            className="w-full h-full"
                          />
                        </div>
                      ) : (
                        <HandDrawnX />
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
