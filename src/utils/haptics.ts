let hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

function vibrate(pattern: number | number[]): void {
  if (!hapticsEnabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore vibration errors in unsupported environments
  }
}

export const haptics = {
  pick: () => vibrate(12),
  drop: () => vibrate(18),
  complete: () => vibrate(24),
  win: () => vibrate([20, 35, 28]),
  invalid: () => vibrate([12, 24, 12]),
};
