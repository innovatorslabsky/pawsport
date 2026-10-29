/**
 * Types for Pawsport Logic Puzzle Engine with 3 Pet Species and Bones.
 */

export type Species = 'cat' | 'dog' | 'rabbit';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type DifficultyFilter = Difficulty | 'any';

export type TechniqueId = 'T0' | 'T1' | 'T2' | 'T3' | 'T4' | 'T5';

export interface LogicStep {
  stepNumber: number;
  technique: TechniqueId;
  description: string;
  affectedCells: [number, number][]; // [row, col]
  action: 'place_pet' | 'mark_impossible';
}

export interface LogicSolveResult {
  solved: boolean;
  difficulty: Difficulty | 'unsolvable';
  techniquesUsed: TechniqueId[];
  steps: LogicStep[];
  placedPets: [number, number][]; // all pets placed during deduction
  reasonIfFailed?: string;
}

export interface UniqueSolveResult {
  count: number; // 0, 1, or 2 (stops early at 2)
  solutions: [number, number][][]; // each solution is array of [row, col] coordinates
  exploredNodes: number;
}

export interface LevelData {
  id: number;
  size: number;
  seed: number;
  difficulty: Difficulty;
  regions: number[][]; // size x size grid with region IDs 0..N-1, or -1 for bone cells
  species: Species[]; // species assigned to each region 0..N-1
  bones: [number, number][]; // list of [row, col] bone positions (never belong to a region)
  solution: [number, number][]; // [row, col] coordinates for each pet in rows 0..size-1
  generationTimeMs: number;
  decoyBones?: number;
  techniquesUsed?: TechniqueId[];
  stepCount?: number;
  warning?: string; // red warning if fails uniqueness or logic
}

export interface ExportLevelData {
  id: number;
  size: number;
  seed: number;
  difficulty: Difficulty;
  regions: number[][];
  species: Species[];
  bones: [number, number][];
  solution: [number, number][];
}

export interface GeneratorOptions {
  size: number; // 5 to 9
  seed: number;
  speciesMix?: Species[]; // e.g. ["cat"], ["cat", "dog"], ["cat", "dog", "rabbit"]
  targetDifficulty?: DifficultyFilter;
  decoyBones?: number; // 0 to 2
  timeoutMs?: number; // default 2000ms
}

export interface CheckResult {
  id: number;
  seed: number;
  size: number;
  speciesMix: Species[];
  difficulty: Difficulty | 'unsolvable';
  passed: boolean;
  failureReason?: string;
  timeMs: number;
  uniqueCount: number;
  logicSolved: boolean;
  rulesSatisfied: boolean;
}

export interface SelfChecksSummary {
  total: number;
  passed: number;
  failed: number;
  durationMs: number;
  results: CheckResult[];
}
