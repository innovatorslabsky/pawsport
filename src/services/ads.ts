/**
 * Ads Architecture & Adapter Service for Web Portal Distribution.
 * All ad requests route through this interface.
 * Currently uses NoAdsAdapter (no-op, immediately resolves).
 * Ready for future web portal / CrazyGames integration without external network calls.
 */

import { addAdLog, recordMidgameAdCompleted } from '../ads/adManager.ts';

export interface AdsAdapter {
  /**
   * Request and display a rewarded video ad.
   * Resolves true if reward should be granted, false otherwise.
   */
  showRewarded(reason?: string): Promise<boolean>;

  /**
   * Request and display an interstitial (midgame) ad.
   * Resolves when ad is closed or dismissed.
   */
  showInterstitial(reason?: string): Promise<void>;

  /**
   * Mount/display a banner ad inside container element with given ID.
   */
  showBanner(id: string): Promise<void>;

  /**
   * Unmount/clear banner ad container with given ID.
   */
  removeBanner(id: string): Promise<void>;
}

/**
 * No-Op Ads Adapter.
 * All operations resolve immediately with no external SDKs or network calls,
 * while logging calls into the developer ad log for verification.
 */
export class NoAdsAdapter implements AdsAdapter {
  async showRewarded(reason: string = 'rewarded'): Promise<boolean> {
    addAdLog('rewarded', reason, 'NoAdsAdapter: reward granted (no-op)');
    return true;
  }

  async showInterstitial(reason: string = 'midgame'): Promise<void> {
    addAdLog('interstitial', reason, 'NoAdsAdapter: midgame dismissed (no-op)');
    recordMidgameAdCompleted();
    return;
  }

  async showBanner(_id: string): Promise<void> {
    return;
  }

  async removeBanner(_id: string): Promise<void> {
    return;
  }
}

// Active Ads Service instance used throughout the app
export const adsService: AdsAdapter = new NoAdsAdapter();
