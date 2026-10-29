/**
 * Automated self-checks suite.
 * Validates 50 random levels per species mix:
 * - exactly one solution
 * - solvable without guessing
 * - every rule satisfied by the stored solution
 */

import { generateLevel, areAllRegionsContiguous, verifyAllRules } from './generator.ts';
import { countSolutions } from './uniqueSolver.ts';
import { solveWithLogic } from './logicSolver.ts';
import { CheckResult, SelfChecksSummary, Species } from './types.ts';

export async function runSelfChecks(
  onProgress?: (completed: number, total: number, lastResult: CheckResult) => void,
  countPerMix: number = 50
): Promise<SelfChecksSummary> {
  const overallStart = performance.now();
  const results: CheckResult[] = [];

  const speciesMixes: { name: string; mix: Species[]; sizes: number[] }[] = [
    { name: 'Cats only', mix: ['cat'], sizes: [5, 6] },
    { name: 'Cats + Dogs', mix: ['cat', 'dog'], sizes: [6] },
    { name: 'All three species', mix: ['cat', 'dog', 'rabbit'], sizes: [6, 7] },
  ];

  let passedCount = 0;
  let failedCount = 0;
  let testId = 1;
  const totalTests = speciesMixes.length * countPerMix;

  for (const mixConfig of speciesMixes) {
    for (let i = 1; i <= countPerMix; i++) {
      const startLevelTime = performance.now();
      const size = mixConfig.sizes[(i - 1) % mixConfig.sizes.length];
      const seed = 60000 + testId * 109;

      const level = generateLevel(seed, size, testId, mixConfig.mix, 'any', 0, 3000);
      const duration = Math.round((performance.now() - startLevelTime) * 100) / 100;

      if (!level) {
        failedCount++;
        const failRes: CheckResult = {
          id: testId,
          seed,
          size,
          speciesMix: mixConfig.mix,
          difficulty: 'unsolvable',
          passed: false,
          failureReason: `Level generation timed out for seed ${seed} (${mixConfig.name}, size ${size})`,
          timeMs: duration,
          uniqueCount: 0,
          logicSolved: false,
          rulesSatisfied: false,
        };
        results.push(failRes);
        onProgress?.(testId, totalTests, failRes);
        testId++;
        await new Promise((resolve) => setTimeout(resolve, 0));
        continue;
      }

      // Independent verifications
      const contiguous = areAllRegionsContiguous(size, level.regions);
      const rulesCheck = verifyAllRules(size, level.regions, level.species, level.bones, level.solution);
      const uniqueRes = countSolutions(size, level.regions, level.species, level.bones, 2);
      const logicRes = solveWithLogic(size, level.regions, level.species, level.bones);

      let passed = true;
      let failureReason: string | undefined;

      if (!contiguous) {
        passed = false;
        failureReason = 'Regions are not 4-connected (contiguous).';
      } else if (!rulesCheck.valid) {
        passed = false;
        failureReason = rulesCheck.reason;
      } else if (uniqueRes.count !== 1) {
        passed = false;
        failureReason = `Unique check failed: expected 1 solution, got ${uniqueRes.count}.`;
      } else if (!logicRes.solved) {
        passed = false;
        failureReason = 'Logic solver could not solve without guessing.';
      }

      if (passed) {
        passedCount++;
      } else {
        failedCount++;
      }

      const checkRes: CheckResult = {
        id: testId,
        seed,
        size,
        speciesMix: mixConfig.mix,
        difficulty: level.difficulty,
        passed,
        failureReason,
        timeMs: duration,
        uniqueCount: uniqueRes.count,
        logicSolved: logicRes.solved,
        rulesSatisfied: rulesCheck.valid,
      };

      results.push(checkRes);
      onProgress?.(testId, totalTests, checkRes);
      testId++;

      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  const durationMs = Math.round((performance.now() - overallStart) * 100) / 100;

  return {
    total: totalTests,
    passed: passedCount,
    failed: failedCount,
    durationMs,
    results,
  };
}
