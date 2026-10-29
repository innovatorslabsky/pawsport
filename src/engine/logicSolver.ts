/**
 * Step-by-step logic solver that uses deductive rules (T0 to T5)
 * for three pet species (cat, dog, rabbit) and bone cells,
 * and records all techniques needed to classify puzzle difficulty.
 *
 * Rules:
 * - Exactly one pet per row, per col, per region.
 * - Bone cells belong to no region and can never hold a pet.
 * - CAT rule: no pet of any species may be in the 8 cells around a cat.
 * - DOG rule: a dog must be orthogonally adjacent to at least one bone.
 * - RABBIT rule: no pet of any species may be a knight's move away from a rabbit.
 * - Dogs and rabbits may touch each other diagonally. Only cats need personal space.
 *
 * Logic Deductions:
 * T0: Dog-region cells with no orthogonal bone are impossible.
 * T1: A row, column or region with only one possible cell -> place the pet.
 * T2: After placing a pet, mark impossible its row, column, region, and:
 *     - if it is a cat: all 8 neighbors;
 *     - if it is a rabbit: all knight-move cells;
 *     - any neighbor cell belonging to a CAT region (a cat could never sit next to this pet);
 *     - any knight-move cell belonging to a RABBIT region.
 * T3: If all possible cells of a region lie in one row (or column), clear the rest of that row (or column).
 *     (Also dual: if all possible cells of a row/column belong to one region, clear other cells of that region).
 * T4: If K regions are confined to K rows (or columns), clear other cells in those rows (or columns).
 * T5: A cell whose hypothetical placement would leave some row, column or region with NO possible cell -> impossible.
 *
 * Difficulty:
 * Easy = T0–T2 only
 * Medium = needs T3
 * Hard = needs T4 or T5
 */

import { Difficulty, LogicSolveResult, LogicStep, Species, TechniqueId } from './types.ts';

const CELL_POSSIBLE = 0;
const CELL_PET = 1;
const CELL_IMPOSSIBLE = 2;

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

export function solveWithLogic(
  size: number,
  regions: number[][],
  species: Species[], // length = size (region 0..size-1)
  bones: [number, number][],
  maxSteps: number = 300
): LogicSolveResult {
  const grid: number[][] = Array.from({ length: size }, () =>
    new Array(size).fill(CELL_POSSIBLE)
  );

  const boneSet = new Set<number>();
  for (const [br, bc] of bones) {
    boneSet.add(br * size + bc);
    grid[br][bc] = CELL_IMPOSSIBLE; // Bones can never hold a pet
  }

  // Precompute hasOrthoBone map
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

  const rowHasPet = new Array<boolean>(size).fill(false);
  const colHasPet = new Array<boolean>(size).fill(false);
  const regHasPet = new Array<boolean>(size).fill(false);

  const techniquesUsedSet = new Set<TechniqueId>();
  const steps: LogicStep[] = [];
  const placedPets: [number, number][] = [];

  let placedCount = 0;
  let stepCounter = 0;

  // --- T0: Dog-region cells with no orthogonal bone are impossible ---
  const t0Eliminated: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (boneSet.has(r * size + c)) continue;
      const reg = regions[r][c];
      if (reg >= 0 && species[reg] === 'dog' && !hasOrthoBone[r][c]) {
        grid[r][c] = CELL_IMPOSSIBLE;
        t0Eliminated.push([r, c]);
      }
    }
  }

  if (t0Eliminated.length > 0) {
    techniquesUsedSet.add('T0');
    stepCounter++;
    steps.push({
      stepNumber: stepCounter,
      technique: 'T0',
      description: `Marked ${t0Eliminated.length} dog-region cells impossible because they have no adjacent bone.`,
      affectedCells: t0Eliminated,
      action: 'mark_impossible',
    });
  }

  // Helper: combinations generator
  function getSubsets<T>(elements: T[], k: number): T[][] {
    const result: T[][] = [];
    function backtrack(start: number, current: T[]) {
      if (current.length === k) {
        result.push([...current]);
        return;
      }
      for (let i = start; i < elements.length; i++) {
        current.push(elements[i]);
        backtrack(i + 1, current);
        current.pop();
      }
    }
    backtrack(0, []);
    return result;
  }

  /**
   * T2: After placing a pet, mark impossible:
   * - its row, column, region
   * - if it is a cat: all 8 neighbors
   * - if it is a rabbit: all knight-move cells
   * - any neighbor cell belonging to a CAT region (a cat can never sit next to this pet)
   * - any knight-move cell belonging to a RABBIT region (a rabbit can never knight-move to this pet)
   */
  function applyT2(petR: number, petC: number): [number, number][] {
    techniquesUsedSet.add('T2');
    const eliminated: [number, number][] = [];
    const petReg = regions[petR][petC];
    const petSpecies = species[petReg];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (r === petR && c === petC) continue;
        if (grid[r][c] !== CELL_POSSIBLE) continue;

        const isSameRow = r === petR;
        const isSameCol = c === petC;
        const isSameReg = regions[r][c] === petReg;

        const dr = Math.abs(r - petR);
        const dc = Math.abs(c - petC);
        const isNeighbor = dr <= 1 && dc <= 1;
        const isKnight = (dr === 1 && dc === 2) || (dr === 2 && dc === 1);

        const targetReg = regions[r][c];
        const targetSpecies = targetReg >= 0 ? species[targetReg] : null;

        // Condition 1: Unit conflicts (row, column, region)
        let conflict = isSameRow || isSameCol || isSameReg;

        // Condition 2: If placed pet is cat, all 8 neighbors are impossible
        if (!conflict && petSpecies === 'cat' && isNeighbor) {
          conflict = true;
        }

        // Condition 3: If placed pet is rabbit, all knight-move cells are impossible
        if (!conflict && petSpecies === 'rabbit' && isKnight) {
          conflict = true;
        }

        // Condition 4: Any neighbor cell belonging to a CAT region (cat cannot be adjacent to any pet)
        if (!conflict && targetSpecies === 'cat' && isNeighbor) {
          conflict = true;
        }

        // Condition 5: Any knight-move cell belonging to a RABBIT region (rabbit cannot be knight away from any pet)
        if (!conflict && targetSpecies === 'rabbit' && isKnight) {
          conflict = true;
        }

        if (conflict) {
          grid[r][c] = CELL_IMPOSSIBLE;
          eliminated.push([r, c]);
        }
      }
    }

    if (eliminated.length > 0) {
      stepCounter++;
      steps.push({
        stepNumber: stepCounter,
        technique: 'T2',
        description: `Eliminated ${eliminated.length} cells in row, column, region, and species constraint zones of ${petSpecies} at (${petR + 1}, ${petC + 1}).`,
        affectedCells: eliminated,
        action: 'mark_impossible',
      });
    }

    return eliminated;
  }

  while (placedCount < size && stepCounter < maxSteps) {
    let progress = false;

    // --- T1: Check for row, column, or region with only one possible cell ---
    // 1. Rows
    for (let r = 0; r < size; r++) {
      if (rowHasPet[r]) continue;
      const candidates: [number, number][] = [];
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === CELL_POSSIBLE) candidates.push([r, c]);
      }
      if (candidates.length === 1) {
        const [petR, petC] = candidates[0];
        const reg = regions[petR][petC];
        grid[petR][petC] = CELL_PET;
        rowHasPet[petR] = true;
        colHasPet[petC] = true;
        regHasPet[reg] = true;
        placedPets.push([petR, petC]);
        placedCount++;
        techniquesUsedSet.add('T1');
        stepCounter++;
        steps.push({
          stepNumber: stepCounter,
          technique: 'T1',
          description: `Placed ${species[reg]} at (${petR + 1}, ${petC + 1}) — only remaining spot in row ${r + 1}.`,
          affectedCells: [[petR, petC]],
          action: 'place_pet',
        });
        applyT2(petR, petC);
        progress = true;
        break;
      }
    }
    if (progress) continue;

    // 2. Columns
    for (let c = 0; c < size; c++) {
      if (colHasPet[c]) continue;
      const candidates: [number, number][] = [];
      for (let r = 0; r < size; r++) {
        if (grid[r][c] === CELL_POSSIBLE) candidates.push([r, c]);
      }
      if (candidates.length === 1) {
        const [petR, petC] = candidates[0];
        const reg = regions[petR][petC];
        grid[petR][petC] = CELL_PET;
        rowHasPet[petR] = true;
        colHasPet[petC] = true;
        regHasPet[reg] = true;
        placedPets.push([petR, petC]);
        placedCount++;
        techniquesUsedSet.add('T1');
        stepCounter++;
        steps.push({
          stepNumber: stepCounter,
          technique: 'T1',
          description: `Placed ${species[reg]} at (${petR + 1}, ${petC + 1}) — only remaining spot in column ${c + 1}.`,
          affectedCells: [[petR, petC]],
          action: 'place_pet',
        });
        applyT2(petR, petC);
        progress = true;
        break;
      }
    }
    if (progress) continue;

    // 3. Regions
    for (let reg = 0; reg < size; reg++) {
      if (regHasPet[reg]) continue;
      const candidates: [number, number][] = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (regions[r][c] === reg && grid[r][c] === CELL_POSSIBLE) {
            candidates.push([r, c]);
          }
        }
      }
      if (candidates.length === 1) {
        const [petR, petC] = candidates[0];
        grid[petR][petC] = CELL_PET;
        rowHasPet[petR] = true;
        colHasPet[petC] = true;
        regHasPet[reg] = true;
        placedPets.push([petR, petC]);
        placedCount++;
        techniquesUsedSet.add('T1');
        stepCounter++;
        steps.push({
          stepNumber: stepCounter,
          technique: 'T1',
          description: `Placed ${species[reg]} at (${petR + 1}, ${petC + 1}) — only remaining spot in region ${reg + 1}.`,
          affectedCells: [[petR, petC]],
          action: 'place_pet',
        });
        applyT2(petR, petC);
        progress = true;
        break;
      }
    }
    if (progress) continue;

    // --- T3: Region pointing to row or column ---
    for (let reg = 0; reg < size; reg++) {
      if (regHasPet[reg]) continue;
      const regCandidates: [number, number][] = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (regions[r][c] === reg && grid[r][c] === CELL_POSSIBLE) {
            regCandidates.push([r, c]);
          }
        }
      }
      if (regCandidates.length <= 1) continue;

      const firstRow = regCandidates[0][0];
      const sameRow = regCandidates.every(([r]) => r === firstRow);
      if (sameRow) {
        const eliminated: [number, number][] = [];
        for (let c = 0; c < size; c++) {
          if (grid[firstRow][c] === CELL_POSSIBLE && regions[firstRow][c] !== reg) {
            grid[firstRow][c] = CELL_IMPOSSIBLE;
            eliminated.push([firstRow, c]);
          }
        }
        if (eliminated.length > 0) {
          techniquesUsedSet.add('T3');
          stepCounter++;
          steps.push({
            stepNumber: stepCounter,
            technique: 'T3',
            description: `Region ${reg + 1} candidates are confined to row ${firstRow + 1}; cleared other cells in row ${firstRow + 1}.`,
            affectedCells: eliminated,
            action: 'mark_impossible',
          });
          progress = true;
          break;
        }
      }

      const firstCol = regCandidates[0][1];
      const sameCol = regCandidates.every(([, c]) => c === firstCol);
      if (sameCol) {
        const eliminated: [number, number][] = [];
        for (let r = 0; r < size; r++) {
          if (grid[r][firstCol] === CELL_POSSIBLE && regions[r][firstCol] !== reg) {
            grid[r][firstCol] = CELL_IMPOSSIBLE;
            eliminated.push([r, firstCol]);
          }
        }
        if (eliminated.length > 0) {
          techniquesUsedSet.add('T3');
          stepCounter++;
          steps.push({
            stepNumber: stepCounter,
            technique: 'T3',
            description: `Region ${reg + 1} candidates are confined to column ${firstCol + 1}; cleared other cells in column ${firstCol + 1}.`,
            affectedCells: eliminated,
            action: 'mark_impossible',
          });
          progress = true;
          break;
        }
      }
    }
    if (progress) continue;

    // Dual T3: Line pointing to region
    // If all candidates in a row/col belong to the SAME region, clear rest of that region
    for (let r = 0; r < size; r++) {
      if (rowHasPet[r]) continue;
      const rowCandidates: [number, number][] = [];
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === CELL_POSSIBLE) rowCandidates.push([r, c]);
      }
      if (rowCandidates.length <= 1) continue;

      const firstReg = regions[r][rowCandidates[0][1]];
      const sameReg = rowCandidates.every(([, c]) => regions[r][c] === firstReg);
      if (sameReg && firstReg >= 0) {
        const eliminated: [number, number][] = [];
        for (let testR = 0; testR < size; testR++) {
          if (testR === r) continue;
          for (let testC = 0; testC < size; testC++) {
            if (regions[testR][testC] === firstReg && grid[testR][testC] === CELL_POSSIBLE) {
              grid[testR][testC] = CELL_IMPOSSIBLE;
              eliminated.push([testR, testC]);
            }
          }
        }
        if (eliminated.length > 0) {
          techniquesUsedSet.add('T3');
          stepCounter++;
          steps.push({
            stepNumber: stepCounter,
            technique: 'T3',
            description: `All possible cells in row ${r + 1} belong to region ${firstReg + 1}; cleared other cells in that region.`,
            affectedCells: eliminated,
            action: 'mark_impossible',
          });
          progress = true;
          break;
        }
      }
    }
    if (progress) continue;

    for (let c = 0; c < size; c++) {
      if (colHasPet[c]) continue;
      const colCandidates: [number, number][] = [];
      for (let r = 0; r < size; r++) {
        if (grid[r][c] === CELL_POSSIBLE) colCandidates.push([r, c]);
      }
      if (colCandidates.length <= 1) continue;

      const firstReg = regions[colCandidates[0][0]][c];
      const sameReg = colCandidates.every(([r]) => regions[r][c] === firstReg);
      if (sameReg && firstReg >= 0) {
        const eliminated: [number, number][] = [];
        for (let testR = 0; testR < size; testR++) {
          for (let testC = 0; testC < size; testC++) {
            if (testC === c) continue;
            if (regions[testR][testC] === firstReg && grid[testR][testC] === CELL_POSSIBLE) {
              grid[testR][testC] = CELL_IMPOSSIBLE;
              eliminated.push([testR, testC]);
            }
          }
        }
        if (eliminated.length > 0) {
          techniquesUsedSet.add('T3');
          stepCounter++;
          steps.push({
            stepNumber: stepCounter,
            technique: 'T3',
            description: `All possible cells in column ${c + 1} belong to region ${firstReg + 1}; cleared other cells in that region.`,
            affectedCells: eliminated,
            action: 'mark_impossible',
          });
          progress = true;
          break;
        }
      }
    }
    if (progress) continue;

    // --- T4: K regions confined to K rows / columns ---
    const unplacedRegions: number[] = [];
    for (let reg = 0; reg < size; reg++) {
      if (!regHasPet[reg]) unplacedRegions.push(reg);
    }

    if (unplacedRegions.length >= 2) {
      for (let k = 2; k <= Math.min(3, unplacedRegions.length - 1); k++) {
        if (progress) break;
        const subsets = getSubsets(unplacedRegions, k);

        for (const subset of subsets) {
          // Check rows
          const rowsWithCandidates = new Set<number>();
          for (const reg of subset) {
            for (let r = 0; r < size; r++) {
              for (let c = 0; c < size; c++) {
                if (regions[r][c] === reg && grid[r][c] === CELL_POSSIBLE) {
                  rowsWithCandidates.add(r);
                }
              }
            }
          }

          if (rowsWithCandidates.size === k) {
            const subsetSet = new Set(subset);
            const eliminated: [number, number][] = [];
            for (const r of rowsWithCandidates) {
              for (let c = 0; c < size; c++) {
                if (grid[r][c] === CELL_POSSIBLE && !subsetSet.has(regions[r][c])) {
                  grid[r][c] = CELL_IMPOSSIBLE;
                  eliminated.push([r, c]);
                }
              }
            }
            if (eliminated.length > 0) {
              techniquesUsedSet.add('T4');
              stepCounter++;
              steps.push({
                stepNumber: stepCounter,
                technique: 'T4',
                description: `${k} regions (${subset.map((x) => x + 1).join(', ')}) confined to ${k} rows; cleared other cells in those rows.`,
                affectedCells: eliminated,
                action: 'mark_impossible',
              });
              progress = true;
              break;
            }
          }

          // Check columns
          const colsWithCandidates = new Set<number>();
          for (const reg of subset) {
            for (let r = 0; r < size; r++) {
              for (let c = 0; c < size; c++) {
                if (regions[r][c] === reg && grid[r][c] === CELL_POSSIBLE) {
                  colsWithCandidates.add(c);
                }
              }
            }
          }

          if (colsWithCandidates.size === k) {
            const subsetSet = new Set(subset);
            const eliminated: [number, number][] = [];
            for (const c of colsWithCandidates) {
              for (let r = 0; r < size; r++) {
                if (grid[r][c] === CELL_POSSIBLE && !subsetSet.has(regions[r][c])) {
                  grid[r][c] = CELL_IMPOSSIBLE;
                  eliminated.push([r, c]);
                }
              }
            }
            if (eliminated.length > 0) {
              techniquesUsedSet.add('T4');
              stepCounter++;
              steps.push({
                stepNumber: stepCounter,
                technique: 'T4',
                description: `${k} regions (${subset.map((x) => x + 1).join(', ')}) confined to ${k} columns; cleared other cells in those columns.`,
                affectedCells: eliminated,
                action: 'mark_impossible',
              });
              progress = true;
              break;
            }
          }
        }
      }
    }
    if (progress) continue;

    // Dual T4: K rows or K columns confined to K regions
    const unplacedRows: number[] = [];
    const unplacedCols: number[] = [];
    for (let i = 0; i < size; i++) {
      if (!rowHasPet[i]) unplacedRows.push(i);
      if (!colHasPet[i]) unplacedCols.push(i);
    }

    if (unplacedRows.length >= 2) {
      for (let k = 2; k <= Math.min(3, unplacedRows.length - 1); k++) {
        if (progress) break;
        const rowSubsets = getSubsets(unplacedRows, k);
        for (const subset of rowSubsets) {
          const regsWithCandidates = new Set<number>();
          for (const r of subset) {
            for (let c = 0; c < size; c++) {
              if (grid[r][c] === CELL_POSSIBLE && regions[r][c] >= 0) {
                regsWithCandidates.add(regions[r][c]);
              }
            }
          }
          if (regsWithCandidates.size === k) {
            const rowSet = new Set(subset);
            const eliminated: [number, number][] = [];
            for (let r = 0; r < size; r++) {
              if (rowSet.has(r)) continue;
              for (let c = 0; c < size; c++) {
                if (grid[r][c] === CELL_POSSIBLE && regsWithCandidates.has(regions[r][c])) {
                  grid[r][c] = CELL_IMPOSSIBLE;
                  eliminated.push([r, c]);
                }
              }
            }
            if (eliminated.length > 0) {
              techniquesUsedSet.add('T4');
              stepCounter++;
              steps.push({
                stepNumber: stepCounter,
                technique: 'T4',
                description: `${k} rows (${subset.map((x) => x + 1).join(', ')}) confined to ${k} regions; cleared other cells in those regions.`,
                affectedCells: eliminated,
                action: 'mark_impossible',
              });
              progress = true;
              break;
            }
          }
        }
      }
    }
    if (progress) continue;

    if (unplacedCols.length >= 2) {
      for (let k = 2; k <= Math.min(3, unplacedCols.length - 1); k++) {
        if (progress) break;
        const colSubsets = getSubsets(unplacedCols, k);
        for (const subset of colSubsets) {
          const regsWithCandidates = new Set<number>();
          for (const c of subset) {
            for (let r = 0; r < size; r++) {
              if (grid[r][c] === CELL_POSSIBLE && regions[r][c] >= 0) {
                regsWithCandidates.add(regions[r][c]);
              }
            }
          }
          if (regsWithCandidates.size === k) {
            const colSet = new Set(subset);
            const eliminated: [number, number][] = [];
            for (let c = 0; c < size; c++) {
              if (colSet.has(c)) continue;
              for (let r = 0; r < size; r++) {
                if (grid[r][c] === CELL_POSSIBLE && regsWithCandidates.has(regions[r][c])) {
                  grid[r][c] = CELL_IMPOSSIBLE;
                  eliminated.push([r, c]);
                }
              }
            }
            if (eliminated.length > 0) {
              techniquesUsedSet.add('T4');
              stepCounter++;
              steps.push({
                stepNumber: stepCounter,
                technique: 'T4',
                description: `${k} columns (${subset.map((x) => x + 1).join(', ')}) confined to ${k} regions; cleared other cells in those regions.`,
                affectedCells: eliminated,
                action: 'mark_impossible',
              });
              progress = true;
              break;
            }
          }
        }
      }
    }
    if (progress) continue;

    // No technique made progress (strictly no T5 trial-and-error/backtracking)
    break;
  }

  const solved = placedCount === size;
  const techniquesList = Array.from(techniquesUsedSet);

  let difficulty: Difficulty | 'unsolvable' = 'unsolvable';
  if (solved) {
    if (techniquesUsedSet.has('T4')) {
      difficulty = 'hard';
    } else if (techniquesUsedSet.has('T3')) {
      difficulty = 'medium';
    } else {
      difficulty = 'easy'; // T0–T2 only
    }
  }

  return {
    solved,
    difficulty,
    techniquesUsed: techniquesList,
    steps,
    placedPets,
    reasonIfFailed: solved
      ? undefined
      : `Logic solver stalled after placing ${placedCount}/${size} pets. Guessing required.`,
  };
}
