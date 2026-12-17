import React from 'react';
import { Gift, Palette, Play, Settings, Star } from 'lucide-react';
import { MODE_META, MODE_ORDER, SKINS } from '../game/skins';
import { GameMode, SaveData } from '../game/types';
import { ContainerVisual } from './ContainerVisual';

interface HomeHubProps {
  save: SaveData;
  dailyAvailable: boolean;
  onSelectMode: (mode: GameMode) => void;
  onOpenSkins: (mode: GameMode) => void;
  onOpenDaily: () => void;
  onOpenSettings: () => void;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  save,
  dailyAvailable,
  onSelectMode,
  onOpenSkins,
  onOpenDaily,
  onOpenSettings,
}) => {
  const getTotalStars = (mode: GameMode): number => {
    const map = save.starsByLevel[mode] || {};
    return Object.values(map).reduce((acc, s) => acc + s, 0);
  };

  return (
    <div className="csm-home">
      {/* Top Bar */}
      <header className="csm-home-header">
        <div className="csm-brand">
          <svg className="csm-brand-mark" viewBox="0 0 36 36" aria-hidden="true">
            <defs>
              <linearGradient id="csm-logo-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#f43f5e" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#csm-logo-grad)" />
            <rect x="10" y="8" width="5" height="20" rx="2.5" fill="#ffffff" opacity="0.95" />
            <rect x="16.5" y="12" width="5" height="16" rx="2.5" fill="#fde047" />
            <rect x="23" y="10" width="5" height="18" rx="2.5" fill="#34d399" />
          </svg>
          <div className="csm-brand-text">
            <h1 className="csm-title">Color Sort Mania</h1>
          </div>
        </div>

        <div className="csm-header-actions">
          <div className="csm-coin-readout" aria-label={`${save.coins} coins`}>
            <span className="csm-coin-dot" aria-hidden="true">$</span>
            <span className="csm-tabular">{save.coins}</span>
          </div>

          <button
            type="button"
            className={`csm-icon-btn ${dailyAvailable ? 'is-gift-ready' : ''}`}
            onClick={onOpenDaily}
            aria-label="Daily reward"
          >
            <Gift size={20} />
            {dailyAvailable && <span className="csm-gift-badge" aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="csm-icon-btn"
            onClick={onOpenSettings}
            aria-label="Settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Mode Grid */}
      <main className="csm-home-main">
        <div className="csm-section-intro">
          <p className="csm-subtitle">Choose a mode to sort, match, and collect skins</p>
        </div>

        <div className="csm-mode-grid">
          {MODE_ORDER.map((mode) => {
            const meta = MODE_META[mode];
            const skin = SKINS[save.selectedSkinByMode[mode]];
            const level = save.currentLevelByMode[mode];
            const totalStars = getTotalStars(mode);

            return (
              <article
                key={mode}
                className={`csm-mode-card ${skin.isDark ? 'is-dark-skin' : 'is-light-skin'}`}
                style={{ background: skin.bgGradient }}
              >
                <div className="csm-mode-card-top">
                  <div className="csm-mode-info">
                    <h2 className="csm-mode-title">{meta.title}</h2>
                    <div className="csm-mode-meta">
                      <span className="csm-tabular">Lv. {level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="csm-star-inline csm-tabular">
                        <Star size={12} fill="#f59e0b" color="#f59e0b" />
                        {totalStars}
                      </span>
                    </div>
                    <p className="csm-skin-caption">{skin.name}</p>
                  </div>

                  <div className="csm-mode-preview">
                    <ContainerVisual
                      mode={mode}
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
                </div>

                <div className="csm-mode-actions">
                  <button
                    type="button"
                    className="csm-play-btn"
                    style={{ background: meta.badgeGradient }}
                    onClick={() => onSelectMode(mode)}
                  >
                    <Play size={16} fill="currentColor" />
                    <span>Play Lv. {level}</span>
                  </button>

                  <button
                    type="button"
                    className="csm-skin-btn"
                    onClick={() => onOpenSkins(mode)}
                    aria-label={`${meta.title} skins`}
                  >
                    <Palette size={17} />
                    <span>Skins</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
};
