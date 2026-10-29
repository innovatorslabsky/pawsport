/**
 * LevelCard: renders an individual level tile with its colored grid,
 * solution, seed, size, difficulty, generation time, and a prominent
 * red warning if uniqueness or logic checks fail.
 */

import React, { useState } from 'react';
import { LevelData } from '../engine/types.ts';
import { GridRenderer } from './GridRenderer.tsx';
import { AlertTriangle, Clock, Eye, EyeOff, CheckCircle2, Sparkles } from 'lucide-react';

interface LevelCardProps {
  level: LevelData;
  onInspect?: (level: LevelData) => void;
}

export const LevelCard: React.FC<LevelCardProps> = ({ level, onInspect }) => {
  const [showSolution, setShowSolution] = useState(true);

  // Difficulty colors
  const difficultyBadges: Record<string, { bg: string; text: string; border: string }> = {
    easy: { bg: 'bg-emerald-50 text-emerald-700', text: 'text-emerald-700', border: 'border-emerald-200' },
    medium: { bg: 'bg-amber-50 text-amber-700', text: 'text-amber-700', border: 'border-amber-200' },
    hard: { bg: 'bg-purple-50 text-purple-700', text: 'text-purple-700', border: 'border-purple-200' },
    unsolvable: { bg: 'bg-rose-50 text-rose-700', text: 'text-rose-700', border: 'border-rose-200' },
  };

  const badgeStyle = difficultyBadges[level.difficulty] || difficultyBadges.easy;
  const hasWarning = !!level.warning;

  // Responsive cell size based on board size
  const cellSize = level.size <= 6 ? 34 : level.size <= 8 ? 28 : 24;

  return (
    <div
      className={`group relative flex flex-col rounded-2xl border bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md ${
        hasWarning
          ? 'border-red-400 bg-red-50/40 ring-2 ring-red-400'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Top Header */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
            #{level.id}
          </span>
          <span className="text-sm font-semibold text-slate-800">
            {level.size}×{level.size} Grid
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize border ${badgeStyle.bg} ${badgeStyle.border}`}
          >
            {level.difficulty}
          </span>
        </div>
      </div>

      {/* Red Warning Alert if uniqueness or logic fails */}
      {hasWarning && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-red-300 bg-red-100/90 p-2.5 text-xs font-semibold text-red-800 shadow-sm animate-pulse">
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1">
            <span className="block font-bold">WARNING: Validation Failed!</span>
            <span className="font-normal opacity-90">{level.warning}</span>
          </div>
        </div>
      )}

      {/* Grid Canvas */}
      <div className="my-auto flex items-center justify-center py-2">
        <GridRenderer
          size={level.size}
          regions={level.regions}
          species={level.species}
          bones={level.bones}
          solution={level.solution}
          showSolution={showSolution}
          cellSizePx={cellSize}
        />
      </div>

      {/* Footer Info */}
      <div className="mt-3 border-t border-slate-100 pt-3">
        <div className="mb-2 grid grid-cols-2 gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-1 font-mono">
            <span className="text-slate-400">Seed:</span>
            <span className="font-semibold text-slate-700">{level.seed}</span>
          </div>
          <div className="flex items-center justify-end gap-1">
            <Clock className="h-3 w-3 text-slate-400" />
            <span className="font-semibold text-slate-700">{level.generationTimeMs}ms</span>
          </div>
        </div>

        {/* Techniques used badges */}
        {level.techniquesUsed && level.techniquesUsed.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-1 text-[10px]">
            <span className="text-slate-400">Techniques:</span>
            {level.techniquesUsed.map((tech) => (
              <span
                key={tech}
                className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-medium text-slate-600"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowSolution(!showSolution)}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            title={showSolution ? 'Hide cat markers' : 'Show cat solution'}
          >
            {showSolution ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Hide Cats</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Show Cats</span>
              </>
            )}
          </button>

          {onInspect && (
            <button
              type="button"
              onClick={() => onInspect(level)}
              className="flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Inspect Logic</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
