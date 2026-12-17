import { GameMode, ModeMeta, SkinDefinition, SkinId } from './types';

export const MODE_ORDER: GameMode[] = ['liquid', 'ball', 'nut', 'ring'];

export const MODE_META: Record<GameMode, ModeMeta> = {
  liquid: {
    id: 'liquid',
    title: 'Liquid Sort',
    shortTitle: 'Liquid',
    ruleHint: 'Pour matching top colors into open flasks',
    multiUnitMove: true,
    badgeGradient: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
  },
  ball: {
    id: 'ball',
    title: 'Ball Sort',
    shortTitle: 'Balls',
    ruleHint: 'Sort glossy spheres into matching tubes',
    multiUnitMove: true,
    badgeGradient: 'linear-gradient(135deg, #f97316 0%, #e11d48 100%)',
  },
  nut: {
    id: 'nut',
    title: 'Nut & Bolt',
    shortTitle: 'Nuts',
    ruleHint: 'Thread matching hex nuts onto steel bolts',
    multiUnitMove: true,
    badgeGradient: 'linear-gradient(135deg, #10b981 0%, #0d9488 100%)',
  },
  ring: {
    id: 'ring',
    title: 'Ring Stack',
    shortTitle: 'Rings',
    ruleHint: 'Stack matching rings onto wooden pegs',
    multiUnitMove: true,
    badgeGradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  },
};

const SYMBOLS = ['●', '▲', '■', '◆', '★', '✚', '✖', '▼', '◈', '⬟'];

const CRYSTAL_PALETTE = [
  { name: 'Crimson', base: '#ef4444', light: '#fca5a5', dark: '#b91c1c', glow: 'rgba(239,68,68,0.45)', symbol: SYMBOLS[0] },
  { name: 'Cobalt', base: '#2563eb', light: '#93c5fd', dark: '#1d4ed8', glow: 'rgba(37,99,235,0.45)', symbol: SYMBOLS[1] },
  { name: 'Emerald', base: '#10b981', light: '#6ee7b7', dark: '#047857', glow: 'rgba(16,185,129,0.45)', symbol: SYMBOLS[2] },
  { name: 'Amber', base: '#f59e0b', light: '#fde68a', dark: '#b45309', glow: 'rgba(245,158,11,0.45)', symbol: SYMBOLS[3] },
  { name: 'Violet', base: '#8b5cf6', light: '#c4b5fd', dark: '#5b21b6', glow: 'rgba(139,92,246,0.45)', symbol: SYMBOLS[4] },
  { name: 'Cyan', base: '#06b6d4', light: '#67e8f9', dark: '#0e7490', glow: 'rgba(6,182,212,0.45)', symbol: SYMBOLS[5] },
  { name: 'Rose', base: '#ec4899', light: '#f9a8d4', dark: '#be185d', glow: 'rgba(236,72,153,0.45)', symbol: SYMBOLS[6] },
  { name: 'Tangerine', base: '#f97316', light: '#fdba74', dark: '#c2410c', glow: 'rgba(249,115,22,0.45)', symbol: SYMBOLS[7] },
  { name: 'Lime', base: '#84cc16', light: '#bef264', dark: '#4d7c0f', glow: 'rgba(132,204,22,0.45)', symbol: SYMBOLS[8] },
  { name: 'Indigo', base: '#4f46e5', light: '#a5b4fc', dark: '#312e81', glow: 'rgba(79,70,229,0.45)', symbol: SYMBOLS[9] },
];

const NEON_PALETTE = [
  { name: 'Laser Coral', base: '#ff3b6b', light: '#ff8da8', dark: '#b3123d', glow: 'rgba(255,59,107,0.6)', symbol: SYMBOLS[0] },
  { name: 'Electric Sky', base: '#00d2ff', light: '#8aeaff', dark: '#007ea8', glow: 'rgba(0,210,255,0.6)', symbol: SYMBOLS[1] },
  { name: 'Toxic Mint', base: '#00f59b', light: '#8affd4', dark: '#009e62', glow: 'rgba(0,245,155,0.6)', symbol: SYMBOLS[2] },
  { name: 'Solar Gold', base: '#ffd000', light: '#ffea7a', dark: '#b88a00', glow: 'rgba(255,208,0,0.6)', symbol: SYMBOLS[3] },
  { name: 'Plasma Plum', base: '#b84dff', light: '#dfa8ff', dark: '#6c1ab3', glow: 'rgba(184,77,255,0.6)', symbol: SYMBOLS[4] },
  { name: 'Flame Orange', base: '#ff6d1f', light: '#ffb288', dark: '#b83e00', glow: 'rgba(255,109,31,0.6)', symbol: SYMBOLS[5] },
  { name: 'Ice Teal', base: '#14f1d9', light: '#8ff9ed', dark: '#0b8c7e', glow: 'rgba(20,241,217,0.6)', symbol: SYMBOLS[6] },
  { name: 'Hyper Berry', base: '#ff2ec4', light: '#ff99e2', dark: '#a80c7d', glow: 'rgba(255,46,196,0.6)', symbol: SYMBOLS[7] },
  { name: 'Volt Chartreuse', base: '#b8ff1a', light: '#dfff96', dark: '#6ca300', glow: 'rgba(184,255,26,0.6)', symbol: SYMBOLS[8] },
  { name: 'Cobalt Glow', base: '#3d7eff', light: '#99bcff', dark: '#1847b3', glow: 'rgba(61,126,255,0.6)', symbol: SYMBOLS[9] },
];

const CANDY_PALETTE = [
  { name: 'Strawberry', base: '#f43f5e', light: '#fda4af', dark: '#be123c', glow: 'rgba(244,63,94,0.45)', symbol: SYMBOLS[0] },
  { name: 'Blueberry', base: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8', glow: 'rgba(59,130,246,0.45)', symbol: SYMBOLS[1] },
  { name: 'Apple', base: '#22c55e', light: '#86efac', dark: '#15803d', glow: 'rgba(34,197,94,0.45)', symbol: SYMBOLS[2] },
  { name: 'Lemon', base: '#eab308', light: '#fef08a', dark: '#a16207', glow: 'rgba(234,179,8,0.45)', symbol: SYMBOLS[3] },
  { name: 'Grape', base: '#a855f7', light: '#d8b4fe', dark: '#7e22ce', glow: 'rgba(168,85,247,0.45)', symbol: SYMBOLS[4] },
  { name: 'Peach', base: '#fb923c', light: '#fed7aa', dark: '#c2410c', glow: 'rgba(251,146,60,0.45)', symbol: SYMBOLS[5] },
  { name: 'Mint', base: '#14b8a6', light: '#99f6e4', dark: '#0f766e', glow: 'rgba(20,184,166,0.45)', symbol: SYMBOLS[6] },
  { name: 'Bubblegum', base: '#ec4899', light: '#fbcfe8', dark: '#9d174d', glow: 'rgba(236,72,153,0.45)', symbol: SYMBOLS[7] },
  { name: 'Cocoa', base: '#92400e', light: '#d97706', dark: '#451a03', glow: 'rgba(146,64,14,0.45)', symbol: SYMBOLS[8] },
  { name: 'Sky', base: '#0ea5e9', light: '#bae6fd', dark: '#0369a1', glow: 'rgba(14,165,233,0.45)', symbol: SYMBOLS[9] },
];

const MARBLE_PALETTE = [
  { name: 'Ruby', base: '#be123c', light: '#fb7185', dark: '#7f1d1d', glow: 'rgba(190,18,60,0.5)', symbol: SYMBOLS[0] },
  { name: 'Sapphire', base: '#1d4ed8', light: '#60a5fa', dark: '#1e3a8a', glow: 'rgba(29,78,216,0.5)', symbol: SYMBOLS[1] },
  { name: 'Jade', base: '#059669', light: '#34d399', dark: '#064e3b', glow: 'rgba(5,150,105,0.5)', symbol: SYMBOLS[2] },
  { name: 'Topaz', base: '#d97706', light: '#fbbf24', dark: '#78350f', glow: 'rgba(217,119,6,0.5)', symbol: SYMBOLS[3] },
  { name: 'Amethyst', base: '#7c3aed', light: '#a78bfa', dark: '#4c1d95', glow: 'rgba(124,58,237,0.5)', symbol: SYMBOLS[4] },
  { name: 'Turquoise', base: '#0891b2', light: '#22d3ee', dark: '#164e63', glow: 'rgba(8,145,178,0.5)', symbol: SYMBOLS[5] },
  { name: 'Rose Quartz', base: '#db2777', light: '#f472b6', dark: '#831843', glow: 'rgba(219,39,119,0.5)', symbol: SYMBOLS[6] },
  { name: 'Onyx', base: '#334155', light: '#94a3b8', dark: '#0f172a', glow: 'rgba(51,65,85,0.5)', symbol: SYMBOLS[7] },
  { name: 'Pearl', base: '#e2e8f0', light: '#ffffff', dark: '#64748b', glow: 'rgba(226,232,240,0.5)', symbol: SYMBOLS[8] },
  { name: 'Copper', base: '#c2410c', light: '#fb923c', dark: '#7c2d12', glow: 'rgba(194,65,12,0.5)', symbol: SYMBOLS[9] },
];

const CHROME_PALETTE = [
  { name: 'Anodized Red', base: '#dc2626', light: '#fca5a5', dark: '#7f1d1d', glow: 'rgba(220,38,38,0.45)', symbol: SYMBOLS[0] },
  { name: 'Cobalt Steel', base: '#2563eb', light: '#93c5fd', dark: '#1e3a8a', glow: 'rgba(37,99,235,0.45)', symbol: SYMBOLS[1] },
  { name: 'Racing Green', base: '#16a34a', light: '#86efac', dark: '#14532d', glow: 'rgba(22,163,74,0.45)', symbol: SYMBOLS[2] },
  { name: 'Hazard Yellow', base: '#eab308', light: '#fde047', dark: '#854d0e', glow: 'rgba(234,179,8,0.45)', symbol: SYMBOLS[3] },
  { name: 'Titanium Violet', base: '#7c3aed', light: '#c4b5fd', dark: '#4c1d95', glow: 'rgba(124,58,237,0.45)', symbol: SYMBOLS[4] },
  { name: 'Safety Orange', base: '#ea580c', light: '#fdba74', dark: '#7c2d12', glow: 'rgba(234,88,12,0.45)', symbol: SYMBOLS[5] },
  { name: 'Machined Teal', base: '#0d9488', light: '#5eead4', dark: '#134e4a', glow: 'rgba(13,148,136,0.45)', symbol: SYMBOLS[6] },
  { name: 'Magenta Alloy', base: '#db2777', light: '#f9a8d4', dark: '#831843', glow: 'rgba(219,39,119,0.45)', symbol: SYMBOLS[7] },
  { name: 'Gunmetal', base: '#475569', light: '#cbd5e1', dark: '#1e293b', glow: 'rgba(71,85,105,0.45)', symbol: SYMBOLS[8] },
  { name: 'Sky Alloy', base: '#0284c7', light: '#7dd3fc', dark: '#0c4a6e', glow: 'rgba(2,132,199,0.45)', symbol: SYMBOLS[9] },
];

const GOLD_PALETTE = [
  { name: 'Burnished Crimson', base: '#e11d48', light: '#fda4af', dark: '#881337', glow: 'rgba(225,29,72,0.55)', symbol: SYMBOLS[0] },
  { name: 'Royal Azure', base: '#0284c7', light: '#7dd3fc', dark: '#075985', glow: 'rgba(2,132,199,0.55)', symbol: SYMBOLS[1] },
  { name: 'Verdigris', base: '#059669', light: '#6ee7b7', dark: '#064e3b', glow: 'rgba(5,150,105,0.55)', symbol: SYMBOLS[2] },
  { name: '24K Gold', base: '#f59e0b', light: '#fde68a', dark: '#92400e', glow: 'rgba(245,158,11,0.55)', symbol: SYMBOLS[3] },
  { name: 'Imperial Violet', base: '#9333ea', light: '#d8b4fe', dark: '#581c87', glow: 'rgba(147,51,234,0.55)', symbol: SYMBOLS[4] },
  { name: 'Bronze Flame', base: '#ea580c', light: '#fed7aa', dark: '#7c2d12', glow: 'rgba(234,88,12,0.55)', symbol: SYMBOLS[5] },
  { name: 'Platinum', base: '#cbd5e1', light: '#f8fafc', dark: '#475569', glow: 'rgba(203,213,225,0.55)', symbol: SYMBOLS[6] },
  { name: 'Orchid Steel', base: '#ec4899', light: '#f9a8d4', dark: '#831843', glow: 'rgba(236,72,153,0.55)', symbol: SYMBOLS[7] },
  { name: 'Olive Brass', base: '#65a30d', light: '#bef264', dark: '#365314', glow: 'rgba(101,163,13,0.55)', symbol: SYMBOLS[8] },
  { name: 'Obsidian', base: '#334155', light: '#64748b', dark: '#020617', glow: 'rgba(51,65,85,0.55)', symbol: SYMBOLS[9] },
];

const PASTEL_PALETTE = [
  { name: 'Coral', base: '#fb7185', light: '#ffe4e6', dark: '#be123c', glow: 'rgba(251,113,133,0.45)', symbol: SYMBOLS[0] },
  { name: 'Periwinkle', base: '#60a5fa', light: '#dbeafe', dark: '#1d4ed8', glow: 'rgba(96,165,250,0.45)', symbol: SYMBOLS[1] },
  { name: 'Sage', base: '#34d399', light: '#d1fae5', dark: '#047857', glow: 'rgba(52,211,153,0.45)', symbol: SYMBOLS[2] },
  { name: 'Buttercup', base: '#fbbf24', light: '#fef3c7', dark: '#b45309', glow: 'rgba(251,191,36,0.45)', symbol: SYMBOLS[3] },
  { name: 'Lavender', base: '#a78bfa', light: '#ede9fe', dark: '#6d28d9', glow: 'rgba(167,139,250,0.45)', symbol: SYMBOLS[4] },
  { name: 'Apricot', base: '#fb923c', light: '#ffedd5', dark: '#c2410c', glow: 'rgba(251,146,60,0.45)', symbol: SYMBOLS[5] },
  { name: 'Aqua', base: '#2dd4bf', light: '#ccfbf1', dark: '#0f766e', glow: 'rgba(45,212,191,0.45)', symbol: SYMBOLS[6] },
  { name: 'Blossom', base: '#f472b6', light: '#fce7f3', dark: '#be185d', glow: 'rgba(244,114,182,0.45)', symbol: SYMBOLS[7] },
  { name: 'Pistachio', base: '#a3e635', light: '#ecfccb', dark: '#4d7c0f', glow: 'rgba(163,230,53,0.45)', symbol: SYMBOLS[8] },
  { name: 'Slate Blue', base: '#818cf8', light: '#e0e7ff', dark: '#3730a3', glow: 'rgba(129,140,248,0.45)', symbol: SYMBOLS[9] },
];

const TROPIC_PALETTE = [
  { name: 'Hibiscus', base: '#f43f5e', light: '#fda4af', dark: '#9f1239', glow: 'rgba(244,63,94,0.55)', symbol: SYMBOLS[0] },
  { name: 'Lagoon', base: '#06b6d4', light: '#a5f3fc', dark: '#155e75', glow: 'rgba(6,182,212,0.55)', symbol: SYMBOLS[1] },
  { name: 'Palm', base: '#10b981', light: '#6ee7b7', dark: '#065f46', glow: 'rgba(16,185,129,0.55)', symbol: SYMBOLS[2] },
  { name: 'Mango', base: '#f59e0b', light: '#fde68a', dark: '#b45309', glow: 'rgba(245,158,11,0.55)', symbol: SYMBOLS[3] },
  { name: 'Passion', base: '#a855f7', light: '#e9d5ff', dark: '#6b21a8', glow: 'rgba(168,85,247,0.55)', symbol: SYMBOLS[4] },
  { name: 'Papaya', base: '#f97316', light: '#fed7aa', dark: '#9a3412', glow: 'rgba(249,115,22,0.55)', symbol: SYMBOLS[5] },
  { name: 'Orchid', base: '#ec4899', light: '#fbcfe8', dark: '#9d174d', glow: 'rgba(236,72,153,0.55)', symbol: SYMBOLS[6] },
  { name: 'Sunburst', base: '#eab308', light: '#fef08a', dark: '#854d0e', glow: 'rgba(234,179,8,0.55)', symbol: SYMBOLS[7] },
  { name: 'Coconut', base: '#f1f5f9', light: '#ffffff', dark: '#94a3b8', glow: 'rgba(241,245,249,0.55)', symbol: SYMBOLS[8] },
  { name: 'Reef Blue', base: '#3b82f6', light: '#93c5fd', dark: '#1e40af', glow: 'rgba(59,130,246,0.55)', symbol: SYMBOLS[9] },
];

export const SKINS: Record<SkinId, SkinDefinition> = {
  liquid_crystal: {
    id: 'liquid_crystal',
    mode: 'liquid',
    name: 'Crystal Lab',
    subtitle: 'Bright borosilicate glass flasks',
    unlockCost: 0,
    isDark: false,
    bgGradient: 'linear-gradient(170deg, #eff6ff 0%, #dbeafe 45%, #e0f2fe 100%)',
    cardSurface: 'rgba(255, 255, 255, 0.85)',
    accentColor: '#2563eb',
    accentText: '#0f172a',
    containerStroke: 'rgba(15, 23, 42, 0.25)',
    containerFill: 'rgba(255, 255, 255, 0.45)',
    palette: CRYSTAL_PALETTE,
  },
  liquid_neon: {
    id: 'liquid_neon',
    mode: 'liquid',
    name: 'Neon Alchemy',
    subtitle: 'Glowing elixirs in dark obsidian',
    unlockCost: 250,
    isDark: true,
    bgGradient: 'linear-gradient(170deg, #090d1f 0%, #131b38 55%, #1e1233 100%)',
    cardSurface: 'rgba(15, 23, 42, 0.78)',
    accentColor: '#00d2ff',
    accentText: '#f8fafc',
    containerStroke: 'rgba(148, 163, 184, 0.45)',
    containerFill: 'rgba(15, 23, 42, 0.55)',
    palette: NEON_PALETTE,
  },
  ball_candy: {
    id: 'ball_candy',
    mode: 'ball',
    name: 'Candy Pop',
    subtitle: 'Glossy gumball arcade tubes',
    unlockCost: 0,
    isDark: false,
    bgGradient: 'linear-gradient(170deg, #fff7ed 0%, #ffedd5 50%, #fce7f3 100%)',
    cardSurface: 'rgba(255, 255, 255, 0.88)',
    accentColor: '#f97316',
    accentText: '#1e293b',
    containerStroke: 'rgba(180, 83, 9, 0.24)',
    containerFill: 'rgba(255, 255, 255, 0.5)',
    palette: CANDY_PALETTE,
  },
  ball_marble: {
    id: 'ball_marble',
    mode: 'ball',
    name: 'Royal Marble',
    subtitle: 'Gemstone spheres & brass rims',
    unlockCost: 250,
    isDark: true,
    bgGradient: 'linear-gradient(170deg, #111827 0%, #1f2937 52%, #291c2e 100%)',
    cardSurface: 'rgba(31, 41, 55, 0.82)',
    accentColor: '#fbbf24',
    accentText: '#f8fafc',
    containerStroke: 'rgba(251, 191, 36, 0.48)',
    containerFill: 'rgba(15, 23, 42, 0.48)',
    palette: MARBLE_PALETTE,
  },
  nut_chrome: {
    id: 'nut_chrome',
    mode: 'nut',
    name: 'Workshop Chrome',
    subtitle: 'Brushed steel bolts & alloy nuts',
    unlockCost: 0,
    isDark: false,
    bgGradient: 'linear-gradient(170deg, #f1f5f9 0%, #e2e8f0 55%, #cbd5e1 100%)',
    cardSurface: 'rgba(255, 255, 255, 0.88)',
    accentColor: '#0f766e',
    accentText: '#0f172a',
    containerStroke: '#64748b',
    containerFill: '#94a3b8',
    palette: CHROME_PALETTE,
  },
  nut_gold: {
    id: 'nut_gold',
    mode: 'nut',
    name: 'Gold Forged',
    subtitle: 'Carbon workbench & bronze spindles',
    unlockCost: 250,
    isDark: true,
    bgGradient: 'linear-gradient(170deg, #0f172a 0%, #18181b 55%, #272017 100%)',
    cardSurface: 'rgba(24, 24, 27, 0.86)',
    accentColor: '#f59e0b',
    accentText: '#f8fafc',
    containerStroke: '#d97706',
    containerFill: '#b45309',
    palette: GOLD_PALETTE,
  },
  ring_pastel: {
    id: 'ring_pastel',
    mode: 'ring',
    name: 'Pastel Studio',
    subtitle: 'Satin rings on beechwood pegs',
    unlockCost: 0,
    isDark: false,
    bgGradient: 'linear-gradient(170deg, #fefce8 0%, #fef3c7 50%, #ecfdf5 100%)',
    cardSurface: 'rgba(255, 255, 255, 0.88)',
    accentColor: '#d97706',
    accentText: '#1e293b',
    containerStroke: '#b45309',
    containerFill: '#e7c391',
    palette: PASTEL_PALETTE,
  },
  ring_tropic: {
    id: 'ring_tropic',
    mode: 'ring',
    name: 'Tropic Wood',
    subtitle: 'Lacquered sunset rings & walnut pegs',
    unlockCost: 250,
    isDark: true,
    bgGradient: 'linear-gradient(170deg, #042f2e 0%, #134e4a 50%, #1e1b4b 100%)',
    cardSurface: 'rgba(15, 23, 42, 0.78)',
    accentColor: '#2dd4bf',
    accentText: '#f8fafc',
    containerStroke: '#92400e',
    containerFill: '#78350f',
    palette: TROPIC_PALETTE,
  },
};

export function getSkinsForMode(mode: GameMode): SkinDefinition[] {
  return Object.values(SKINS).filter((s) => s.mode === mode);
}

export function getDefaultSkinForMode(mode: GameMode): SkinId {
  switch (mode) {
    case 'liquid':
      return 'liquid_crystal';
    case 'ball':
      return 'ball_candy';
    case 'nut':
      return 'nut_chrome';
    case 'ring':
      return 'ring_pastel';
  }
}
