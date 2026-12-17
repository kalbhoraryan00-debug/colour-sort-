export type RewardType = 'extra_tube' | 'hint' | 'undo' | 'double_coins' | 'daily_bonus' | 'unlock_skin';

interface AndroidAdsInterface {
  showInterstitial?: () => void;
  showRewardedAd?: (rewardType: string) => void;
  isRewardedReady?: () => boolean;
  isBannerVisible?: () => boolean;
  getBannerHeightPx?: () => number;
}

declare global {
  interface Window {
    AndroidAds?: AndroidAdsInterface;
    AdMobBridge?: AndroidAdsInterface;
    onAdRewarded?: (rewardType?: string) => void;
    onAdFailed?: (reason?: string) => void;
    onAdClosed?: () => void;
  }
}

function getNativeBridge(): AndroidAdsInterface | null {
  if (typeof window === 'undefined') return null;
  return window.AndroidAds ?? window.AdMobBridge ?? null;
}

export function isNativeAdsBridgeAvailable(): boolean {
  const bridge = getNativeBridge();
  return Boolean(bridge && typeof bridge.showRewardedAd === 'function');
}

export function getBannerInsetPx(): number {
  const bridge = getNativeBridge();
  if (!bridge) return 0;
  try {
    if (typeof bridge.isBannerVisible === 'function' && !bridge.isBannerVisible()) {
      return 0;
    }
    if (typeof bridge.getBannerHeightPx === 'function') {
      const px = bridge.getBannerHeightPx();
      return Number.isFinite(px) && px > 0 ? Math.min(120, px) : 0;
    }
  } catch {
    return 0;
  }
  return 0;
}

export function notifyLevelCompletedForInterstitial(levelsCompletedInSession: number): void {
  // Show interstitial cleanly between levels (every 3 levels) when running inside Android WebView
  if (levelsCompletedInSession > 0 && levelsCompletedInSession % 3 === 0) {
    const bridge = getNativeBridge();
    try {
      bridge?.showInterstitial?.();
    } catch {
      // Ignore bridge error
    }
  }
}

/**
 * Triggers a native Android AdMob rewarded ad if running inside WebView.
 * Returns 'native_started' when handled by native callback, or 'simulate' in web browser preview.
 */
export function triggerNativeRewardedAd(
  rewardType: RewardType,
  onSuccess: () => void,
  onFail: () => void
): 'native' | 'simulate' {
  const bridge = getNativeBridge();
  if (!bridge || typeof bridge.showRewardedAd !== 'function') {
    return 'simulate';
  }

  let settled = false;
  const cleanup = () => {
    window.onAdRewarded = undefined;
    window.onAdFailed = undefined;
    window.onAdClosed = undefined;
  };

  const timeoutId = window.setTimeout(() => {
    if (!settled) {
      settled = true;
      cleanup();
      onFail();
    }
  }, 45000);

  window.onAdRewarded = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timeoutId);
    cleanup();
    onSuccess();
  };

  window.onAdFailed = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timeoutId);
    cleanup();
    onFail();
  };

  window.onAdClosed = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timeoutId);
    cleanup();
    onFail();
  };

  try {
    bridge.showRewardedAd(rewardType);
    return 'native';
  } catch {
    window.clearTimeout(timeoutId);
    cleanup();
    return 'simulate';
  }
}
