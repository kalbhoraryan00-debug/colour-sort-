export type GameMode = 'liquid' | 'ball' | 'nut' | 'ring';

export type SkinId =
  | 'liquid_crystal'
  | 'liquid_neon'
  | 'ball_candy'
  | 'ball_marble'
  | 'nut_chrome'
  | 'nut_gold'
  | 'ring_pastel'
  | 'ring_tropic';

export type ContainerState = number[];

export interface ColorSwatch {
  name: string;
  base: string;
  light: string;
  dark: string;
  glow: string;
  symbol: string;
}

export interface SkinDefinition {
  id: SkinId;
  mode: GameMode;
  name: string;
  subtitle: string;
  unlockCost: number;
  isDark: boolean;
  bgGradient: string;
  cardSurface: string;
  accentColor: string;
  accentText: string;
  containerStroke: string;
  containerFill: string;
  palette: ColorSwatch[];
}

export interface ModeMeta {
  id: GameMode;
  title: string;
  shortTitle: string;
  ruleHint: string;
  multiUnitMove: boolean;
  badgeGradient: string;
}

export interface GameSettings {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  colorblind: boolean;
}

export interface SaveData {
  coins: number;
  currentLevelByMode: Record<GameMode, number>;
  starsByLevel: Record<GameMode, Record<number, number>>;
  unlockedSkins: SkinId[];
  selectedSkinByMode: Record<GameMode, SkinId>;
  settings: GameSettings;
  lastDailyRewardDate: string | null;
  dailyStreak: number;
}

export interface MoveRecord {
  from: number;
  to: number;
  color: number;
  count: number;
}

export interface ActiveTransfer {
  id: number;
  fromIndex: number;
  toIndex: number;
  color: number;
  count: number;
  mode: GameMode;
  fromRect: { left: number; top: number; width: number; height: number };
  toRect: { left: number; top: number; width: number; height: number };
  fromFillBefore: number;
  toFillBefore: number;
}
