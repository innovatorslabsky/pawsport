/**
 * Deterministic Level Generator implementing Steps 1 to 6 for 3 species and bones.
 * Seeded PRNG ensures identical seeds always produce identical levels.
 *
 * Steps:
 * 1. Inputs: size, seed, speciesMix (e.g. ["cat"], ["cat","dog"], ["cat","dog","rabbit"]), difficulty, decoyBones (0–2).
 * 2. Place one pet per row/column at random, assign each a species from the mix; retry until no CAT or RABBIT rule is broken.
 * 3. For each dog, put a bone on one free orthogonal neighbor. Then add decoyBones extra bones on random free cells (never on a pet's solution cell).
 * 4. Grow regions by random flood fill from each pet (bones excluded). Regions must be contiguous.
 * 5. REGION REPAIR: run uniqueSolver. If it finds a 2nd solution, pick a cell used by the 2nd solution but not the 1st, move it (or a border cell next to it) into a neighboring region so the 2nd solution breaks, keeping regions contiguous. Repeat up to 40 times before discarding.
 * 6. Run logicSolver. Accept only if it finishes without guessing and measured difficulty matches request.
 */

import { createRNG, Mulberry32 } from './rng.ts';
import { countSolutions } from './uniqueSolver.ts';
import { solveWithLogic } from './logicSolver.ts';
import { Difficulty, DifficultyFilter, LevelData, Species } from './types.ts';

export const ORTHO_DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export const KNIGHT_DIRS = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];

/**
 * Step 2: Place one pet per row and col, assign species from speciesMix.
 * Retry until no CAT or RABBIT rule is broken.
 */
export function generateValidPlacement(
  size: number,
  speciesMix: Species[],
  rng: Mulberry32
): { solution: [number, number][]; species: Species[] } | null {
  const cols = new Int8Array(size).fill(-1);
  const usedCols = new Uint8Array(size);
  const assignedSpecies: Species[] = new Array(size);

  function backtrack(row: number): boolean {
    if (row === size) return true;

    const candidates: number[] = [];
    for (let c = 0; c < size; c++) {
      if (usedCols[c]) continue;
      candidates.push(c);
    }
    rng.shuffle(candidates);

    for (const c of candidates) {
      // Pick species from speciesMix for this region/row
      // Shuffle choices so distribution is uniform
      const speciesChoices = [...speciesMix];
      rng.shuffle(speciesChoices);

      for (const spec of speciesChoices) {
        // Validate against previous placed rows
        let conflict = false;
        for (let prevR = 0; prevR < row; prevR++) {
          const prevC = cols[prevR];
          const prevSpec = assignedSpecies[prevR];
          const dr = Math.abs(row - prevR);
          const dc = Math.abs(c - prevC);

          // CAT rule: no pet around a cat (orthogonal or diagonal)
          if (spec === 'cat' || prevSpec === 'cat') {
            if (dr <= 1 && dc <= 1) {
              conflict = true;
              break;
            }
          }

          // RABBIT rule: no pet knight's move away from a rabbit
          if (spec === 'rabbit' || prevSpec === 'rabbit') {
            if ((dr === 1 && dc === 2) || (dr === 2 && dc === 1)) {
              conflict = true;
              break;
            }
          }
        }

        if (conflict) continue;

        cols[row] = c;
        usedCols[c] = 1;
        assignedSpecies[row] = spec;

        if (backtrack(row + 1)) return true;

        usedCols[c] = 0;
        cols[row] = -1;
      }
    }
    return false;
  }

  if (backtrack(0)) {
    const solution: [number, number][] = [];
    for (let r = 0; r < size; r++) {
      solution.push([r, cols[r]]);
    }
    return { solution, species: assignedSpecies };
  }

  return null;
}

/**
 * Step 3: Place bones:
 * For each dog, put a bone on one free orthogonal neighbor.
 * Then add decoyBones extra bones on random free cells (never on a pet's solution cell).
 */
export function placeBones(
  size: number,
  solution: [number, number][],
  species: Species[],
  decoyBones: number,
  rng: Mulberry32
): [number, number][] | null {
  const petSet = new Set<number>();
  for (const [r, c] of solution) {
    petSet.add(r * size + c);
  }

  const boneSet = new Set<number>();

  for (let r = 0; r < size; r++) {
    if (species[r] === 'dog') {
      const [dr, dc] = solution[r];
      const validNeighbors: [number, number][] = [];
      for (const [or, oc] of ORTHO_DIRS) {
        const nr = dr + or;
        const nc = dc + oc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          const key = nr * size + nc;
          if (!petSet.has(key)) {
            validNeighbors.push([nr, nc]);
          }
        }
      }

      if (validNeighbors.length === 0) {
        // Impossible to place required bone for dog
        return null;
      }

      // If an existing bone is already adjacent, we can reuse it or add another
      const alreadyHasBone = validNeighbors.some(([nr, nc]) => boneSet.has(nr * size + nc));
      if (!alreadyHasBone) {
        const picked = rng.pick(validNeighbors);
        boneSet.add(picked[0] * size + picked[1]);
      }
    }
  }

  // Add decoy bones
  const freeCells: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const key = r * size + c;
      if (!petSet.has(key) && !boneSet.has(key)) {
        freeCells.push([r, c]);
      }
    }
  }

  rng.shuffle(freeCells);
  for (let i = 0; i < Math.min(decoyBones, freeCells.length); i++) {
    boneSet.add(freeCells[i][0] * size + freeCells[i][1]);
  }

  const bones: [number, number][] = [];
  for (const key of boneSet) {
    bones.push([Math.floor(key / size), key % size]);
  }

  return bones;
}

/**
 * Step 4: Grow regions by random flood fill from each pet (bones excluded).
 * Regions must be contiguous.
 */
export function growRegionsExcludingBones(
  size: number,
  pets: [number, number][],
  bones: [number, number][],
  rng: Mulberry32
): number[][] {
  const grid: number[][] = Array.from({ length: size }, () =>
    new Array(size).fill(-1)
  );

  const boneSet = new Set<number>();
  for (const [br, bc] of bones) {
    boneSet.add(br * size + bc);
  }

  const regionSizes = new Array<number>(size).fill(0);
  const frontiers: Array<Set<number>> = Array.from(
    { length: size },
    () => new Set<number>()
  );

  const encode = (r: number, c: number) => r * size + c;
  const decode = (key: number): [number, number] => [
    Math.floor(key / size),
    key % size,
  ];

  const totalCellsToAssign = size * size - bones.length;
  let assignedCount = 0;

  // Initialize: each pet in its own region 0..N-1
  for (let i = 0; i < size; i++) {
    const [pr, pc] = pets[i];
    grid[pr][pc] = i;
    regionSizes[i] = 1;
    assignedCount++;

    for (const [dr, dc] of ORTHO_DIRS) {
      const nr = pr + dr;
      const nc = pc + dc;
      if (
        nr >= 0 &&
        nr < size &&
        nc >= 0 &&
        nc < size &&
        !boneSet.has(encode(nr, nc)) &&
        grid[nr][nc] === -1
      ) {
        frontiers[i].add(encode(nr, nc));
      }
    }
  }

  // Flood fill
  while (assignedCount < totalCellsToAssign) {
    const activeRegions = Array.from({ length: size }, (_, i) => i).filter(
      (i) => frontiers[i].size > 0
    );

    if (activeRegions.length === 0) {
      // Assign any stranded non-bone cells to adjacent region
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!boneSet.has(encode(r, c)) && grid[r][c] === -1) {
            for (const [dr, dc] of ORTHO_DIRS) {
              const nr = r + dr;
              const nc = c + dc;
              if (
                nr >= 0 &&
                nr < size &&
                nc >= 0 &&
                nc < size &&
                grid[nr][nc] !== -1
              ) {
                grid[r][c] = grid[nr][nc];
                assignedCount++;
                break;
              }
            }
          }
        }
      }
      break;
    }

    const chosenRegion = rng.pick(activeRegions);
    const frontierArray = Array.from(frontiers[chosenRegion]);
    const chosenKey = rng.pick(frontierArray);
    const [r, c] = decode(chosenKey);

    grid[r][c] = chosenRegion;
    regionSizes[chosenRegion]++;
    assignedCount++;

    // Remove from all frontiers
    for (let i = 0; i < size; i++) {
      frontiers[i].delete(chosenKey);
    }

    // Add unassigned neighbors to chosenRegion frontier
    for (const [dr, dc] of ORTHO_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 &&
        nr < size &&
        nc >= 0 &&
        nc < size &&
        !boneSet.has(encode(nr, nc)) &&
        grid[nr][nc] === -1
      ) {
        frontiers[chosenRegion].add(encode(nr, nc));
      }
    }
  }

  return grid;
}

/**
 * Verify whether all regions are 4-connected (contiguous).
 */
export function areAllRegionsContiguous(size: number, regions: number[][]): boolean {
  for (let reg = 0; reg < size; reg++) {
    const cells: [number, number][] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (regions[r][c] === reg) cells.push([r, c]);
      }
    }
    if (cells.length === 0) return false;

    const visited = new Set<string>();
    const queue: [number, number][] = [cells[0]];
    visited.add(`${cells[0][0]},${cells[0][1]}`);

    while (queue.length > 0) {
      const [currR, currC] = queue.shift()!;
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = currR + dr;
        const nc = currC + dc;
        if (
          nr >= 0 &&
          nr < size &&
          nc >= 0 &&
          nc < size &&
          regions[nr][nc] === reg &&
          !visited.has(`${nr},${nc}`)
        ) {
          visited.add(`${nr},${nc}`);
          queue.push([nr, nc]);
        }
      }
    }

    if (visited.size !== cells.length) {
      return false;
    }
  }
  return true;
}

/**
 * Step 5: Region repair using boundary refinement.
 */
export function repairRegions(
  size: number,
  regions: number[][],
  species: Species[],
  bones: [number, number][],
  solution: [number, number][],
  rng: Mulberry32,
  maxFixSteps: number = 40
): boolean {
  const petKeySet = new Set(solution.map(([r, c]) => r * size + c));
  const boneKeySet = new Set(bones.map(([r, c]) => r * size + c));

  for (let fix = 0; fix < maxFixSteps; fix++) {
    const uniqueRes = countSolutions(size, regions, species, bones, 2);
    if (uniqueRes.count === 1) {
      return true;
    }
    if (uniqueRes.count === 0) {
      return false;
    }

    const altSolution = uniqueRes.solutions[1];
    if (!altSolution) return false;

    // Pick a cell used by the 2nd solution but not the 1st
    const rogueCells = altSolution.filter(
      ([r, c]) => !petKeySet.has(r * size + c)
    );
    if (rogueCells.length === 0) return false;

    rng.shuffle(rogueCells);
    let fixed = false;

    for (const [rr, rc] of rogueCells) {
      const origReg = regions[rr][rc];
      if (origReg < 0) continue; // bone cell

      const adjacentRegions: number[] = [];
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = rr + dr;
        const nc = rc + dc;
        if (
          nr >= 0 &&
          nr < size &&
          nc >= 0 &&
          nc < size &&
          !boneKeySet.has(nr * size + nc)
        ) {
          const adjReg = regions[nr][nc];
          if (adjReg >= 0 && adjReg !== origReg) {
            adjacentRegions.push(adjReg);
          }
        }
      }

      rng.shuffle(adjacentRegions);

      for (const targetReg of adjacentRegions) {
        regions[rr][rc] = targetReg;
        if (areAllRegionsContiguous(size, regions)) {
          fixed = true;
          break;
        }
        regions[rr][rc] = origReg; // rollback
      }

      if (fixed) break;
    }

    if (!fixed) break;
  }

  return countSolutions(size, regions, species, bones, 2).count === 1;
}

/**
 * Verify complete rules for a solution.
 */
export function verifyAllRules(
  size: number,
  regions: number[][],
  species: Species[],
  bones: [number, number][],
  solution: [number, number][]
): { valid: boolean; reason?: string } {
  if (solution.length !== size) {
    return { valid: false, reason: `Expected ${size} pets, got ${solution.length}` };
  }

  const boneSet = new Set(bones.map(([r, c]) => r * size + c));
  const rowSet = new Set<number>();
  const colSet = new Set<number>();
  const regSet = new Set<number>();

  for (let i = 0; i < solution.length; i++) {
    const [r, c] = solution[i];
    if (r < 0 || r >= size || c < 0 || c >= size) {
      return { valid: false, reason: `Pet at (${r}, ${c}) out of bounds` };
    }
    if (boneSet.has(r * size + c)) {
      return { valid: false, reason: `Pet placed on bone cell at (${r + 1}, ${c + 1})` };
    }
    if (rowSet.has(r)) {
      return { valid: false, reason: `Multiple pets in row ${r + 1}` };
    }
    if (colSet.has(c)) {
      return { valid: false, reason: `Multiple pets in column ${c + 1}` };
    }
    const reg = regions[r][c];
    if (reg < 0) {
      return { valid: false, reason: `Pet at (${r + 1}, ${c + 1}) is in invalid region` };
    }
    if (regSet.has(reg)) {
      return { valid: false, reason: `Multiple pets in region ${reg + 1}` };
    }

    rowSet.add(r);
    colSet.add(c);
    regSet.add(reg);

    const spec = species[reg];

    // DOG rule: dog must be orthogonally adjacent to at least one bone
    if (spec === 'dog') {
      let hasBone = false;
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && boneSet.has(nr * size + nc)) {
          hasBone = true;
          break;
        }
      }
      if (!hasBone) {
        return { valid: false, reason: `Dog at (${r + 1}, ${c + 1}) has no adjacent bone` };
      }
    }

    // Check interaction with other pets
    for (let j = i + 1; j < solution.length; j++) {
      const [r2, c2] = solution[j];
      const reg2 = regions[r2][c2];
      const spec2 = species[reg2];

      const dr = Math.abs(r - r2);
      const dc = Math.abs(c - c2);

      // CAT rule: no pet in the 8 cells around a cat
      if (spec === 'cat' || spec2 === 'cat') {
        if (dr <= 1 && dc <= 1) {
          return {
            valid: false,
            reason: `Cat rule violated between (${r + 1}, ${c + 1}) and (${r2 + 1}, ${c2 + 1})`,
          };
        }
      }

      // RABBIT rule: no pet a knight's move away from a rabbit
      if (spec === 'rabbit' || spec2 === 'rabbit') {
        if ((dr === 1 && dc === 2) || (dr === 2 && dc === 1)) {
          return {
            valid: false,
            reason: `Rabbit rule violated between (${r + 1}, ${c + 1}) and (${r2 + 1}, ${c2 + 1})`,
          };
        }
      }
    }
  }

  return { valid: true };
}

/**
 * Main Level Generator.
 */
export function generateLevel(
  seed: number,
  size: number,
  id: number = 1,
  speciesMix: Species[] = ['cat'],
  targetDifficulty: DifficultyFilter = 'any',
  decoyBones: number = 0,
  timeoutMs: number = 2000
): LevelData | null {
  const startTime = performance.now();
  const rng = createRNG(seed);

  while (performance.now() - startTime < timeoutMs) {
    // Step 2: Placement & species assignment
    const placement = generateValidPlacement(size, speciesMix, rng);
    if (!placement) continue;
    const { solution, species } = placement;

    // Step 3: Bones
    const bones = placeBones(size, solution, species, decoyBones, rng);
    if (!bones) continue;

    // Step 4: Region growing
    const regions = growRegionsExcludingBones(size, solution, bones, rng);
    if (!areAllRegionsContiguous(size, regions)) continue;

    // Step 5: Region repair (up to 40 times)
    const isUnique = repairRegions(size, regions, species, bones, solution, rng, 40);
    if (!isUnique) continue;

    // Step 6: Logic solver check
    const logicRes = solveWithLogic(size, regions, species, bones);
    if (!logicRes.solved) continue;

    if (
      targetDifficulty !== 'any' &&
      logicRes.difficulty !== targetDifficulty
    ) {
      continue;
    }

    const elapsed = performance.now() - startTime;

    return {
      id,
      size,
      seed,
      difficulty: logicRes.difficulty as Difficulty,
      regions,
      species,
      bones,
      solution,
      generationTimeMs: Math.round(elapsed * 100) / 100,
      decoyBones,
      techniquesUsed: logicRes.techniquesUsed,
      stepCount: logicRes.steps.length,
    };
  }

  return null;
}
