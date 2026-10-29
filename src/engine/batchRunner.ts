/**
 * Async Batch Generator Runner.
 * Generates levels in asynchronous cooperative chunks so the browser UI never freezes,
 * updates progress continuously, respects the timeout per seed,
 * and performs independent verification on each produced level.
 */

import { generateLevel, verifyAllRules } from './generator.ts';
import { countSolutions } from './uniqueSolver.ts';
import { solveWithLogic } from './logicSolver.ts';
import { DifficultyFilter, LevelData, Species } from './types.ts';

export interface BatchProgress {
  completed: number;
  total: number;
  currentSeed: number;
  status: 'generating' | 'verifying' | 'completed' | 'cancelled' | 'error';
  latestLevel?: LevelData;
  elapsedMs: number;
}

export interface BatchOptions {
  size: number;
  difficulty: DifficultyFilter;
  count: number;
  startSeed: number;
  speciesMix?: Species[];
  decoyBones?: number;
  onProgress?: (progress: BatchProgress) => void;
  shouldCancel?: () => boolean;
}

export async function generateLevelBatch(
  options: BatchOptions
): Promise<LevelData[]> {
  const {
    size,
    difficulty,
    count,
    startSeed,
    speciesMix = ['cat', 'dog', 'rabbit'],
    decoyBones = 0,
    onProgress,
    shouldCancel,
  } = options;
  const levels: LevelData[] = [];
  const startTime = performance.now();

  let currentSeed = startSeed;
  let levelId = 1;

  while (levels.length < count) {
    if (shouldCancel && shouldCancel()) {
      onProgress?.({
        completed: levels.length,
        total: count,
        currentSeed,
        status: 'cancelled',
        elapsedMs: Math.round(performance.now() - startTime),
      });
      break;
    }

    onProgress?.({
      completed: levels.length,
      total: count,
      currentSeed,
      status: 'generating',
      elapsedMs: Math.round(performance.now() - startTime),
    });

    const generated = generateLevel(
      currentSeed,
      size,
      levelId,
      speciesMix,
      difficulty,
      decoyBones,
      2500
    );

    if (generated) {
      onProgress?.({
        completed: levels.length,
        total: count,
        currentSeed,
        status: 'verifying',
        elapsedMs: Math.round(performance.now() - startTime),
      });

      const uniqueCheck = countSolutions(
        size,
        generated.regions,
        generated.species,
        generated.bones,
        2
      );
      const logicCheck = solveWithLogic(
        size,
        generated.regions,
        generated.species,
        generated.bones
      );
      const rulesCheck = verifyAllRules(
        size,
        generated.regions,
        generated.species,
        generated.bones,
        generated.solution
      );

      if (uniqueCheck.count !== 1) {
        generated.warning = `Uniqueness check failed: Found ${uniqueCheck.count} solutions (expected 1).`;
      } else if (!logicCheck.solved) {
        generated.warning = `Logic check failed: ${logicCheck.reasonIfFailed || 'Cannot solve without guessing'}.`;
      } else if (!rulesCheck.valid) {
        generated.warning = `Rule violation: ${rulesCheck.reason}`;
      }

      levels.push(generated);
      levelId++;

      onProgress?.({
        completed: levels.length,
        total: count,
        currentSeed,
        status: 'generating',
        latestLevel: generated,
        elapsedMs: Math.round(performance.now() - startTime),
      });
    }

    currentSeed++;

    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  onProgress?.({
    completed: levels.length,
    total: count,
    currentSeed,
    status: 'completed',
    elapsedMs: Math.round(performance.now() - startTime),
  });

  return levels;
}
