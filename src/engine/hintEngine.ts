import { Species, TechniqueId } from './types';

export type CellState = 'empty' | 'x' | 'pet';

export interface SmartHint {
  cell: [number, number];
  action: 'place' | 'remove' | 'eliminate';
  reasonKey: string;
  reasonParams?: Record<string, string | number>;
  explanation: {
    en: string;
    vi: string;
  };
  technique?: TechniqueId;
}

export interface BoardConflictResult {
  conflictingCells: Set<string>;
  conflictReasons: { en: string; vi: string }[];
}

export interface CompletedUnitsResult {
  completedRows: Set<number>;
  completedCols: Set<number>;
  completedRegions: Set<number>;
  conflictingCells: Set<string>;
  primaryConflictReason: { en: string; vi: string } | null;
}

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

const SPECIES_EN: Record<Species, string> = {
  cat: 'cat',
  dog: 'dog',
  rabbit: 'rabbit',
};

const SPECIES_VI: Record<Species, string> = {
  cat: 'mèo',
  dog: 'cún',
  rabbit: 'thỏ',
};

const SPECIES_VI_CAP: Record<Species, string> = {
  cat: 'Mèo',
  dog: 'Cún',
  rabbit: 'Thỏ',
};

/**
 * Evaluates all currently placed pets on the board and returns every cell
 * involved in an immediate rule violation (row count > 1, col count > 1,
 * region count > 1, cat touching another pet, rabbit knight-move from another pet,
 * or dog not orthogonally adjacent to a bone).
 */
export function computeBoardConflicts(
  size: number,
  regions: number[][],
  species: Species[],
  bones: [number, number][],
  board: CellState[][]
): BoardConflictResult {
  const conflictingCells = new Set<string>();
  const conflictReasons: { en: string; vi: string }[] = [];

  const placedPets: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r]?.[c] === 'pet') {
        placedPets.push([r, c]);
      }
    }
  }

  if (placedPets.length === 0) {
    return { conflictingCells, conflictReasons };
  }

  const boneSet = new Set<string>(bones.map(([br, bc]) => `${br},${bc}`));

  // 1. Check row counts
  for (let r = 0; r < size; r++) {
    const inRow = placedPets.filter(([pr]) => pr === r);
    if (inRow.length > 1) {
      for (const [pr, pc] of inRow) conflictingCells.add(`${pr},${pc}`);
      conflictReasons.push({
        en: `Rule conflict: Row ${r + 1} has ${inRow.length} pets — only 1 pet is allowed per row.`,
        vi: `Vi phạm luật: Hàng ${r + 1} có ${inRow.length} thú cưng — mỗi hàng chỉ được đặt 1 thú cưng.`,
      });
    }
  }

  // 2. Check column counts
  for (let c = 0; c < size; c++) {
    const inCol = placedPets.filter(([, pc]) => pc === c);
    if (inCol.length > 1) {
      for (const [pr, pc] of inCol) conflictingCells.add(`${pr},${pc}`);
      conflictReasons.push({
        en: `Rule conflict: Column ${c + 1} has ${inCol.length} pets — only 1 pet is allowed per column.`,
        vi: `Vi phạm luật: Cột ${c + 1} có ${inCol.length} thú cưng — mỗi cột chỉ được đặt 1 thú cưng.`,
      });
    }
  }

  // 3. Check region counts
  const byRegion = new Map<number, [number, number][]>();
  for (const [pr, pc] of placedPets) {
    const reg = regions[pr]?.[pc] ?? -1;
    if (reg >= 0) {
      const list = byRegion.get(reg) ?? [];
      list.push([pr, pc]);
      byRegion.set(reg, list);
    }
  }
  for (const [, list] of byRegion.entries()) {
    if (list.length > 1) {
      for (const [pr, pc] of list) conflictingCells.add(`${pr},${pc}`);
      conflictReasons.push({
        en: `Rule conflict: This color region has ${list.length} pets — only 1 pet is allowed per region.`,
        vi: `Vi phạm luật: Vùng màu này có ${list.length} thú cưng — mỗi vùng chỉ được đặt 1 thú cưng.`,
      });
    }
  }

  // 4. Check pairwise pet interactions (Cat 8-neighbor no-touching, Rabbit knight's move)
  for (let i = 0; i < placedPets.length; i++) {
    const [r1, c1] = placedPets[i];
    const reg1 = regions[r1]?.[c1] ?? -1;
    const spec1: Species = reg1 >= 0 ? species[reg1] : 'cat';

    // Dog rule: must be orthogonally adjacent to a bone
    if (spec1 === 'dog') {
      let hasOrthoBone = false;
      for (const [dr, dc] of ORTHO_DIRS) {
        if (boneSet.has(`${r1 + dr},${c1 + dc}`)) {
          hasOrthoBone = true;
          break;
        }
      }
      if (!hasOrthoBone) {
        conflictingCells.add(`${r1},${c1}`);
        conflictReasons.push({
          en: `Rule conflict: The dog at R${r1 + 1}C${c1 + 1} must be orthogonally next to a bone.`,
          vi: `Vi phạm luật: Cún tại H${r1 + 1}C${c1 + 1} phải đứng ngay cạnh (ngang/dọc) một khúc xương.`,
        });
      }
    }

    for (let j = i + 1; j < placedPets.length; j++) {
      const [r2, c2] = placedPets[j];
      const reg2 = regions[r2]?.[c2] ?? -1;
      const spec2: Species = reg2 >= 0 ? species[reg2] : 'cat';

      const dr = Math.abs(r1 - r2);
      const dc = Math.abs(c1 - c2);

      // Cat rule: no touching (even diagonally)
      if ((spec1 === 'cat' || spec2 === 'cat') && dr <= 1 && dc <= 1) {
        conflictingCells.add(`${r1},${c1}`);
        conflictingCells.add(`${r2},${c2}`);
        conflictReasons.push({
          en: `Rule conflict: Pets at R${r1 + 1}C${c1 + 1} and R${r2 + 1}C${c2 + 1} are touching — cats cannot touch any pet, even diagonally.`,
          vi: `Vi phạm luật: Thú cưng tại H${r1 + 1}C${c1 + 1} và H${r2 + 1}C${c2 + 1} đứng cạnh nhau — mèo không được chạm thú cưng khác kể cả ô chéo.`,
        });
      }

      // Rabbit rule: no knight's move
      if (
        (spec1 === 'rabbit' || spec2 === 'rabbit') &&
        ((dr === 1 && dc === 2) || (dr === 2 && dc === 1))
      ) {
        conflictingCells.add(`${r1},${c1}`);
        conflictingCells.add(`${r2},${c2}`);
        conflictReasons.push({
          en: `Rule conflict: Pets at R${r1 + 1}C${c1 + 1} and R${r2 + 1}C${c2 + 1} are a knight's move apart — rabbits block L-shaped jumps.`,
          vi: `Vi phạm luật: Thú cưng tại H${r1 + 1}C${c1 + 1} và H${r2 + 1}C${c2 + 1} cách nhau bước nhảy chữ L của thỏ.`,
        });
      }
    }
  }

  return { conflictingCells, conflictReasons };
}

/**
 * Computes which rows, columns, and regions have their required pet placed
 * without any rule conflicts, plus active conflict details.
 */
export function computeCompletedUnits(
  size: number,
  regions: number[][],
  species: Species[],
  bones: [number, number][],
  board: CellState[][]
): CompletedUnitsResult {
  const { conflictingCells, conflictReasons } = computeBoardConflicts(
    size,
    regions,
    species,
    bones,
    board
  );

  const completedRows = new Set<number>();
  const completedCols = new Set<number>();
  const completedRegions = new Set<number>();

  // Rows
  for (let r = 0; r < size; r++) {
    const petsInRow: [number, number][] = [];
    for (let c = 0; c < size; c++) {
      if (board[r]?.[c] === 'pet') petsInRow.push([r, c]);
    }
    if (petsInRow.length === 1) {
      const [pr, pc] = petsInRow[0];
      if (!conflictingCells.has(`${pr},${pc}`)) {
        completedRows.add(r);
      }
    }
  }

  // Columns
  for (let c = 0; c < size; c++) {
    const petsInCol: [number, number][] = [];
    for (let r = 0; r < size; r++) {
      if (board[r]?.[c] === 'pet') petsInCol.push([r, c]);
    }
    if (petsInCol.length === 1) {
      const [pr, pc] = petsInCol[0];
      if (!conflictingCells.has(`${pr},${pc}`)) {
        completedCols.add(c);
      }
    }
  }

  // Regions
  const regionPets = new Map<number, [number, number][]>();
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r]?.[c] === 'pet') {
        const reg = regions[r]?.[c] ?? -1;
        if (reg >= 0) {
          const list = regionPets.get(reg) ?? [];
          list.push([r, c]);
          regionPets.set(reg, list);
        }
      }
    }
  }
  for (const [reg, list] of regionPets.entries()) {
    if (list.length === 1) {
      const [pr, pc] = list[0];
      if (!conflictingCells.has(`${pr},${pc}`)) {
        completedRegions.add(reg);
      }
    }
  }

  return {
    completedRows,
    completedCols,
    completedRegions,
    conflictingCells,
    primaryConflictReason: conflictReasons[0] ?? null,
  };
}

interface EliminationCause {
  type: 'bone' | 'no_bone' | 'player_x' | 'same_row' | 'same_col' | 'same_reg' | 'cat_touch' | 'rabbit_knight' | 't3_region_line' | 't4_subset';
  sourcePet?: [number, number];
  sourceSpecies?: Species;
  detailEn?: string;
  detailVi?: string;
}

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

export type HintResult = SmartHint;

export function formatHintExplanation(hint: SmartHint, lang: 'en' | 'vi' = 'en'): string {
  return lang === 'vi' ? hint.explanation.vi : hint.explanation.en;
}

/**
 * Generates a pedagogical, step-by-step logical hint from the current board state
 * using pure constraint propagation (T0–T4) without auto-placing the pet.
 * Returns the next logically forced cell and a 1-line plain-language reason in EN & VI.
 */
export function getNextHint(
  size: number,
  regions: number[][],
  species: Species[],
  bones: [number, number][],
  boardOrSolution: CellState[][] | [number, number][],
  solutionOrBoard: [number, number][] | CellState[][]
): SmartHint | null {
  const isFifthBoard =
    Array.isArray(boardOrSolution) &&
    Array.isArray(boardOrSolution[0]) &&
    typeof boardOrSolution[0][0] === 'string';

  const board = (isFifthBoard ? boardOrSolution : solutionOrBoard) as CellState[][];
  const solution = (isFifthBoard ? solutionOrBoard : boardOrSolution) as [number, number][];

  const solSet = new Set(solution.map(([r, c]) => `${r},${c}`));
  const boneSet = new Set(bones.map(([r, c]) => `${r},${c}`));

  // 1. First check if the player has an active rule conflict on the board
  const conflicts = computeBoardConflicts(size, regions, species, bones, board);
  if (conflicts.conflictingCells.size > 0) {
    // Prefer highlighting a conflicting pet that is not in the unique solution
    for (const key of conflicts.conflictingCells) {
      const [r, c] = key.split(',').map(Number);
      if (!solSet.has(key)) {
        const reason = conflicts.conflictReasons[0] ?? {
          en: `The pet at R${r + 1}C${c + 1} conflicts with another placed pet — tap it to remove.`,
          vi: `Thú cưng tại H${r + 1}C${c + 1} đang xung đột luật với thú cưng khác — chạm để gỡ ra.`,
        };
        return {
          cell: [r, c],
          action: 'remove',
          reasonKey: 'hintReasonWrongPet',
          reasonParams: { row: r + 1, col: c + 1 },
          explanation: reason,
        };
      }
    }
  }

  // 2. Check if the player placed a pet on a cell that isn't part of the unique solution
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 'pet' && !solSet.has(`${r},${c}`)) {
        return {
          cell: [r, c],
          action: 'remove',
          reasonKey: 'hintReasonWrongPet',
          reasonParams: { row: r + 1, col: c + 1 },
          explanation: {
            en: `Placing a pet at R${r + 1}C${c + 1} blocks another region from getting its pet — remove it first.`,
            vi: `Đặt thú cưng tại H${r + 1}C${c + 1} khiến một vùng khác hết ô hợp lệ — hãy gỡ ô này trước.`,
          },
        };
      }
    }
  }

  // 3. Run pure constraint propagation (T0 -> T1/T2 -> T3 -> T4) from currently placed valid pets
  const CELL_POSSIBLE = 0;
  const CELL_PET = 1;
  const CELL_IMPOSSIBLE = 2;

  const grid: number[][] = Array.from({ length: size }, () =>
    new Array(size).fill(CELL_POSSIBLE)
  );
  const causes: (EliminationCause | null)[][] = Array.from({ length: size }, () =>
    new Array(size).fill(null)
  );

  const rowHasPet = new Array<boolean>(size).fill(false);
  const colHasPet = new Array<boolean>(size).fill(false);
  const regHasPet = new Array<boolean>(size).fill(false);

  // Mark bones
  for (const [br, bc] of bones) {
    grid[br][bc] = CELL_IMPOSSIBLE;
    causes[br][bc] = { type: 'bone' };
  }

  // Precompute orthogonal bone map for Dog rule (T0)
  const hasOrthoBone = Array.from({ length: size }, () => new Uint8Array(size));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (boneSet.has(`${r},${c}`)) continue;
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && boneSet.has(`${nr},${nc}`)) {
          hasOrthoBone[r][c] = 1;
          break;
        }
      }
    }
  }

  // T0: Dog cells without orthogonal bone
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (boneSet.has(`${r},${c}`)) continue;
      const reg = regions[r][c];
      if (reg >= 0 && species[reg] === 'dog' && !hasOrthoBone[r][c]) {
        grid[r][c] = CELL_IMPOSSIBLE;
        causes[r][c] = {
          type: 'no_bone',
          detailEn: 'dogs must sit orthogonally next to a bone',
          detailVi: 'cún phải đứng ngay cạnh một khúc xương',
        };
      }
    }
  }

  function applyT2FromPet(petR: number, petC: number, isAlreadyOnBoard: boolean) {
    const petReg = regions[petR][petC];
    const petSpec = species[petReg];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (r === petR && c === petC) continue;
        if (grid[r][c] !== CELL_POSSIBLE) continue;

        const dr = Math.abs(r - petR);
        const dc = Math.abs(c - petC);
        const isNeighbor = dr <= 1 && dc <= 1;
        const isKnight = (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
        const targetReg = regions[r][c];
        const targetSpec = targetReg >= 0 ? species[targetReg] : null;

        if ((petSpec === 'cat' || targetSpec === 'cat') && isNeighbor) {
          grid[r][c] = CELL_IMPOSSIBLE;
          causes[r][c] = {
            type: 'cat_touch',
            sourcePet: [petR, petC],
            sourceSpecies: 'cat',
            detailEn: isAlreadyOnBoard
              ? `adjacent cells are blocked by the cat in Row ${petR + 1} (R${petR + 1}C${petC + 1})`
              : `adjacent cells are blocked by the cat at R${petR + 1}C${petC + 1}`,
            detailVi: isAlreadyOnBoard
              ? `các ô cạnh bên bị chặn bởi mèo ở Hàng ${petR + 1} (H${petR + 1}C${petC + 1})`
              : `các ô cạnh bên bị chặn bởi mèo tại H${petR + 1}C${petC + 1}`,
          };
        } else if ((petSpec === 'rabbit' || targetSpec === 'rabbit') && isKnight) {
          grid[r][c] = CELL_IMPOSSIBLE;
          causes[r][c] = {
            type: 'rabbit_knight',
            sourcePet: [petR, petC],
            sourceSpecies: 'rabbit',
            detailEn: `knight-move cells are blocked by the rabbit at R${petR + 1}C${petC + 1}`,
            detailVi: `các ô bước nhảy chữ L bị chặn bởi thỏ tại H${petR + 1}C${petC + 1}`,
          };
        } else if (r === petR) {
          grid[r][c] = CELL_IMPOSSIBLE;
          causes[r][c] = {
            type: 'same_row',
            sourcePet: [petR, petC],
            sourceSpecies: petSpec,
          };
        } else if (c === petC) {
          grid[r][c] = CELL_IMPOSSIBLE;
          causes[r][c] = {
            type: 'same_col',
            sourcePet: [petR, petC],
            sourceSpecies: petSpec,
          };
        } else if (targetReg === petReg) {
          grid[r][c] = CELL_IMPOSSIBLE;
          causes[r][c] = {
            type: 'same_reg',
            sourcePet: [petR, petC],
            sourceSpecies: petSpec,
          };
        }
      }
    }
  }

  // Apply already-placed valid pets on the player's board
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 'pet') {
        const reg = regions[r][c];
        grid[r][c] = CELL_PET;
        rowHasPet[r] = true;
        colHasPet[c] = true;
        if (reg >= 0) regHasPet[reg] = true;
        applyT2FromPet(r, c, true);
      }
    }
  }

  // Also respect valid 'x' marks placed by the player (that are not solution cells)
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 'x' && grid[r][c] === CELL_POSSIBLE && !solSet.has(`${r},${c}`)) {
        grid[r][c] = CELL_IMPOSSIBLE;
        causes[r][c] = { type: 'player_x' };
      }
    }
  }

  // Helper to build a rich 1-line explanation when (petR, petC) is the sole candidate in a unit
  function buildSingleHint(
    unitType: 'region' | 'row' | 'col',
    petR: number,
    petC: number
  ): SmartHint {
    const reg = regions[petR][petC];
    const spec = species[reg] ?? 'cat';
    const specEn = SPECIES_EN[spec];
    const specVi = SPECIES_VI[spec];
    const specViCap = SPECIES_VI_CAP[spec];

    // Collect causes of eliminated peers in this unit
    const peerCauses: EliminationCause[] = [];
    let totalUnitCells = 0;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inUnit =
          unitType === 'row'
            ? r === petR
            : unitType === 'col'
            ? c === petC
            : regions[r][c] === reg;
        if (!inUnit) continue;
        totalUnitCells++;
        if (r === petR && c === petC) continue;
        if (causes[r][c]) peerCauses.push(causes[r][c]!);
      }
    }

    const catCause = peerCauses.find((c) => c.type === 'cat_touch');
    const rabbitCause = peerCauses.find((c) => c.type === 'rabbit_knight');
    const boneCause = peerCauses.find((c) => c.type === 'no_bone');
    const t3Cause = peerCauses.find((c) => c.type === 't3_region_line');
    const t4Cause = peerCauses.find((c) => c.type === 't4_subset');

    if (unitType === 'region' && totalUnitCells === 1) {
      return {
        cell: [petR, petC],
        action: 'place',
        reasonKey: 'hintReasonSingleCellRegion',
        reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
        technique: 'T1',
        explanation: {
          en: `This 1-cell region has only one spot — its ${specEn} must go at R${petR + 1}C${petC + 1}.`,
          vi: `Vùng 1 ô này chỉ có duy nhất một vị trí — ${specVi} phải đặt tại H${petR + 1}C${petC + 1}.`,
        },
      };
    }

    if (boneCause && spec === 'dog') {
      return {
        cell: [petR, petC],
        action: 'place',
        reasonKey: 'hintReasonDogOnlyBone',
        reasonParams: { row: petR + 1, col: petC + 1 },
        technique: 'T0',
        explanation: {
          en: `This dog region has only one valid cell next to a bone at R${petR + 1}C${petC + 1}.`,
          vi: `Vùng cún này chỉ còn một ô hợp lệ nằm cạnh xương tại H${petR + 1}C${petC + 1}.`,
        },
      };
    }

    if (t3Cause && t3Cause.detailEn && t3Cause.detailVi) {
      const unitLabelEn =
        unitType === 'row'
          ? `Row ${petR + 1}`
          : unitType === 'col'
          ? `Column ${petC + 1}`
          : `This ${specEn} region`;
      const unitLabelVi =
        unitType === 'row'
          ? `Hàng ${petR + 1}`
          : unitType === 'col'
          ? `Cột ${petC + 1}`
          : `Vùng ${specVi} này`;
      return {
        cell: [petR, petC],
        action: 'place',
        reasonKey: unitType === 'row' ? 'hintReasonLastInRow' : unitType === 'col' ? 'hintReasonLastInCol' : 'hintReasonLastInRegion',
        reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
        technique: 'T3',
        explanation: {
          en: `${unitLabelEn} has only R${petR + 1}C${petC + 1} left — ${t3Cause.detailEn}.`,
          vi: `${unitLabelVi} chỉ còn ô H${petR + 1}C${petC + 1} — ${t3Cause.detailVi}.`,
        },
      };
    }

    if (t4Cause && t4Cause.detailEn && t4Cause.detailVi) {
      const unitLabelEn =
        unitType === 'row'
          ? `Row ${petR + 1}`
          : unitType === 'col'
          ? `Column ${petC + 1}`
          : `This ${specEn} region`;
      const unitLabelVi =
        unitType === 'row'
          ? `Hàng ${petR + 1}`
          : unitType === 'col'
          ? `Cột ${petC + 1}`
          : `Vùng ${specVi} này`;
      return {
        cell: [petR, petC],
        action: 'place',
        reasonKey: unitType === 'row' ? 'hintReasonLastInRow' : unitType === 'col' ? 'hintReasonLastInCol' : 'hintReasonLastInRegion',
        reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
        technique: 'T4',
        explanation: {
          en: `${unitLabelEn} has only R${petR + 1}C${petC + 1} left — ${t4Cause.detailEn}.`,
          vi: `${unitLabelVi} chỉ còn ô H${petR + 1}C${petC + 1} — ${t4Cause.detailVi}.`,
        },
      };
    }

    if (catCause && catCause.detailEn && catCause.detailVi) {
      if (unitType === 'region') {
        return {
          cell: [petR, petC],
          action: 'place',
          reasonKey: 'hintReasonLastInRegion',
          reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
          technique: 'T2',
          explanation: {
            en: `This region's ${specEn} must go at R${petR + 1}C${petC + 1} — ${catCause.detailEn}.`,
            vi: `${specViCap} của vùng này phải ở H${petR + 1}C${petC + 1} — ${catCause.detailVi}.`,
          },
        };
      }
      if (unitType === 'row') {
        return {
          cell: [petR, petC],
          action: 'place',
          reasonKey: 'hintReasonLastInRow',
          reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
          technique: 'T2',
          explanation: {
            en: `Row ${petR + 1} has only one valid cell left at R${petR + 1}C${petC + 1} — ${catCause.detailEn}.`,
            vi: `Hàng ${petR + 1} chỉ còn một ô hợp lệ tại H${petR + 1}C${petC + 1} — ${catCause.detailVi}.`,
          },
        };
      }
      return {
        cell: [petR, petC],
        action: 'place',
        reasonKey: 'hintReasonLastInCol',
        reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
        technique: 'T2',
        explanation: {
          en: `Column ${petC + 1} has only one valid cell left at R${petR + 1}C${petC + 1} — ${catCause.detailEn}.`,
          vi: `Cột ${petC + 1} chỉ còn một ô hợp lệ tại H${petR + 1}C${petC + 1} — ${catCause.detailVi}.`,
        },
      };
    }

    if (rabbitCause && rabbitCause.detailEn && rabbitCause.detailVi) {
      return {
        cell: [petR, petC],
        action: 'place',
        reasonKey: unitType === 'row' ? 'hintReasonLastInRow' : unitType === 'col' ? 'hintReasonLastInCol' : 'hintReasonLastInRegion',
        reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
        technique: 'T2',
        explanation: {
          en: `R${petR + 1}C${petC + 1} is the only valid spot left — ${rabbitCause.detailEn}.`,
          vi: `H${petR + 1}C${petC + 1} là ô hợp lệ duy nhất còn lại — ${rabbitCause.detailVi}.`,
        },
      };
    }

    if (unitType === 'row') {
      return {
        cell: [petR, petC],
        action: 'place',
        reasonKey: 'hintReasonLastInRow',
        reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
        technique: 'T1',
        explanation: {
          en: `Row ${petR + 1} has only one valid cell left at R${petR + 1}C${petC + 1}.`,
          vi: `Hàng ${petR + 1} chỉ còn duy nhất một ô hợp lệ tại H${petR + 1}C${petC + 1}.`,
        },
      };
    }

    if (unitType === 'col') {
      return {
        cell: [petR, petC],
        action: 'place',
        reasonKey: 'hintReasonLastInCol',
        reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
        technique: 'T1',
        explanation: {
          en: `Column ${petC + 1} has only one valid cell left at R${petR + 1}C${petC + 1}.`,
          vi: `Cột ${petC + 1} chỉ còn duy nhất một ô hợp lệ tại H${petR + 1}C${petC + 1}.`,
        },
      };
    }

    return {
      cell: [petR, petC],
      action: 'place',
      reasonKey: 'hintReasonLastInRegion',
      reasonParams: { species: specEn, row: petR + 1, col: petC + 1 },
      technique: 'T1',
      explanation: {
        en: `This ${specEn} region has only one valid cell left at R${petR + 1}C${petC + 1} — other cells are blocked by placed pets.`,
        vi: `Vùng ${specVi} này chỉ còn một ô hợp lệ tại H${petR + 1}C${petC + 1} — các ô khác đã bị chặn.`,
      },
    };
  }

  // Constraint propagation loop to find the first unplaced pet that is logically forced
  for (let iter = 0; iter < 200; iter++) {
    let progress = false;

    // --- T1: Check Regions first (often most visual), then Rows, then Columns ---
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
        if (board[petR][petC] !== 'pet') {
          return buildSingleHint('region', petR, petC);
        }
      }
    }

    for (let r = 0; r < size; r++) {
      if (rowHasPet[r]) continue;
      const candidates: [number, number][] = [];
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === CELL_POSSIBLE) candidates.push([r, c]);
      }
      if (candidates.length === 1) {
        const [petR, petC] = candidates[0];
        if (board[petR][petC] !== 'pet') {
          return buildSingleHint('row', petR, petC);
        }
      }
    }

    for (let c = 0; c < size; c++) {
      if (colHasPet[c]) continue;
      const candidates: [number, number][] = [];
      for (let r = 0; r < size; r++) {
        if (grid[r][c] === CELL_POSSIBLE) candidates.push([r, c]);
      }
      if (candidates.length === 1) {
        const [petR, petC] = candidates[0];
        if (board[petR][petC] !== 'pet') {
          return buildSingleHint('col', petR, petC);
        }
      }
    }

    // --- T3: Region-Line Interactions ---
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
      if (regCandidates.every(([r]) => r === firstRow)) {
        let count = 0;
        for (let c = 0; c < size; c++) {
          if (grid[firstRow][c] === CELL_POSSIBLE && regions[firstRow][c] !== reg) {
            grid[firstRow][c] = CELL_IMPOSSIBLE;
            causes[firstRow][c] = {
              type: 't3_region_line',
              detailEn: `Row ${firstRow + 1} is claimed by another region`,
              detailVi: `Hàng ${firstRow + 1} đã thuộc về một vùng khác`,
            };
            count++;
          }
        }
        if (count > 0) {
          progress = true;
          break;
        }
      }

      const firstCol = regCandidates[0][1];
      if (regCandidates.every(([, c]) => c === firstCol)) {
        let count = 0;
        for (let r = 0; r < size; r++) {
          if (grid[r][firstCol] === CELL_POSSIBLE && regions[r][firstCol] !== reg) {
            grid[r][firstCol] = CELL_IMPOSSIBLE;
            causes[r][firstCol] = {
              type: 't3_region_line',
              detailEn: `Column ${firstCol + 1} is claimed by another region`,
              detailVi: `Cột ${firstCol + 1} đã thuộc về một vùng khác`,
            };
            count++;
          }
        }
        if (count > 0) {
          progress = true;
          break;
        }
      }
    }
    if (progress) continue;

    // Dual T3: Row/Col confined to a single region
    for (let r = 0; r < size; r++) {
      if (rowHasPet[r]) continue;
      const rowCandidates: [number, number][] = [];
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === CELL_POSSIBLE) rowCandidates.push([r, c]);
      }
      if (rowCandidates.length <= 1) continue;
      const firstReg = regions[r][rowCandidates[0][1]];
      if (firstReg >= 0 && rowCandidates.every(([, c]) => regions[r][c] === firstReg)) {
        let count = 0;
        for (let tr = 0; tr < size; tr++) {
          if (tr === r) continue;
          for (let tc = 0; tc < size; tc++) {
            if (regions[tr][tc] === firstReg && grid[tr][tc] === CELL_POSSIBLE) {
              grid[tr][tc] = CELL_IMPOSSIBLE;
              causes[tr][tc] = {
                type: 't3_region_line',
                detailEn: `all valid cells of Row ${r + 1} lie inside this region`,
                detailVi: `mọi ô hợp lệ của Hàng ${r + 1} đều nằm trong vùng này`,
              };
              count++;
            }
          }
        }
        if (count > 0) {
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
      if (firstReg >= 0 && colCandidates.every(([r]) => regions[r][c] === firstReg)) {
        let count = 0;
        for (let tr = 0; tr < size; tr++) {
          for (let tc = 0; tc < size; tc++) {
            if (tc === c) continue;
            if (regions[tr][tc] === firstReg && grid[tr][tc] === CELL_POSSIBLE) {
              grid[tr][tc] = CELL_IMPOSSIBLE;
              causes[tr][tc] = {
                type: 't3_region_line',
                detailEn: `all valid cells of Column ${c + 1} lie inside this region`,
                detailVi: `mọi ô hợp lệ của Cột ${c + 1} đều nằm trong vùng này`,
              };
              count++;
            }
          }
        }
        if (count > 0) {
          progress = true;
          break;
        }
      }
    }
    if (progress) continue;

    // --- T4: Pairs & Triples (K regions in K rows/cols, and dual K rows/cols in K regions) ---
    const unplacedRegions: number[] = [];
    for (let reg = 0; reg < size; reg++) {
      if (!regHasPet[reg]) unplacedRegions.push(reg);
    }

    if (unplacedRegions.length >= 2) {
      for (let k = 2; k <= Math.min(3, unplacedRegions.length - 1); k++) {
        if (progress) break;
        const subsets = getSubsets(unplacedRegions, k);
        for (const subset of subsets) {
          const rowsSet = new Set<number>();
          const colsSet = new Set<number>();
          for (const reg of subset) {
            for (let r = 0; r < size; r++) {
              for (let c = 0; c < size; c++) {
                if (regions[r][c] === reg && grid[r][c] === CELL_POSSIBLE) {
                  rowsSet.add(r);
                  colsSet.add(c);
                }
              }
            }
          }

          if (rowsSet.size === k) {
            const subSet = new Set(subset);
            const rowList = Array.from(rowsSet).map((r) => r + 1).join(' & ');
            let count = 0;
            for (const r of rowsSet) {
              for (let c = 0; c < size; c++) {
                if (grid[r][c] === CELL_POSSIBLE && !subSet.has(regions[r][c])) {
                  grid[r][c] = CELL_IMPOSSIBLE;
                  causes[r][c] = {
                    type: 't4_subset',
                    detailEn: `Rows ${rowList} are locked by ${k} other regions`,
                    detailVi: `Hàng ${rowList} đã bị khóa bởi ${k} vùng khác`,
                  };
                  count++;
                }
              }
            }
            if (count > 0) {
              progress = true;
              break;
            }
          }

          if (colsSet.size === k) {
            const subSet = new Set(subset);
            const colList = Array.from(colsSet).map((c) => c + 1).join(' & ');
            let count = 0;
            for (const c of colsSet) {
              for (let r = 0; r < size; r++) {
                if (grid[r][c] === CELL_POSSIBLE && !subSet.has(regions[r][c])) {
                  grid[r][c] = CELL_IMPOSSIBLE;
                  causes[r][c] = {
                    type: 't4_subset',
                    detailEn: `Columns ${colList} are locked by ${k} other regions`,
                    detailVi: `Cột ${colList} đã bị khóa bởi ${k} vùng khác`,
                  };
                  count++;
                }
              }
            }
            if (count > 0) {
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
        for (const subset of getSubsets(unplacedRows, k)) {
          const regsSet = new Set<number>();
          for (const r of subset) {
            for (let c = 0; c < size; c++) {
              if (grid[r][c] === CELL_POSSIBLE && regions[r][c] >= 0) {
                regsSet.add(regions[r][c]);
              }
            }
          }
          if (regsSet.size === k) {
            const rowSet = new Set(subset);
            const rowList = subset.map((r) => r + 1).join(' & ');
            let count = 0;
            for (let r = 0; r < size; r++) {
              if (rowSet.has(r)) continue;
              for (let c = 0; c < size; c++) {
                if (grid[r][c] === CELL_POSSIBLE && regsSet.has(regions[r][c])) {
                  grid[r][c] = CELL_IMPOSSIBLE;
                  causes[r][c] = {
                    type: 't4_subset',
                    detailEn: `Rows ${rowList} claim the pets for these ${k} regions`,
                    detailVi: `Hàng ${rowList} đã chiếm trọn thú cưng của ${k} vùng này`,
                  };
                  count++;
                }
              }
            }
            if (count > 0) {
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
        for (const subset of getSubsets(unplacedCols, k)) {
          const regsSet = new Set<number>();
          for (const c of subset) {
            for (let r = 0; r < size; r++) {
              if (grid[r][c] === CELL_POSSIBLE && regions[r][c] >= 0) {
                regsSet.add(regions[r][c]);
              }
            }
          }
          if (regsSet.size === k) {
            const colSet = new Set(subset);
            const colList = subset.map((c) => c + 1).join(' & ');
            let count = 0;
            for (let c = 0; c < size; c++) {
              if (colSet.has(c)) continue;
              for (let r = 0; r < size; r++) {
                if (grid[r][c] === CELL_POSSIBLE && regsSet.has(regions[r][c])) {
                  grid[r][c] = CELL_IMPOSSIBLE;
                  causes[r][c] = {
                    type: 't4_subset',
                    detailEn: `Columns ${colList} claim the pets for these ${k} regions`,
                    detailVi: `Cột ${colList} đã chiếm trọn thú cưng của ${k} vùng này`,
                  };
                  count++;
                }
              }
            }
            if (count > 0) {
              progress = true;
              break;
            }
          }
        }
      }
    }
    if (progress) continue;

    break;
  }

  // Fallback (only if player placed an incorrect X on a solution cell):
  for (const [sr, sc] of solution) {
    if (board[sr][sc] === 'x') {
      const reg = regions[sr][sc];
      const specEn = SPECIES_EN[species[reg] ?? 'cat'];
      const specVi = SPECIES_VI[species[reg] ?? 'cat'];
      return {
        cell: [sr, sc],
        action: 'place',
        reasonKey: 'hintReasonClearWrongX',
        reasonParams: { species: specEn, row: sr + 1, col: sc + 1 },
        explanation: {
          en: `R${sr + 1}C${sc + 1} is marked with an X, but Row ${sr + 1}'s ${specEn} actually belongs here.`,
          vi: `Ô H${sr + 1}C${sc + 1} đang bị đánh dấu X nhầm — ${specVi} của Hàng ${sr + 1} phải đặt tại đây.`,
        },
      };
    }
  }

  for (const [sr, sc] of solution) {
    if (board[sr][sc] !== 'pet') {
      return buildSingleHint('row', sr, sc);
    }
  }

  return null;
}
