/**
 * Ad Configuration parameters.
 * Defines placement rules, level thresholds, and cooldowns.
 */

export const noMidgameBeforeLevel = 5;
export const firstSessionCooldownSec = 180;
export const laterSessionCooldownSec = 150;

export const adConfig = {
  noMidgameBeforeLevel,
  firstSessionCooldownSec,
  laterSessionCooldownSec,
} as const;

export type AdConfig = typeof adConfig;
