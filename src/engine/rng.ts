/**
 * Seeded Pseudo-Random Number Generator using Mulberry32.
 * Ensures the exact same seed always produces the exact same sequence of values.
 */

export class Mulberry32 {
  private state: number;

  constructor(seed: number) {
    // 32-bit unsigned integer initialization
    this.state = seed >>> 0;
    // Warm up the state to eliminate any 0-bit artifacts
    this.next();
  }

  /**
   * Returns a float in [0, 1)
   */
  next(): number {
    let t = (this.state += 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Returns an integer in [min, max] inclusive
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  /**
   * Fisher-Yates array shuffle in place using this PRNG
   */
  shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const temp = array[i];
      array[i] = array[j];
      array[j] = temp;
    }
    return array;
  }

  /**
   * Pick a random item from array
   */
  pick<T>(array: T[]): T {
    const idx = Math.floor(this.next() * array.length);
    return array[idx];
  }
}

export function createRNG(seed: number): Mulberry32 {
  return new Mulberry32(seed);
}
