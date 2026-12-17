import { getDefaultSkinForMode, SKINS } from './skins';
import { GameMode, GameSettings, SaveData, SkinId } from './types';

export const SAVE_KEY = 'csm_save_v1';

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultSave(): SaveData {
  return {
    coins: 150,
    currentLevelByMode: {
      liquid: 1,
      ball: 1,
      nut: 1,
      ring: 1,
    },
    starsByLevel: {
      liquid: {},
      ball: {},
      nut: {},
      ring: {},
    },
    unlockedSkins: [
      'liquid_crystal',
      'ball_candy',
      'nut_chrome',
      'ring_pastel',
    ],
    selectedSkinByMode: {
      liquid: 'liquid_crystal',
      ball: 'ball_candy',
      nut: 'nut_chrome',
      ring: 'ring_pastel',
    },
    settings: {
      sound: true,
      music: false, // OFF by default per specification
      haptics: true,
      colorblind: false,
    },
    lastDailyRewardDate: null,
    dailyStreak: 0,
  };
}

function isValidModeLevel(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 1 ? Math.floor(val) : 1;
}

export function loadSaveData(): SaveData {
  const fallback = createDefaultSave();
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SaveData> | null;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const modes: GameMode[] = ['liquid', 'ball', 'nut', 'ring'];
    const currentLevelByMode = { ...fallback.currentLevelByMode };
    const starsByLevel = { ...fallback.starsByLevel };
    const selectedSkinByMode = { ...fallback.selectedSkinByMode };

    for (const m of modes) {
      if (parsed.currentLevelByMode && m in parsed.currentLevelByMode) {
        currentLevelByMode[m] = isValidModeLevel(parsed.currentLevelByMode[m]);
      }
      if (parsed.starsByLevel && parsed.starsByLevel[m] && typeof parsed.starsByLevel[m] === 'object') {
        const cleanStars: Record<number, number> = {};
        for (const [lvl, stars] of Object.entries(parsed.starsByLevel[m])) {
          const lvlNum = Number(lvl);
          const starNum = Number(stars);
          if (Number.isFinite(lvlNum) && lvlNum >= 1 && starNum >= 1 && starNum <= 3) {
            cleanStars[lvlNum] = starNum;
          }
        }
        starsByLevel[m] = cleanStars;
      }
      const candidateSkin = parsed.selectedSkinByMode?.[m];
      if (candidateSkin && candidateSkin in SKINS && SKINS[candidateSkin as SkinId].mode === m) {
        selectedSkinByMode[m] = candidateSkin as SkinId;
      } else {
        selectedSkinByMode[m] = getDefaultSkinForMode(m);
      }
    }

    const validUnlocked = new Set<SkinId>(fallback.unlockedSkins);
    if (Array.isArray(parsed.unlockedSkins)) {
      for (const s of parsed.unlockedSkins) {
        if (typeof s === 'string' && s in SKINS) {
          validUnlocked.add(s as SkinId);
        }
      }
    }

    // Ensure selected skins are always unlocked
    for (const m of modes) {
      if (!validUnlocked.has(selectedSkinByMode[m])) {
        selectedSkinByMode[m] = getDefaultSkinForMode(m);
      }
    }

    const settings: GameSettings = {
      sound: typeof parsed.settings?.sound === 'boolean' ? parsed.settings.sound : true,
      music: typeof parsed.settings?.music === 'boolean' ? parsed.settings.music : false,
      haptics: typeof parsed.settings?.haptics === 'boolean' ? parsed.settings.haptics : true,
      colorblind: typeof parsed.settings?.colorblind === 'boolean' ? parsed.settings.colorblind : false,
    };

    return {
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) && parsed.coins >= 0
        ? Math.floor(parsed.coins)
        : fallback.coins,
      currentLevelByMode,
      starsByLevel,
      unlockedSkins: Array.from(validUnlocked),
      selectedSkinByMode,
      settings,
      lastDailyRewardDate:
        typeof parsed.lastDailyRewardDate === 'string' ? parsed.lastDailyRewardDate : null,
      dailyStreak:
        typeof parsed.dailyStreak === 'number' && Number.isFinite(parsed.dailyStreak) && parsed.dailyStreak >= 0
          ? Math.floor(parsed.dailyStreak)
          : 0,
    };
  } catch {
    return fallback;
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota or privacy mode fallback: fail silently without crashing
  }
}
