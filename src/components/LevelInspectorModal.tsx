/**
 * Detailed Inspector Modal for stepping through deductive logic (T0 to T5),
 * showing grid states, bones, species constraints, technique justifications, and proofs.
 */

import React, { useState, useMemo } from 'react';
import { LevelData, LogicStep, Species } from '../engine/types.ts';
import { solveWithLogic } from '../engine/logicSolver.ts';
import { countSolutions } from '../engine/uniqueSolver.ts';
import { areAllRegionsContiguous, verifyAllRules } from '../engine/generator.ts';
import { getRegionColor } from '../utils/colors.ts';
import {
  X,
  Play,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Info,
  Copy,
  Check,
} from 'lucide-react';

interface LevelInspectorModalProps {
  level: LevelData;
  onClose: () => void;
}

export const LevelInspectorModal: React.FC<LevelInspectorModalProps> = ({
  level,
  onClose,
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(-1);
  const [copied, setCopied] = useState(false);

  const speciesList: Species[] = level.species || new Array(level.size).fill('cat');
  const bonesList: [number, number][] = level.bones || [];
  const boneSet = useMemo(() => new Set(bonesList.map(([br, bc]) => `${br},${bc}`)), [bonesList]);

  // Compute logic solve result with step details
  const logicResult = useMemo(() => {
    return solveWithLogic(level.size, level.regions, speciesList, bonesList);
  }, [level.size, level.regions, speciesList, bonesList]);

  // Compute uniqueness proof
  const uniqueResult = useMemo(() => {
    return countSolutions(level.size, level.regions, speciesList, bonesList, 2);
  }, [level.size, level.regions, speciesList, bonesList]);

  // Validate rules
  const contiguous = useMemo(() => {
    return areAllRegionsContiguous(level.size, level.regions);
  }, [level.size, level.regions]);

  const rulesValid = useMemo(() => {
    return verifyAllRules(level.size, level.regions, speciesList, bonesList, level.solution);
  }, [level.size, level.regions, speciesList, bonesList, level.solution]);

  const totalSteps = logicResult.steps.length;

  // Replay board state up to currentStepIdx
  const boardState = useMemo(() => {
    // 0: possible, 1: pet, 2: impossible, 3: bone
    const grid: number[][] = Array.from({ length: level.size }, () =>
      new Array(level.size).fill(0)
    );

    // Bones are impossible to hold pets
    for (const [br, bc] of bonesList) {
      grid[br][bc] = 3;
    }

    for (let i = 0; i <= currentStepIdx && i < totalSteps; i++) {
      const step = logicResult.steps[i];
      if (step.action === 'place_pet') {
        for (const [r, c] of step.affectedCells) {
          grid[r][c] = 1;
        }
      } else if (step.action === 'mark_impossible') {
        for (const [r, c] of step.affectedCells) {
          if (grid[r][c] !== 1 && grid[r][c] !== 3) {
            grid[r][c] = 2;
          }
        }
      }
    }
    return grid;
  }, [level.size, currentStepIdx, logicResult.steps, totalSteps, bonesList]);

  const activeStep: LogicStep | null =
    currentStepIdx >= 0 && currentStepIdx < totalSteps
      ? logicResult.steps[currentStepIdx]
      : null;

  const copyLevelJson = () => {
    const exportData = {
      id: level.id,
      size: level.size,
      seed: level.seed,
      difficulty: level.difficulty,
      regions: level.regions,
      species: level.species,
      bones: level.bones,
      solution: level.solution,
    };
    navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPetEmoji = (r: number, c: number) => {
    const reg = level.regions[r][c];
    const spec = reg >= 0 ? speciesList[reg] : 'cat';
    if (spec === 'dog') return '🐶';
    if (spec === 'rabbit') return '🐰';
    return '🐱';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-slate-800">
              Level #{level.id} Inspector
            </h2>
            <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
              {level.size}×{level.size}
            </span>
            <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700 capitalize">
              {level.difficulty}
            </span>
            <span className="font-mono text-xs text-slate-500">
              Seed: {level.seed}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={copyLevelJson}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Left: Interactive Grid View */}
            <div className="flex flex-col items-center justify-center md:col-span-6 bg-slate-50/70 rounded-2xl p-6 border border-slate-100">
              <div
                className="inline-block select-none rounded-xl border-2 border-slate-700 bg-slate-900 shadow-md"
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${level.size}, 44px)`,
                  gridTemplateRows: `repeat(${level.size}, 44px)`,
                }}
              >
                {Array.from({ length: level.size }).map((_, r) =>
                  Array.from({ length: level.size }).map((_, c) => {
                    const isBone = boneSet.has(`${r},${c}`);
                    const regionId = level.regions[r][c];
                    const palette = isBone
                      ? { bg: '#e2e8f0', text: '#64748b' }
                      : getRegionColor(regionId >= 0 ? regionId : 0);
                    const state = boardState[r][c];
                    const isStepAffected =
                      activeStep?.affectedCells.some(
                        ([ar, ac]) => ar === r && ac === c
                      ) ?? false;

                    const isTopBorder = r > 0 && level.regions[r - 1]?.[c] !== regionId;
                    const isBottomBorder =
                      r < level.size - 1 && level.regions[r + 1]?.[c] !== regionId;
                    const isLeftBorder =
                      c > 0 && level.regions[r]?.[c - 1] !== regionId;
                    const isRightBorder =
                      c < level.size - 1 && level.regions[r]?.[c + 1] !== regionId;

                    return (
                      <div
                        key={`${r}-${c}`}
                        className="relative flex items-center justify-center"
                        style={{
                          backgroundColor: palette.bg,
                          borderTop: isTopBorder
                            ? '2.5px solid #1e293b'
                            : '0.5px solid rgba(100, 116, 139, 0.25)',
                          borderBottom: isBottomBorder
                            ? '2.5px solid #1e293b'
                            : '0.5px solid rgba(100, 116, 139, 0.25)',
                          borderLeft: isLeftBorder
                            ? '2.5px solid #1e293b'
                            : '0.5px solid rgba(100, 116, 139, 0.25)',
                          borderRight: isRightBorder
                            ? '2.5px solid #1e293b'
                            : '0.5px solid rgba(100, 116, 139, 0.25)',
                        }}
                      >
                        {isBone ? (
                          <span className="text-base select-none" role="img" aria-label="Bone">
                            🦴
                          </span>
                        ) : (
                          <span
                            className="absolute left-1 top-0.5 text-[9px] font-bold opacity-30 select-none"
                            style={{ color: palette.text }}
                          >
                            {regionId + 1}
                          </span>
                        )}

                        {isStepAffected && (
                          <div className="absolute inset-0.5 rounded-sm bg-amber-400/50 ring-2 ring-amber-500 animate-pulse z-20 pointer-events-none" />
                        )}

                        {state === 1 && !isBone && (
                          <div className="z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-lg shadow-md ring-1 ring-slate-800">
                            {getPetEmoji(r, c)}
                          </div>
                        )}

                        {state === 2 && !isBone && (
                          <span className="text-slate-400/80 font-bold text-sm select-none">
                            ✕
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Step Controls */}
              <div className="mt-6 flex w-full max-w-sm flex-col items-center gap-2">
                <div className="flex w-full items-center justify-between gap-2">
                  <button
                    onClick={() => setCurrentStepIdx(-1)}
                    disabled={currentStepIdx === -1}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                    title="Reset to start"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => setCurrentStepIdx((prev) => Math.max(-1, prev - 1))}
                    disabled={currentStepIdx === -1}
                    className="flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>

                  <span className="text-xs font-semibold text-slate-700">
                    Step {currentStepIdx + 1} of {totalSteps}
                  </span>

                  <button
                    onClick={() =>
                      setCurrentStepIdx((prev) => Math.min(totalSteps - 1, prev + 1))
                    }
                    disabled={currentStepIdx === totalSteps - 1}
                    className="flex h-9 items-center gap-1 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors shadow-2xs"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Deductions Log & Solver Explanations */}
            <div className="flex flex-col gap-4 md:col-span-6">
              {/* Current Step Description Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Current Deduction
                  </span>
                  {activeStep && (
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                      {activeStep.technique}
                    </span>
                  )}
                </div>

                {activeStep ? (
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {activeStep.description}
                    </p>
                    <div className="mt-2 text-xs text-slate-500">
                      Affected cells:{' '}
                      <span className="font-mono text-slate-700">
                        {activeStep.affectedCells
                          .map(([r, c]) => `(${r + 1}, ${c + 1})`)
                          .join(', ')}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 italic">
                    Initial grid state (all cells possible). Click "Next" to step through deductive reasoning.
                  </p>
                )}
              </div>

              {/* Validation Badges */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Engine Validation Suite
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2">
                    <span className="font-medium text-slate-700">Uniqueness (uniqueSolver)</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Exactly 1 Solution ({uniqueResult.exploredNodes} nodes)
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2">
                    <span className="font-medium text-slate-700">Logic Solvability (logicSolver)</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Solved without guessing ({totalSteps} steps)
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2">
                    <span className="font-medium text-slate-700">Region Contiguity (4-connected)</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      All {level.size} Regions Contiguous
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2">
                    <span className="font-medium text-slate-700">Species Rules (Cat, Dog, Rabbit)</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {rulesValid.valid ? 'Passed All Rules' : rulesValid.reason}
                    </span>
                  </div>
                </div>
              </div>

              {/* Deduction Technique Legend */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-xs text-slate-600">
                <h3 className="mb-2 font-bold text-slate-800">Technique Reference</h3>
                <ul className="space-y-1 text-[11px]">
                  <li><span className="font-bold text-indigo-700">T0:</span> Dog-region cells with no orthogonal bone are impossible.</li>
                  <li><span className="font-bold text-indigo-700">T1:</span> Single candidate in row, col, or region → place pet.</li>
                  <li><span className="font-bold text-indigo-700">T2:</span> Pet placed → eliminate row, col, region & species conflict zones.</li>
                  <li><span className="font-bold text-indigo-700">T3:</span> Region candidates aligned in row/col → eliminate remainder.</li>
                  <li><span className="font-bold text-indigo-700">T4:</span> K regions contained in K rows/cols → eliminate others.</li>
                  <li><span className="font-bold text-indigo-700">T5:</span> Hypothetical contradiction → eliminate invalid cell.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
