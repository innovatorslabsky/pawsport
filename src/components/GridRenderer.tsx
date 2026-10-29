/**
 * Renders an N×N logic puzzle grid with distinct region colors,
 * bone cells, bold boundaries between regions, and pet solution markers (cat/dog/rabbit).
 */

import React from 'react';
import { getRegionColor } from '../utils/colors.ts';
import { Species } from '../engine/types.ts';

interface GridRendererProps {
  size: number;
  regions: number[][];
  species?: Species[];
  bones?: [number, number][];
  solution?: [number, number][];
  showSolution?: boolean;
  highlightCells?: [number, number][];
  cellSizePx?: number;
  className?: string;
}

export const GridRenderer: React.FC<GridRendererProps> = ({
  size,
  regions,
  species = [],
  bones = [],
  solution = [],
  showSolution = true,
  highlightCells = [],
  cellSizePx = 36,
  className = '',
}) => {
  const boneSet = new Set(bones.map(([br, bc]) => `${br},${bc}`));

  const isPetAt = (r: number, c: number): boolean => {
    if (!showSolution) return false;
    return solution.some(([sr, sc]) => sr === r && sc === c);
  };

  const isHighlighted = (r: number, c: number): boolean => {
    return highlightCells.some(([hr, hc]) => hr === r && hc === c);
  };

  const getPetEmoji = (spec?: Species): string => {
    if (spec === 'dog') return '🐶';
    if (spec === 'rabbit') return '🐰';
    return '🐱';
  };

  return (
    <div
      className={`inline-block select-none overflow-hidden rounded-xl border-2 border-slate-700 bg-slate-900 shadow-sm ${className}`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${size}, ${cellSizePx}px)`,
        gridTemplateRows: `repeat(${size}, ${cellSizePx}px)`,
      }}
    >
      {Array.from({ length: size }).map((_, r) =>
        Array.from({ length: size }).map((_, c) => {
          const isBone = boneSet.has(`${r},${c}`);
          const regionId = regions[r]?.[c] ?? -1;
          const regSpecies = regionId >= 0 && species[regionId] ? species[regionId] : 'cat';
          const palette = isBone
            ? { bg: '#e2e8f0', text: '#64748b' }
            : getRegionColor(regionId >= 0 ? regionId : 0);

          const hasPet = isPetAt(r, c);
          const highlighted = isHighlighted(r, c);

          // Determine boundary borders (thicker when adjacent cell is different region)
          const isTopBorder = r > 0 && regions[r - 1]?.[c] !== regionId;
          const isBottomBorder = r < size - 1 && regions[r + 1]?.[c] !== regionId;
          const isLeftBorder = c > 0 && regions[r]?.[c - 1] !== regionId;
          const isRightBorder = c < size - 1 && regions[r]?.[c + 1] !== regionId;

          return (
            <div
              key={`${r}-${c}`}
              className="relative flex items-center justify-center transition-colors duration-150"
              style={{
                backgroundColor: palette.bg,
                borderTop: isTopBorder ? '2.5px solid #1e293b' : '0.5px solid rgba(100, 116, 139, 0.25)',
                borderBottom: isBottomBorder ? '2.5px solid #1e293b' : '0.5px solid rgba(100, 116, 139, 0.25)',
                borderLeft: isLeftBorder ? '2.5px solid #1e293b' : '0.5px solid rgba(100, 116, 139, 0.25)',
                borderRight: isRightBorder ? '2.5px solid #1e293b' : '0.5px solid rgba(100, 116, 139, 0.25)',
              }}
              title={
                isBone
                  ? `Bone cell at (${r + 1}, ${c + 1})`
                  : `Row ${r + 1}, Col ${c + 1} | Region ${regionId + 1} (${regSpecies})${hasPet ? ` | ${regSpecies} here` : ''}`
              }
            >
              {/* Bone Icon */}
              {isBone && (
                <span
                  style={{ fontSize: cellSizePx * 0.44 }}
                  role="img"
                  aria-label="Bone"
                  className="select-none opacity-85"
                >
                  🦴
                </span>
              )}

              {/* Region indicator */}
              {!isBone && regionId >= 0 && (
                <span
                  className="absolute left-1 top-0.5 text-[9px] font-bold opacity-35 select-none"
                  style={{ color: palette.text }}
                >
                  {regionId + 1}
                </span>
              )}

              {/* Highlight halo */}
              {highlighted && (
                <div className="absolute inset-0.5 rounded-sm bg-amber-400/40 ring-2 ring-amber-500 animate-pulse" />
              )}

              {/* Pet marker */}
              {hasPet && !isBone && (
                <div
                  className="z-10 flex items-center justify-center rounded-full bg-slate-900/90 text-amber-300 shadow-md ring-1 ring-slate-800"
                  style={{
                    width: cellSizePx * 0.72,
                    height: cellSizePx * 0.72,
                  }}
                >
                  <span
                    style={{ fontSize: cellSizePx * 0.44 }}
                    role="img"
                    aria-label={regSpecies}
                  >
                    {getPetEmoji(regSpecies)}
                  </span>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};
