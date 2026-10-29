/**
 * Ad Manager and Placement Engine.
 * Enforces cooldowns, session tracking, placement constraints, and records ad call logs.
 */

import { adConfig } from './adConfig.ts';

export interface AdLogEntry {
  id: string;
  type: 'interstitial' | 'rewarded';
  reason: string;
  timestamp: number;
  formattedTime: string;
  details?: string;
}

const STORAGE_KEY_LOGS = 'pawsport_ad_logs_v1';
const STORAGE_KEY_TOTAL_SESSIONS = 'pawsport_total_sessions_count';
const STORAGE_KEY_SESSION_INIT = 'pawsport_session_initialized';
const STORAGE_KEY_SESSION_START = 'pawsport_session_start_time';
const STORAGE_KEY_LAST_MIDGAME = 'pawsport_last_midgame_ad_time';
const STORAGE_KEY_OVERRIDE_SESSION = 'pawsport_override_first_session';

type AdLogListener = (logs: AdLogEntry[]) => void;
const listeners: Set<AdLogListener> = new Set();

/**
 * Initialize session state if not already initialized in current window/tab.
 */
export function initAdSession(): void {
  try {
    if (!sessionStorage.getItem(STORAGE_KEY_SESSION_INIT)) {
      sessionStorage.setItem(STORAGE_KEY_SESSION_INIT, 'true');
      sessionStorage.setItem(STORAGE_KEY_SESSION_START, String(Date.now()));

      const previousSessions = Number(localStorage.getItem(STORAGE_KEY_TOTAL_SESSIONS) || '0');
      const currentSessionCount = previousSessions + 1;
      localStorage.setItem(STORAGE_KEY_TOTAL_SESSIONS, String(currentSessionCount));
    }
  } catch (err) {
    console.warn('Ad session initialization storage warning:', err);
  }
}

// Auto-run on load
initAdSession();

/**
 * Check if the player is currently in their first session.
 */
export function isFirstSession(): boolean {
  try {
    const override = sessionStorage.getItem(STORAGE_KEY_OVERRIDE_SESSION);
    if (override === 'true') return true;
    if (override === 'false') return false;

    const total = Number(localStorage.getItem(STORAGE_KEY_TOTAL_SESSIONS) || '1');
    return total <= 1;
  } catch {
    return true;
  }
}

/**
 * For dev testing: force first session or later session.
 */
export function setFirstSessionOverride(value: boolean | null): void {
  try {
    if (value === null) {
      sessionStorage.removeItem(STORAGE_KEY_OVERRIDE_SESSION);
    } else {
      sessionStorage.setItem(STORAGE_KEY_OVERRIDE_SESSION, value ? 'true' : 'false');
    }
    notifyListeners();
  } catch (err) {
    console.warn('Failed to set override:', err);
  }
}

export function getFirstSessionOverride(): boolean | null {
  try {
    const override = sessionStorage.getItem(STORAGE_KEY_OVERRIDE_SESSION);
    if (override === 'true') return true;
    if (override === 'false') return false;
    return null;
  } catch {
    return null;
  }
}

/**
 * Get timestamp (ms) when current session started.
 */
export function getSessionStartTime(): number {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY_SESSION_START);
    if (stored) return Number(stored);
    const now = Date.now();
    sessionStorage.setItem(STORAGE_KEY_SESSION_START, String(now));
    return now;
  } catch {
    return Date.now();
  }
}

/**
 * Get timestamp (ms) of the end of the last midgame ad, or null if none shown yet this session.
 */
export function getLastMidgameAdTime(): number | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY_LAST_MIDGAME);
    return stored ? Number(stored) : null;
  } catch {
    return null;
  }
}

/**
 * Record completion of a midgame ad.
 */
export function recordMidgameAdCompleted(): void {
  try {
    sessionStorage.setItem(STORAGE_KEY_LAST_MIDGAME, String(Date.now()));
    notifyListeners();
  } catch (err) {
    console.warn('Failed to record midgame ad time:', err);
  }
}

/**
 * Reset midgame cooldown for testing.
 */
export function resetMidgameCooldown(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY_LAST_MIDGAME);
    // Set session start time far in the past so cooldown is 0
    sessionStorage.setItem(STORAGE_KEY_SESSION_START, String(Date.now() - 3600000));
    notifyListeners();
  } catch (err) {
    console.warn('Failed to reset cooldown:', err);
  }
}

/**
 * Calculate remaining seconds of midgame cooldown.
 * Cooldown is 180s in first session, 150s in later sessions.
 * Measured from end of last ad (or from session start if none yet).
 */
export function getMidgameCooldownRemainingSec(): number {
  const sessionStart = getSessionStartTime();
  const lastAd = getLastMidgameAdTime();
  const referenceTime = lastAd !== null ? lastAd : sessionStart;
  const elapsedSec = (Date.now() - referenceTime) / 1000;

  const requiredCooldown = isFirstSession()
    ? adConfig.firstSessionCooldownSec
    : adConfig.laterSessionCooldownSec;

  const remaining = Math.ceil(requiredCooldown - elapsedSec);
  return Math.max(0, remaining);
}

/**
 * Determine if a midgame ad may be shown when player presses Next on a win panel.
 * Conditions:
 * 1. Must NOT be daily puzzle (mode !== 'daily').
 * 2. Player must have completed global level 5 (completedLevel >= noMidgameBeforeLevel).
 * 3. Cooldown must have passed (180s for 1st session, 150s for later).
 */
export function canShowMidgameOnNext(completedLevel: number, isDaily: boolean): {
  allowed: boolean;
  reason: string;
} {
  if (isDaily) {
    return {
      allowed: false,
      reason: 'Daily puzzle never triggers midgame ads.',
    };
  }

  if (completedLevel < adConfig.noMidgameBeforeLevel) {
    return {
      allowed: false,
      reason: `Player has not completed global level ${adConfig.noMidgameBeforeLevel} yet (current level ${completedLevel}).`,
    };
  }

  const cooldownRemaining = getMidgameCooldownRemainingSec();
  if (cooldownRemaining > 0) {
    return {
      allowed: false,
      reason: `Midgame cooldown active: ${cooldownRemaining}s remaining (${isFirstSession() ? 'first' : 'later'} session).`,
    };
  }

  return {
    allowed: true,
    reason: `Eligible: Level ${completedLevel} completed, cooldown passed (${isFirstSession() ? 'first' : 'later'} session).`,
  };
}

/**
 * In-memory + sessionStorage Ad Log
 */
function loadLogsFromStorage(): AdLogEntry[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY_LOGS);
    if (!raw) return [];
    return JSON.parse(raw) as AdLogEntry[];
  } catch {
    return [];
  }
}

let inMemoryLogs: AdLogEntry[] = loadLogsFromStorage();

function saveLogsToStorage(): void {
  try {
    sessionStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(inMemoryLogs));
  } catch (err) {
    console.warn('Failed to save ad logs:', err);
  }
}

function notifyListeners(): void {
  listeners.forEach((fn) => {
    try {
      fn([...inMemoryLogs]);
    } catch (e) {
      console.error(e);
    }
  });
}

export function getAdLogs(): AdLogEntry[] {
  return [...inMemoryLogs];
}

export function addAdLog(
  type: 'interstitial' | 'rewarded',
  reason: string,
  details?: string
): AdLogEntry {
  const now = new Date();
  const entry: AdLogEntry = {
    id: `ad_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    type,
    reason,
    timestamp: now.getTime(),
    formattedTime: now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    details,
  };

  inMemoryLogs = [entry, ...inMemoryLogs].slice(0, 100);
  saveLogsToStorage();
  notifyListeners();
  return entry;
}

export function clearAdLogs(): void {
  inMemoryLogs = [];
  try {
    sessionStorage.removeItem(STORAGE_KEY_LOGS);
  } catch {
    // no-op
  }
  notifyListeners();
}

export function subscribeAdLogs(listener: AdLogListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
