/**
 * Backtracking solver that counts solutions and stops early when count >= 2.
 * Valid levels must return exactly 1 solution.
 *
 * Supports 3 species rules and bone cells:
 * - Exactly one pet per row, per col, per region.
 * - Bone cells belong to no region (-1) and can never hold a pet.
 * - CAT rule: no pet of any species may be in the 8 cells around a cat.
 * - DOG rule: a dog must be orthogonally adjacent to at least one bone.
 * - RABBIT rule: no pet of any species may be a knight's move away from a rabbit.
 * - Dogs and rabbits may touch each other diagonally. Only cats need personal space.
 */

import { Species, UniqueSolveResult } from './types.ts';

const ORTHO_DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const KNIGHT_DIRS = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];

export function countSolutions(
  size: number,
  regions: number[][],
  species: Species[], // species of region 0..size-1
  bones: [number, number][],
  maxCount: number = 2
): UniqueSolveResult {
  let count = 0;
  let exploredNodes = 0;
  const solutions: [number, number][][] = [];

  // Bone lookup set: encoded as r * size + c
  const boneSet = new Set<number>();
  for (const [br, bc] of bones) {
    boneSet.add(br * size + bc);
  }

  // Precompute for each cell: whether it has an orthogonal bone
  const hasOrthoBone = Array.from({ length: size }, () => new Uint8Array(size));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (boneSet.has(r * size + c)) continue;
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && boneSet.has(nr * size + nc)) {
          hasOrthoBone[r][c] = 1;
          break;
        }
      }
    }
  }

  const usedCols = new Uint8Array(size);
  const usedRegions = new Uint8Array(size);
  const placedColInRow = new Int8Array(size).fill(-1);

  // Placed species per row
  const placedSpeciesInRow: Species[] = new Array(size);

  function backtrack(row: number): void {
    if (count >= maxCount) return;

    if (row === size) {
      count++;
      const sol: [number, number][] = [];
      for (let r = 0; r < size; r++) {
        sol.push([r, placedColInRow[r]]);
      }
      solutions.push(sol);
      return;
    }

    for (let col = 0; col < size; col++) {
      // Bone cell: cannot hold a pet
      if (boneSet.has(row * size + col)) continue;

      if (usedCols[col]) continue;

      const reg = regions[row][col];
      if (reg < 0 || usedRegions[reg]) continue;

      const spec = species[reg];

      // DOG rule: must be orthogonally adjacent to at least 1 bone
      if (spec === 'dog' && !hasOrthoBone[row][col]) {
        continue;
      }

      // Check against all pets placed in previous rows 0..row-1
      let conflict = false;
      for (let prevR = 0; prevR < row; prevR++) {
        const prevC = placedColInRow[prevR];
        const prevSpec = placedSpeciesInRow[prevR];

        const dr = Math.abs(row - prevR);
        const dc = Math.abs(col - prevC);

        // CAT rule: no pet of any species in the 8 cells around a cat
        // (if either current is cat or prev is cat, they cannot touch diagonally or orthogonally)
        if (spec === 'cat' || prevSpec === 'cat') {
          if (dr <= 1 && dc <= 1) {
            conflict = true;
            break;
          }
        }

        // RABBIT rule: no pet of any species a knight's move away from a rabbit
        // (if either current is rabbit or prev is rabbit, (dr=1,dc=2) or (dr=2,dc=1) is forbidden)
        if (spec === 'rabbit' || prevSpec === 'rabbit') {
          if ((dr === 1 && dc === 2) || (dr === 2 && dc === 1)) {
            conflict = true;
            break;
          }
        }
      }

      if (conflict) continue;

      exploredNodes++;

      // Place pet
      usedCols[col] = 1;
      usedRegions[reg] = 1;
      placedColInRow[row] = col;
      placedSpeciesInRow[row] = spec;

      backtrack(row + 1);

      // Backtrack
      usedCols[col] = 0;
      usedRegions[reg] = 0;
      placedColInRow[row] = -1;

      if (count >= maxCount) return;
    }
  }

  backtrack(0);

  return {
    count,
    solutions,
    exploredNodes,
  };
}
