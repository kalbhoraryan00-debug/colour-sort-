import React, { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  Gift,
  Lock,
  Music,
  Play,
  RotateCcw,
  Smartphone,
  Star,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { getSkinsForMode, MODE_META, MODE_ORDER } from '../game/skins';
import { GameMode, GameSettings, SaveData, SkinId } from '../game/types';
import { ContainerVisual } from './ContainerVisual';

/* ==================== VICTORY MODAL ==================== */
interface WinModalProps {
  mode: GameMode;
  level: number;
  stars: 1 | 2 | 3;
  moves: number;
  coinsEarned: number;
  doubled: boolean;
  onDoubleCoins: () => void;
  onNextLevel: () => void;
  onReplay: () => void;
  onHome: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({
  mode,
  level,
  stars,
  moves,
  coinsEarned,
  doubled,
  onDoubleCoins,
  onNextLevel,
  onReplay,
  onHome,
}) => {
  return (
    <div className="csm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Level Complete">
      <div className="csm-modal-card csm-win-card">
        <p className="csm-modal-kicker">
          {MODE_META[mode].title} · Level {level}
        </p>
        <h2 className="csm-modal-title">Level Cleared!</h2>

        <div className="csm-stars-row" aria-label={`${stars} out of 3 stars`}>
          {[1, 2, 3].map((idx) => (
            <div key={idx} className={`csm-star-slot ${idx <= stars ? 'is-earned' : ''}`}>
              <Star
                size={idx === 2 ? 44 : 36}
                fill={idx <= stars ? '#fbbf24' : '#cbd5e1'}
                color={idx <= stars ? '#d97706' : '#94a3b8'}
              />
            </div>
          ))}
        </div>

        <div className="csm-win-stats">
          <div className="csm-win-stat">
            <span className="csm-stat-label">Moves</span>
            <strong className="csm-stat-val csm-tabular">{moves}</strong>
          </div>
          <div className="csm-win-stat">
            <span className="csm-stat-label">Coins Earned</span>
            <strong className="csm-stat-val csm-tabular">
              +{doubled ? coinsEarned * 2 : coinsEarned}
            </strong>
          </div>
        </div>

        {!doubled && (
          <button type="button" className="csm-ad-bonus-btn" onClick={onDoubleCoins}>
            <Video size={18} />
            <span>2x Coins (+{coinsEarned})</span>
          </button>
        )}

        <button type="button" className="csm-primary-btn" onClick={onNextLevel}>
          <Play size={18} fill="currentColor" />
          <span>Next Level</span>
        </button>

        <div className="csm-secondary-row">
          <button type="button" className="csm-ghost-btn" onClick={onReplay}>
            <RotateCcw size={16} />
            <span>Replay</span>
          </button>
          <button type="button" className="csm-ghost-btn" onClick={onHome}>
            <span>Modes</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== SKINS MODAL ==================== */
interface SkinsModalProps {
  initialMode: GameMode;
  save: SaveData;
  onClose: () => void;
  onSelectSkin: (mode: GameMode, skinId: SkinId) => void;
  onUnlockSkin: (skinId: SkinId, cost: number) => void;
  onUnlockSkinWithAd: (skinId: SkinId) => void;
}

export const SkinsModal: React.FC<SkinsModalProps> = ({
  initialMode,
  save,
  onClose,
  onSelectSkin,
  onUnlockSkin,
  onUnlockSkinWithAd,
}) => {
  const [tabMode, setTabMode] = useState<GameMode>(initialMode);
  const skins = getSkinsForMode(tabMode);
  const selectedId = save.selectedSkinByMode[tabMode];

  return (
    <div className="csm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Skins Wardrobe">
      <div className="csm-modal-card csm-skins-card">
        <div className="csm-modal-header">
          <div>
            <h2 className="csm-modal-title-sm">Skins Wardrobe</h2>
            <p className="csm-modal-sub csm-tabular">Balance: {save.coins} coins</p>
          </div>
          <button type="button" className="csm-close-btn" onClick={onClose} aria-label="Close skins">
            <X size={20} />
          </button>
        </div>

        <div className="csm-segmented-tabs" role="tablist">
          {MODE_ORDER.map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={tabMode === m}
              className={`csm-seg-btn ${tabMode === m ? 'is-active' : ''}`}
              onClick={() => setTabMode(m)}
            >
              {MODE_META[m].shortTitle}
            </button>
          ))}
        </div>

        <div className="csm-skins-grid">
          {skins.map((skin) => {
            const isUnlocked = save.unlockedSkins.includes(skin.id);
            const isEquipped = selectedId === skin.id;
            const canAfford = save.coins >= skin.unlockCost;

            return (
              <div
                key={skin.id}
                className={`csm-skin-tile ${isEquipped ? 'is-equipped' : ''} ${
                  skin.isDark ? 'is-dark-skin' : 'is-light-skin'
                }`}
                style={{ background: skin.bgGradient }}
              >
                <div className="csm-skin-preview-wrap">
                  <ContainerVisual
                    mode={tabMode}
                    skin={skin}
                    items={[0, 1, 2, 3]}
                    isSelected={false}
                    isInvalidShake={false}
                    hintRole={null}
                    colorblind={save.settings.colorblind}
                    compact
                    previewOnly
                  />
                </div>
                <div className="csm-skin-meta">
                  <strong>{skin.name}</strong>
                  <span>{skin.subtitle}</span>
                </div>

                {isEquipped ? (
                  <button type="button" className="csm-skin-action is-equipped" disabled>
                    <Check size={15} />
                    <span>Equipped</span>
                  </button>
                ) : isUnlocked ? (
                  <button
                    type="button"
                    className="csm-skin-action is-equip"
                    onClick={() => onSelectSkin(tabMode, skin.id)}
                  >
                    <span>Equip</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`csm-skin-action ${canAfford ? 'is-unlock' : 'is-locked'}`}
                    onClick={() => {
                      if (canAfford) {
                        onUnlockSkin(skin.id, skin.unlockCost);
                      } else {
                        onUnlockSkinWithAd(skin.id);
                      }
                    }}
                  >
                    {canAfford ? (
                      <>
                        <Lock size={14} />
                        <span className="csm-tabular">Unlock {skin.unlockCost}$</span>
                      </>
                    ) : (
                      <>
                        <Video size={14} />
                        <span>Unlock (1 Ad)</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==================== LEVEL SELECT MODAL ==================== */
interface LevelSelectModalProps {
  mode: GameMode;
  maxUnlockedLevel: number;
  activeLevel: number;
  starsMap: Record<number, number>;
  onSelectLevel: (lvl: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  mode,
  maxUnlockedLevel,
  activeLevel,
  starsMap,
  onSelectLevel,
  onClose,
}) => {
  const totalSlots = Math.max(12, Math.ceil(maxUnlockedLevel / 4) * 4);
  const levels = Array.from({ length: totalSlots }, (_, i) => i + 1);

  return (
    <div className="csm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Select Level">
      <div className="csm-modal-card csm-levels-card">
        <div className="csm-modal-header">
          <div>
            <h2 className="csm-modal-title-sm">{MODE_META[mode].title}</h2>
            <p className="csm-modal-sub">Replay any unlocked level</p>
          </div>
          <button type="button" className="csm-close-btn" onClick={onClose} aria-label="Close levels">
            <X size={20} />
          </button>
        </div>

        <div className="csm-level-grid">
          {levels.map((lvl) => {
            const unlocked = lvl <= maxUnlockedLevel;
            const stars = starsMap[lvl] || 0;
            const isCurrent = lvl === activeLevel;
            return (
              <button
                key={lvl}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectLevel(lvl)}
                className={`csm-level-tile ${unlocked ? 'is-unlocked' : 'is-locked'} ${
                  isCurrent ? 'is-active' : ''
                }`}
              >
                <span className="csm-level-tile-num csm-tabular">{lvl}</span>
                {unlocked ? (
                  <div className="csm-level-tile-stars" aria-label={`${stars} stars`}>
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        size={11}
                        fill={s <= stars ? '#f59e0b' : 'transparent'}
                        color={s <= stars ? '#f59e0b' : '#94a3b8'}
                      />
                    ))}
                  </div>
                ) : (
                  <Lock size={12} className="csm-level-lock" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==================== DAILY REWARD MODAL ==================== */
interface DailyRewardModalProps {
  available: boolean;
  streak: number;
  onClaim: (doubled: boolean) => void;
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  available,
  streak,
  onClaim,
  onClose,
}) => {
  const baseReward = 100 + Math.min(streak, 6) * 15;

  return (
    <div className="csm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Daily Reward">
      <div className="csm-modal-card csm-daily-card">
        <div className="csm-modal-header">
          <h2 className="csm-modal-title-sm">Daily Gift</h2>
          <button type="button" className="csm-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="csm-daily-hero">
          <div className="csm-daily-icon-ring">
            <Gift size={36} color="#f59e0b" />
          </div>
          <p className="csm-daily-streak csm-tabular">
            Day {available ? streak + 1 : Math.max(1, streak)} Streak
          </p>
          <strong className="csm-daily-amount csm-tabular">+{baseReward} Coins</strong>
        </div>

        {available ? (
          <div className="csm-daily-actions">
            <button type="button" className="csm-primary-btn" onClick={() => onClaim(false)}>
              <span>Claim {baseReward} Coins</span>
            </button>
            <button type="button" className="csm-ad-bonus-btn" onClick={() => onClaim(true)}>
              <Video size={18} />
              <span>Claim 2x (+{baseReward * 2})</span>
            </button>
          </div>
        ) : (
          <div className="csm-daily-claimed">
            <p>Today&apos;s gift is already claimed. Come back tomorrow!</p>
            <button type="button" className="csm-primary-btn" onClick={onClose}>
              <span>Great!</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== SETTINGS MODAL ==================== */
interface SettingsModalProps {
  settings: GameSettings;
  onToggleSetting: (key: keyof GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onToggleSetting,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="csm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="csm-modal-card csm-settings-card">
        <div className="csm-modal-header">
          <h2 className="csm-modal-title-sm">Settings</h2>
          <button type="button" className="csm-close-btn" onClick={onClose} aria-label="Close settings">
            <X size={20} />
          </button>
        </div>

        <div className="csm-settings-list">
          <button
            type="button"
            className="csm-setting-row"
            onClick={() => onToggleSetting('sound')}
            aria-pressed={settings.sound}
          >
            <span className="csm-setting-left">
              <Volume2 size={19} />
              <span>Sound Effects</span>
            </span>
            <span className={`csm-toggle ${settings.sound ? 'is-on' : ''}`}>
              <span className="csm-toggle-knob" />
            </span>
          </button>

          <button
            type="button"
            className="csm-setting-row"
            onClick={() => onToggleSetting('music')}
            aria-pressed={settings.music}
          >
            <span className="csm-setting-left">
              <Music size={19} />
              <span>Soft Ambient Music</span>
            </span>
            <span className={`csm-toggle ${settings.music ? 'is-on' : ''}`}>
              <span className="csm-toggle-knob" />
            </span>
          </button>

          <button
            type="button"
            className="csm-setting-row"
            onClick={() => onToggleSetting('haptics')}
            aria-pressed={settings.haptics}
          >
            <span className="csm-setting-left">
              <Smartphone size={19} />
              <span>Haptic Vibration</span>
            </span>
            <span className={`csm-toggle ${settings.haptics ? 'is-on' : ''}`}>
              <span className="csm-toggle-knob" />
            </span>
          </button>

          <button
            type="button"
            className="csm-setting-row"
            onClick={() => onToggleSetting('colorblind')}
            aria-pressed={settings.colorblind}
          >
            <span className="csm-setting-left">
              <Eye size={19} />
              <span>Colorblind Symbols</span>
            </span>
            <span className={`csm-toggle ${settings.colorblind ? 'is-on' : ''}`}>
              <span className="csm-toggle-knob" />
            </span>
          </button>
        </div>

        <div className="csm-reset-zone">
          {!confirmReset ? (
            <button
              type="button"
              className="csm-danger-ghost-btn"
              onClick={() => setConfirmReset(true)}
            >
              Reset All Progress
            </button>
          ) : (
            <div className="csm-reset-confirm">
              <span>Erase levels, coins &amp; unlocked skins?</span>
              <div className="csm-reset-btns">
                <button
                  type="button"
                  className="csm-ghost-btn"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="csm-danger-btn"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== BROWSER SIMULATED REWARDED AD MODAL ==================== */
interface SimulatedAdModalProps {
  rewardLabel: string;
  onComplete: () => void;
  onCancel: () => void;
}

export const SimulatedAdModal: React.FC<SimulatedAdModalProps> = ({
  rewardLabel,
  onComplete,
  onCancel,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(2);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onComplete();
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, onComplete]);

  return (
    <div className="csm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Rewarded Ad">
      <div className="csm-modal-card csm-ad-sim-card">
        <div className="csm-ad-sim-ring">
          <Video size={28} />
        </div>
        <h2 className="csm-modal-title-sm">Reward Preview</h2>
        <p className="csm-modal-sub">
          Unlocking: <strong>{rewardLabel}</strong>
        </p>
        <p className="csm-ad-countdown csm-tabular">Granting reward in {secondsLeft}s…</p>
        <button type="button" className="csm-ghost-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
};
