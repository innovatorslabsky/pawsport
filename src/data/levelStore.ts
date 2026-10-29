/**
 * Pawsport Unified Persistence Store ("pawsport.v1").
 * Handles campaign levels, country progression, passport stamps,
 * daily puzzles with streaks, in-progress boards, game settings,
 * safe data migration, and local analytics.
 *
 * All localStorage operations are wrapped in try/catch with in-memory fallback.
 */

import levelsData from './levels.json';
import { Species } from '../engine/types.ts';
import { CellState } from '../engine/hintEngine.ts';

export type CountryId =
  | 'uk'
  | 'us'
  | 'japan'
  | 'vietnam'
  | 'france'
  | 'germany'
  | 'south-korea'
  | 'thailand';

export const BASE_COUNTRIES: CountryId[] = ['uk', 'us', 'japan', 'vietnam'];
export const NEW_COUNTRIES: CountryId[] = ['france', 'germany', 'south-korea', 'thailand'];
export const ALL_COUNTRIES: CountryId[] = [...BASE_COUNTRIES, ...NEW_COUNTRIES];

export interface CampaignLevel {
  id: number;
  size: number;
  seed: number;
  difficulty: 'easy' | 'medium' | 'hard';
  regions: number[][];
  species: Species[];
  breeds?: string[];
  bones: [number, number][];
  solution: [number, number][];
}

export const CAMPAIGN_LEVELS: CampaignLevel[] = levelsData as CampaignLevel[];
export const TOTAL_LEVELS = CAMPAIGN_LEVELS.length;

export function getCampaignLevel(levelId: number): CampaignLevel {
  const found = CAMPAIGN_LEVELS.find((lvl) => lvl.id === levelId);
  return found || CAMPAIGN_LEVELS[0];
}

export interface LevelStats {
  completed: boolean;
  stars: number;
  bestTimeSeconds?: number;
}

export interface InProgressBoardData {
  levelId: number;
  isDaily?: boolean;
  board: CellState[][];
  hearts: number;
  mistakes: number;
  elapsedSeconds: number;
}

export interface PassportStampData {
  stamped: boolean;
  gold: boolean;
}

export interface DailyResultData {
  date: string;
  timeSeconds: number;
  mistakes: number;
  heartsLeft: number;
}

export interface DailyProgressData {
  lastDailyDate?: string; // YYYY-MM-DD
  streak: number;
  lastCompletedResult?: DailyResultData;
}

export interface GameSettings {
  autoMarkX: boolean;
  haptics: boolean;
  sound: boolean;
  language: 'en' | 'vi';
}

export interface LevelAnalyticsRecord {
  starts: number;
  wins: number;
  losses: number;
  hintsUsed: number;
  totalTimeSeconds: number;
}

export interface PawsportSaveData {
  version: 1;
  startingCountry: CountryId;
  countryOrder: CountryId[];
  levelStats: Record<number, LevelStats>;
  currentLevelId: number;
  inProgressBoard?: InProgressBoardData | null;
  passportStamps: Record<CountryId, PassportStampData>;
  daily: DailyProgressData;
  dailyHints: {
    date: string;
    hintsUsed: number;
  };
  settings: GameSettings;
  analytics: Record<number, LevelAnalyticsRecord>;
}

export const STORAGE_KEY = 'pawsport.v1';
export const HINTS_PER_DAY = 3;

/**
 * Default starting country is United Kingdom ('uk', the first country).
 */
export function detectDefaultCountry(): CountryId {
  return 'uk';
}

/**
 * Compute the 8 country sequence:
 * 8 stops in order: United Kingdom, United States, Japan, Vietnam, France, Germany, South Korea, Thailand.
 * If starting country is set before level 1, it appears first among the base countries.
 */
export function getCountryOrder(startingCountry: CountryId = 'uk'): CountryId[] {
  if (BASE_COUNTRIES.includes(startingCountry)) {
    const first4 = [startingCountry, ...BASE_COUNTRIES.filter((c) => c !== startingCountry)];
    return [...first4, ...NEW_COUNTRIES];
  }
  const others = ALL_COUNTRIES.filter((c) => c !== startingCountry);
  return [startingCountry, ...others];
}

/**
 * Build default initial state.
 */
function createDefaultSaveData(): PawsportSaveData {
  const defaultCountry = detectDefaultCountry();
  const order = getCountryOrder(defaultCountry);
  const today = new Date().toISOString().slice(0, 10);

  return {
    version: 1,
    startingCountry: defaultCountry,
    countryOrder: order,
    levelStats: {},
    currentLevelId: 1,
    inProgressBoard: null,
    passportStamps: {
      uk: { stamped: false, gold: false },
      us: { stamped: false, gold: false },
      japan: { stamped: false, gold: false },
      vietnam: { stamped: false, gold: false },
      france: { stamped: false, gold: false },
      germany: { stamped: false, gold: false },
      'south-korea': { stamped: false, gold: false },
      thailand: { stamped: false, gold: false },
    },
    daily: {
      streak: 0,
    },
    dailyHints: {
      date: today,
      hintsUsed: 0,
    },
    settings: {
      autoMarkX: false,
      haptics: true,
      sound: true,
      language: navigator.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en',
    },
    analytics: {},
  };
}

// In-memory fallback in case localStorage is disabled
let memoryStore: PawsportSaveData | null = null;

/**
 * Migrate legacy data from "lanternCats.v1", "pawzzle", or older keys.
 */
function migrateLegacyStorage(target: PawsportSaveData): boolean {
  let changed = false;

  try {
    // 1. lanternCats.v1
    const lantern = localStorage.getItem('lanternCats.v1');
    if (lantern) {
      try {
        const parsed = JSON.parse(lantern);
        if (parsed.levelStats) {
          Object.assign(target.levelStats, parsed.levelStats);
          changed = true;
        } else if (Array.isArray(parsed.completedLevels)) {
          for (const lvl of parsed.completedLevels) {
            target.levelStats[lvl] = { completed: true, stars: 3 };
          }
          changed = true;
        }
      } catch {}
      localStorage.removeItem('lanternCats.v1');
    }

    // 2. pawzzle
    const pawzzle = localStorage.getItem('pawzzle');
    if (pawzzle) {
      try {
        const parsed = JSON.parse(pawzzle);
        if (parsed.levelStats) {
          Object.assign(target.levelStats, parsed.levelStats);
          changed = true;
        } else if (Array.isArray(parsed.completed)) {
          for (const lvl of parsed.completed) {
            target.levelStats[lvl] = { completed: true, stars: 3 };
          }
          changed = true;
        }
      } catch {}
      localStorage.removeItem('pawzzle');
    }

    // 3. pawsport_level_stats (previous intermediate key)
    const oldLevelStats = localStorage.getItem('pawsport_level_stats');
    if (oldLevelStats) {
      try {
        const parsed = JSON.parse(oldLevelStats);
        for (const [k, v] of Object.entries(parsed)) {
          const num = Number(k);
          if (num > 0) {
            target.levelStats[num] = v as LevelStats;
            changed = true;
          }
        }
      } catch {}
      localStorage.removeItem('pawsport_level_stats');
    }

    // 4. pawsport_current_level
    const oldCurrentLvl = localStorage.getItem('pawsport_current_level');
    if (oldCurrentLvl) {
      const num = Number(oldCurrentLvl);
      if (num >= 1 && num <= TOTAL_LEVELS) {
        target.currentLevelId = num;
        changed = true;
      }
      localStorage.removeItem('pawsport_current_level');
    }

    // 5. pawsport_settings
    const oldSettings = localStorage.getItem('pawsport_settings');
    if (oldSettings) {
      try {
        const parsed = JSON.parse(oldSettings);
        if (typeof parsed.autoMarkX === 'boolean') target.settings.autoMarkX = parsed.autoMarkX;
        if (typeof parsed.haptics === 'boolean') target.settings.haptics = parsed.haptics;
      } catch {}
      localStorage.removeItem('pawsport_settings');
    }
  } catch {}

  return changed;
}

/**
 * Load Pawsport save data.
 */
export function getPawsportData(): PawsportSaveData {
  if (memoryStore) return memoryStore;

  let data = createDefaultSaveData();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        data = {
          ...data,
          ...parsed,
          settings: { ...data.settings, ...(parsed.settings || {}) },
          daily: { ...data.daily, ...(parsed.daily || {}) },
          dailyHints: { ...data.dailyHints, ...(parsed.dailyHints || {}) },
          passportStamps: { ...data.passportStamps, ...(parsed.passportStamps || {}) },
          levelStats: parsed.levelStats || {},
          analytics: parsed.analytics || {},
        };
        // Default autoMarkX is false unless explicitly set by the user via Settings
        const hasExplicitAutoMark = localStorage.getItem('pawsport_automark_customized') === 'true';
        if (!hasExplicitAutoMark) {
          data.settings.autoMarkX = false;
        }

        // If zero levels are completed and the player hasn't manually picked a starting country, default to UK
        const hasCompletedAny = Object.values(data.levelStats || {}).some((s) => !!s?.completed);
        const hasCustomStartingCountry =
          localStorage.getItem('pawsport_starting_country_customized') === 'true';
        if (!hasCompletedAny && !hasCustomStartingCountry) {
          data.startingCountry = 'uk';
        }

        // Ensure country order is consistent and includes all 8 stops
        const computedOrder = getCountryOrder(data.startingCountry);
        data.countryOrder = computedOrder;
      }
    } else {
      // First load: check migration
      const didMigrate = migrateLegacyStorage(data);
      if (didMigrate) {
        savePawsportData(data);
      } else {
        localStorage.removeItem('pawsport_intro_seen_1');
      }
    }
  } catch {
    // ignore, fallback to default
  }

  // Update passport stamps dynamically
  updatePassportStamps(data);
  memoryStore = data;
  return data;
}

/**
 * Save Pawsport save data safely.
 */
export function savePawsportData(data: PawsportSaveData): void {
  updatePassportStamps(data);
  memoryStore = data;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage unavailable, memoryStore retains it
  }
}

/**
 * Recalculate passport stamps for all countries based on level progress and country order.
 */
function updatePassportStamps(data: PawsportSaveData): void {
  const order = getCountryOrder(data.startingCountry);
  data.countryOrder = order;

  for (let blockIndex = 0; blockIndex < order.length; blockIndex++) {
    const country = order[blockIndex];
    const startLvl = blockIndex * 25 + 1;
    const endLvl = (blockIndex + 1) * 25;

    let completedCount = 0;
    let starsCount = 0;

    for (let lvl = startLvl; lvl <= endLvl; lvl++) {
      const stat = data.levelStats[lvl];
      if (stat && stat.completed) {
        completedCount++;
        starsCount += stat.stars || 0;
      }
    }

    const isStamped = completedCount === 25;
    const isGold = isStamped && starsCount === 75;

    data.passportStamps[country] = {
      stamped: isStamped,
      gold: isGold,
    };
  }
}

/**
 * Get country for a specific campaign level (1–200).
 * Levels 1–25: 1st country
 * Levels 26–50: 2nd country
 * ...
 * Levels 176–200: 8th country
 */
export function getCountryForLevel(levelId: number): CountryId {
  const data = getPawsportData();
  const maxBlock = Math.max(0, data.countryOrder.length - 1);
  const blockIndex = Math.min(maxBlock, Math.max(0, Math.floor((levelId - 1) / 25)));
  return data.countryOrder[blockIndex] || data.startingCountry;
}

/**
 * Get progress stats for a given country.
 */
export function getCountryStats(country: CountryId): {
  country: CountryId;
  orderIndex: number;
  levelStart: number;
  levelEnd: number;
  completedLevels: number;
  totalStars: number;
  maxStars: number;
  isCompleted: boolean;
  isGold: boolean;
  isLocked: boolean;
} {
  const data = getPawsportData();
  const orderIndex = data.countryOrder.indexOf(country);
  const levelStart = orderIndex * 25 + 1;
  const levelEnd = (orderIndex + 1) * 25;

  let completedLevels = 0;
  let totalStars = 0;

  for (let lvl = levelStart; lvl <= levelEnd; lvl++) {
    const stat = data.levelStats[lvl];
    if (stat && stat.completed) {
      completedLevels++;
      totalStars += stat.stars || 0;
    }
  }

  const isCompleted = completedLevels === 25;
  const isGold = isCompleted && totalStars === 75;

  // A country is locked if the previous country has not been completed yet (Stop 0 is never locked)
  let isLocked = false;
  if (orderIndex > 0) {
    const prevCountry = data.countryOrder[orderIndex - 1];
    const prevStats = getCountryStats(prevCountry);
    isLocked = !prevStats.isCompleted;
  }

  return {
    country,
    orderIndex,
    levelStart,
    levelEnd,
    completedLevels,
    totalStars,
    maxStars: 75,
    isCompleted,
    isGold,
    isLocked,
  };
}

/**
 * Check if any saved gameplay progress exists (at least one completed campaign level or daily puzzle).
 * Used to distinguish first launch (straight into Tutorial + Level 1) from returning players (start on World Map).
 */
export function hasAnySavedProgress(): boolean {
  const data = getPawsportData();
  const hasCompletedLevel = Object.values(data.levelStats || {}).some((s) => !!s?.completed);
  const hasDailyProgress = !!data.daily?.lastDailyDate || (data.daily?.streak || 0) > 0;
  return hasCompletedLevel || hasDailyProgress;
}

/**
 * Check if the player is allowed to change their starting country (while zero levels are completed).
 */
export function canChangeStartingCountry(): boolean {
  const data = getPawsportData();
  const hasCompletedLevel = Object.values(data.levelStats || {}).some((s) => !!s?.completed);
  return !hasCompletedLevel;
}

/**
 * Change starting country (only permitted before level 1 is completed).
 */
export function setStartingCountry(newCountry: CountryId): boolean {
  if (!canChangeStartingCountry()) return false;
  const data = getPawsportData();
  data.startingCountry = newCountry;
  data.countryOrder = getCountryOrder(newCountry);
  try {
    localStorage.setItem('pawsport_starting_country_customized', 'true');
  } catch {}
  savePawsportData(data);
  return true;
}

/**
 * Find next unfinished level.
 */
export function getNextUnfinishedLevelId(): number {
  const data = getPawsportData();
  for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl++) {
    if (!data.levelStats[lvl]?.completed) {
      return lvl;
    }
  }
  return 1;
}

// -------------------------------------------------------------
// Daily Puzzle & Streak Management
// -------------------------------------------------------------

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateString(): string {
  const yesterday = new Date(Date.now() - 86400000);
  const y = yesterday.getFullYear();
  const m = String(yesterday.getMonth() + 1).padStart(2, '0');
  const d = String(yesterday.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailySeed(dateStr: string = getTodayDateString()): number {
  const clean = dateStr.replace(/-/g, '');
  return Number(clean);
}

/**
 * Daily theme rotation through all 8 countries by day.
 * Calibrated so 2026-10-13 rotates to Japan ('japan'), matching specification.
 */
export function getDailyCountryId(dateStr: string = getTodayDateString()): CountryId {
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetDate = new Date(y, m - 1, d);
  const refDate = new Date(2026, 9, 13); // 2026-10-13
  const daysDiff = Math.round((targetDate.getTime() - refDate.getTime()) / 86400000);

  // Rotation cycle across all 8 countries where index 0 is 'japan' on 2026-10-13
  const rotation: CountryId[] = [
    'japan',
    'vietnam',
    'france',
    'germany',
    'south-korea',
    'thailand',
    'uk',
    'us',
  ];
  const index = ((daysDiff % 8) + 8) % 8;
  return rotation[index];
}

/**
 * Get current daily streak. Streak resets to 0 if a day was missed.
 */
export function getDailyStreak(): number {
  const data = getPawsportData();
  const lastDate = data.daily.lastDailyDate;
  if (!lastDate) return 0;

  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  if (lastDate === today || lastDate === yesterday) {
    return data.daily.streak || 0;
  }
  // Missed a day
  return 0;
}

/**
 * Record completion of today's daily puzzle.
 */
export function recordDailyCompletion(
  timeSeconds: number,
  mistakes: number,
  heartsLeft: number
): { streak: number } {
  const data = getPawsportData();
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  const lastDate = data.daily.lastDailyDate;

  let nextStreak = data.daily.streak || 0;

  if (lastDate === today) {
    // Already counted today
  } else if (lastDate === yesterday) {
    nextStreak = nextStreak + 1;
  } else {
    nextStreak = 1; // Restart streak
  }

  data.daily.lastDailyDate = today;
  data.daily.streak = nextStreak;
  data.daily.lastCompletedResult = {
    date: today,
    timeSeconds,
    mistakes,
    heartsLeft,
  };

  savePawsportData(data);
  return { streak: nextStreak };
}

// -------------------------------------------------------------
// In-Progress Board Storage
// -------------------------------------------------------------

export function getInProgressBoard(): InProgressBoardData | null {
  const data = getPawsportData();
  return data.inProgressBoard || null;
}

export function saveInProgressBoard(boardData: InProgressBoardData): void {
  const data = getPawsportData();
  data.inProgressBoard = boardData;
  savePawsportData(data);
}

export function clearInProgressBoard(): void {
  const data = getPawsportData();
  data.inProgressBoard = null;
  savePawsportData(data);
}

// -------------------------------------------------------------
// Daily Hints Management
// -------------------------------------------------------------

export function getRemainingDailyHints(): number {
  const data = getPawsportData();
  const today = getTodayDateString();
  if (data.dailyHints.date !== today) {
    data.dailyHints = { date: today, hintsUsed: 0 };
    savePawsportData(data);
    return HINTS_PER_DAY;
  }
  return Math.max(0, HINTS_PER_DAY - (data.dailyHints.hintsUsed || 0));
}

export function useDailyHint(): number {
  const data = getPawsportData();
  const today = getTodayDateString();
  if (data.dailyHints.date !== today) {
    data.dailyHints = { date: today, hintsUsed: 0 };
  }
  data.dailyHints.hintsUsed = (data.dailyHints.hintsUsed || 0) + 1;
  savePawsportData(data);
  return Math.max(0, HINTS_PER_DAY - data.dailyHints.hintsUsed);
}

// -------------------------------------------------------------
// Settings Management
// -------------------------------------------------------------

export function loadGameSettings(): GameSettings {
  const data = getPawsportData();
  return data.settings;
}

export function saveGameSettings(settings: GameSettings): void {
  const data = getPawsportData();
  data.settings = { ...data.settings, ...settings };
  try {
    localStorage.setItem('pawsport_automark_customized', 'true');
  } catch {}
  savePawsportData(data);
}

// -------------------------------------------------------------
// Level Progress & Stats
// -------------------------------------------------------------

export function getLevelStatsMap(): Record<number, LevelStats> {
  const data = getPawsportData();
  return data.levelStats;
}

export function saveLevelStat(levelId: number, stars: number, timeSeconds: number): void {
  const data = getPawsportData();
  const existing = data.levelStats[levelId];
  data.levelStats[levelId] = {
    completed: true,
    stars: Math.max(stars, existing?.stars || 0),
    bestTimeSeconds: existing?.bestTimeSeconds
      ? Math.min(existing.bestTimeSeconds, timeSeconds)
      : timeSeconds,
  };
  savePawsportData(data);
}

export function getLastPlayedLevelId(): number {
  const data = getPawsportData();
  return data.currentLevelId || 1;
}

export function saveLastPlayedLevelId(levelId: number): void {
  const data = getPawsportData();
  data.currentLevelId = levelId;
  savePawsportData(data);
}

// -------------------------------------------------------------
// Local Analytics
// -------------------------------------------------------------

export function recordLevelStart(levelId: number): void {
  const data = getPawsportData();
  if (!data.analytics[levelId]) {
    data.analytics[levelId] = { starts: 0, wins: 0, losses: 0, hintsUsed: 0, totalTimeSeconds: 0 };
  }
  data.analytics[levelId].starts += 1;
  savePawsportData(data);
}

export function recordLevelWin(levelId: number, timeSeconds: number): void {
  const data = getPawsportData();
  if (!data.analytics[levelId]) {
    data.analytics[levelId] = { starts: 1, wins: 0, losses: 0, hintsUsed: 0, totalTimeSeconds: 0 };
  }
  data.analytics[levelId].wins += 1;
  data.analytics[levelId].totalTimeSeconds += timeSeconds;
  savePawsportData(data);
}

export function recordLevelLoss(levelId: number, timeSeconds: number): void {
  const data = getPawsportData();
  if (!data.analytics[levelId]) {
    data.analytics[levelId] = { starts: 1, wins: 0, losses: 0, hintsUsed: 0, totalTimeSeconds: 0 };
  }
  data.analytics[levelId].losses += 1;
  data.analytics[levelId].totalTimeSeconds += timeSeconds;
  savePawsportData(data);
}

export function recordLevelHint(levelId: number): void {
  const data = getPawsportData();
  if (!data.analytics[levelId]) {
    data.analytics[levelId] = { starts: 1, wins: 0, losses: 0, hintsUsed: 0, totalTimeSeconds: 0 };
  }
  data.analytics[levelId].hintsUsed += 1;
  savePawsportData(data);
}

export function getAllLevelAnalytics(): Record<number, LevelAnalyticsRecord> {
  const data = getPawsportData();
  return data.analytics;
}

export function clearAnalytics(): void {
  const data = getPawsportData();
  data.analytics = {};
  savePawsportData(data);
}

export function seedSampleAnalytics(): void {
  const data = getPawsportData();
  // Seed sample gameplay analytics across 100 levels to easily test /#/dev
  for (let i = 1; i <= 100; i++) {
    const isHard = i % 15 === 0 || i === 42 || i === 87;
    const starts = Math.floor(10 + (i * 7) % 30);
    const losses = isHard ? Math.floor(starts * 0.45) : Math.floor(starts * 0.1);
    const wins = Math.max(1, starts - losses);
    const hints = isHard ? Math.floor(starts * 0.7) : Math.floor(starts * 0.2);
    const avgTime = isHard ? 180 + (i * 5) % 120 : 60 + (i * 3) % 60;

    data.analytics[i] = {
      starts,
      wins,
      losses,
      hintsUsed: hints,
      totalTimeSeconds: avgTime * (wins + losses),
    };
  }
  savePawsportData(data);
}

// -------------------------------------------------------------
// Reset Progress
// -------------------------------------------------------------

export function resetAllProgress(): void {
  const defaultCountry = detectDefaultCountry();
  const order = getCountryOrder(defaultCountry);
  const today = getTodayDateString();

  const fresh: PawsportSaveData = {
    version: 1,
    startingCountry: defaultCountry,
    countryOrder: order,
    levelStats: {},
    currentLevelId: 1,
    inProgressBoard: null,
    passportStamps: {
      uk: { stamped: false, gold: false },
      us: { stamped: false, gold: false },
      japan: { stamped: false, gold: false },
      vietnam: { stamped: false, gold: false },
      france: { stamped: false, gold: false },
      germany: { stamped: false, gold: false },
      'south-korea': { stamped: false, gold: false },
      thailand: { stamped: false, gold: false },
    },
    daily: {
      streak: 0,
    },
    dailyHints: {
      date: today,
      hintsUsed: 0,
    },
    settings: {
      autoMarkX: false,
      haptics: true,
      sound: true,
      language: 'en',
    },
    analytics: {},
  };

  memoryStore = fresh;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    localStorage.removeItem('pawsport_automark_customized');
    localStorage.removeItem('pawsport_starting_country_customized');
    localStorage.removeItem('pawsport_intro_seen_1');
    localStorage.removeItem('pawsport_intro_seen_11');
    localStorage.removeItem('pawsport_intro_seen_19');
    // Clear legacy keys too
    localStorage.removeItem('lanternCats.v1');
    localStorage.removeItem('pawzzle');
    localStorage.removeItem('pawsport_level_stats');
    localStorage.removeItem('pawsport_current_level');
  } catch {}
}
