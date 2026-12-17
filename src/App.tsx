import { useCallback, useEffect, useState } from 'react';
import {
  getBannerInsetPx,
  notifyLevelCompletedForInterstitial,
  RewardType,
  triggerNativeRewardedAd,
} from './ads/adsBridge';
import { soundEngine } from './audio/soundEngine';
import { GameBoard } from './components/GameBoard';
import { HomeHub } from './components/HomeHub';
import {
  DailyRewardModal,
  LevelSelectModal,
  SettingsModal,
  SkinsModal,
  WinModal,
} from './components/Modals';
import { SimulatedAdModal } from './components/Modals';
import {
  createDefaultSave,
  getTodayDateString,
  loadSaveData,
  persistSaveData,
} from './game/storage';
import { GameMode, GameSettings, SaveData, SkinId } from './game/types';
import { haptics, setHapticsEnabled } from './utils/haptics';

interface WinState {
  mode: GameMode;
  level: number;
  stars: 1 | 2 | 3;
  moves: number;
  coinsEarned: number;
  doubled: boolean;
}

interface PendingSimAd {
  label: string;
  onSuccess: () => void;
}

const REWARD_LABELS: Record<RewardType, string> = {
  extra_tube: '+1 Extra Container',
  hint: 'Smart Move Hint',
  undo: '+5 Undo Moves',
  double_coins: '2x Level Coins',
  daily_bonus: '2x Daily Coins',
  unlock_skin: 'Unlock Skin',
};

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<'home' | 'play'>('home');
  const [activeMode, setActiveMode] = useState<GameMode>('liquid');
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [boardRunKey, setBoardRunKey] = useState<number>(1);
  const [levelsCompletedSession, setLevelsCompletedSession] = useState<number>(0);
  const [bannerInsetPx, setBannerInsetPx] = useState<number>(0);

  // Modals
  const [winState, setWinState] = useState<WinState | null>(null);
  const [skinsModalMode, setSkinsModalMode] = useState<GameMode | null>(null);
  const [showLevelSelect, setShowLevelSelect] = useState<boolean>(false);
  const [showDailyModal, setShowDailyModal] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [pendingSimAd, setPendingSimAd] = useState<PendingSimAd | null>(null);

  // Sync audio & haptics settings
  useEffect(() => {
    soundEngine.setSoundEnabled(save.settings.sound);
    soundEngine.setMusicEnabled(save.settings.music);
    setHapticsEnabled(save.settings.haptics);
    persistSaveData(save);
  }, [save]);

  // Check native WebView banner inset if present
  useEffect(() => {
    setBannerInsetPx(getBannerInsetPx());
  }, [screen]);

  const today = getTodayDateString();
  const dailyAvailable = save.lastDailyRewardDate !== today;

  const requestRewardAd = useCallback(
    (rewardType: RewardType, onGranted: () => void) => {
      const result = triggerNativeRewardedAd(
        rewardType,
        () => {
          soundEngine.coin();
          onGranted();
        },
        () => {
          // Ad dismissed/failed without reward
        }
      );

      if (result === 'simulate') {
        setPendingSimAd({
          label: REWARD_LABELS[rewardType],
          onSuccess: () => {
            setPendingSimAd(null);
            soundEngine.coin();
            onGranted();
          },
        });
      }
    },
    []
  );

  const handleSelectMode = (mode: GameMode) => {
    soundEngine.unlock();
    soundEngine.buttonTap();
    haptics.pick();
    setActiveMode(mode);
    setActiveLevel(save.currentLevelByMode[mode]);
    setBoardRunKey((k) => k + 1);
    setWinState(null);
    setScreen('play');
  };

  const handleSpendCoins = (amount: number): boolean => {
    if (save.coins < amount) return false;
    setSave((prev) => ({ ...prev, coins: prev.coins - amount }));
    soundEngine.buttonTap();
    return true;
  };

  const handleLevelComplete = (stars: 1 | 2 | 3, moves: number, coinsEarned: number) => {
    setSave((prev) => {
      const prevStars = prev.starsByLevel[activeMode]?.[activeLevel] || 0;
      const bestStars = Math.max(prevStars, stars);
      const nextCurrent =
        activeLevel >= prev.currentLevelByMode[activeMode]
          ? activeLevel + 1
          : prev.currentLevelByMode[activeMode];

      return {
        ...prev,
        coins: prev.coins + coinsEarned,
        currentLevelByMode: {
          ...prev.currentLevelByMode,
          [activeMode]: nextCurrent,
        },
        starsByLevel: {
          ...prev.starsByLevel,
          [activeMode]: {
            ...prev.starsByLevel[activeMode],
            [activeLevel]: bestStars,
          },
        },
      };
    });

    const nextCount = levelsCompletedSession + 1;
    setLevelsCompletedSession(nextCount);
    notifyLevelCompletedForInterstitial(nextCount);

    setWinState({
      mode: activeMode,
      level: activeLevel,
      stars,
      moves,
      coinsEarned,
      doubled: false,
    });
  };

  const handleDoubleWinCoins = () => {
    if (!winState || winState.doubled) return;
    requestRewardAd('double_coins', () => {
      setSave((prev) => ({ ...prev, coins: prev.coins + winState.coinsEarned }));
      setWinState((prev) => (prev ? { ...prev, doubled: true } : null));
    });
  };

  const handleNextLevel = () => {
    soundEngine.buttonTap();
    const nextLvl = activeLevel + 1;
    setWinState(null);
    setActiveLevel(nextLvl);
    setBoardRunKey((k) => k + 1);
  };

  const handleReplayWin = () => {
    soundEngine.buttonTap();
    setWinState(null);
    setBoardRunKey((k) => k + 1);
  };

  const handleSelectSkin = (mode: GameMode, skinId: SkinId) => {
    soundEngine.unlock();
    soundEngine.buttonTap();
    haptics.pick();
    setSave((prev) => ({
      ...prev,
      selectedSkinByMode: {
        ...prev.selectedSkinByMode,
        [mode]: skinId,
      },
    }));
  };

  const handleUnlockSkin = (skinId: SkinId, cost: number) => {
    soundEngine.unlock();
    if (save.coins < cost) return;
    soundEngine.coin();
    haptics.complete();
    setSave((prev) => {
      if (prev.coins < cost) return prev;
      const unlocked = prev.unlockedSkins.includes(skinId)
        ? prev.unlockedSkins
        : [...prev.unlockedSkins, skinId];
      // Also equip immediately for instant gratification
      const mode = skinId.split('_')[0] as GameMode;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedSkins: unlocked,
        selectedSkinByMode: {
          ...prev.selectedSkinByMode,
          [mode]: skinId,
        },
      };
    });
  };

  const handleClaimDaily = (doubled: boolean) => {
    soundEngine.unlock();
    const baseReward = 100 + Math.min(save.dailyStreak, 6) * 15;
    const grant = (amount: number) => {
      soundEngine.coin();
      haptics.win();
      setSave((prev) => ({
        ...prev,
        coins: prev.coins + amount,
        lastDailyRewardDate: getTodayDateString(),
        dailyStreak: prev.dailyStreak + 1,
      }));
      setShowDailyModal(false);
    };

    if (doubled) {
      requestRewardAd('daily_bonus', () => grant(baseReward * 2));
    } else {
      grant(baseReward);
    }
  };

  const handleToggleSetting = (key: keyof GameSettings) => {
    soundEngine.unlock();
    soundEngine.buttonTap();
    setSave((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [key]: !prev.settings[key],
      },
    }));
  };

  const handleResetProgress = () => {
    const fresh = createDefaultSave();
    setSave(fresh);
    setShowSettings(false);
    setWinState(null);
    setScreen('home');
  };

  return (
    <div
      className="csm-app-shell"
      onPointerDown={() => soundEngine.unlock()}
      style={{ paddingBottom: bannerInsetPx > 0 ? `${bannerInsetPx}px` : undefined }}
    >
      <div className="csm-stage-frame">
        {screen === 'home' ? (
          <HomeHub
            save={save}
            dailyAvailable={dailyAvailable}
            onSelectMode={handleSelectMode}
            onOpenSkins={(m) => {
              soundEngine.buttonTap();
              setSkinsModalMode(m);
            }}
            onOpenDaily={() => {
              soundEngine.buttonTap();
              setShowDailyModal(true);
            }}
            onOpenSettings={() => {
              soundEngine.buttonTap();
              setShowSettings(true);
            }}
          />
        ) : (
          <GameBoard
            key={`${activeMode}-${activeLevel}-${boardRunKey}`}
            mode={activeMode}
            level={activeLevel}
            save={save}
            onBackHome={() => setScreen('home')}
            onOpenSkins={() => setSkinsModalMode(activeMode)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenLevelSelect={() => setShowLevelSelect(true)}
            onSpendCoins={handleSpendCoins}
            onRequestRewardAd={requestRewardAd}
            onLevelComplete={handleLevelComplete}
          />
        )}

        {winState && (
          <WinModal
            mode={winState.mode}
            level={winState.level}
            stars={winState.stars}
            moves={winState.moves}
            coinsEarned={winState.coinsEarned}
            doubled={winState.doubled}
            onDoubleCoins={handleDoubleWinCoins}
            onNextLevel={handleNextLevel}
            onReplay={handleReplayWin}
            onHome={() => {
              setWinState(null);
              setScreen('home');
            }}
          />
        )}

        {skinsModalMode && (
          <SkinsModal
            initialMode={skinsModalMode}
            save={save}
            onClose={() => {
              soundEngine.buttonTap();
              setSkinsModalMode(null);
            }}
            onSelectSkin={handleSelectSkin}
            onUnlockSkin={handleUnlockSkin}
            onUnlockSkinWithAd={(skinId) => {
              requestRewardAd('unlock_skin', () => {
                haptics.complete();
                setSave((prev) => {
                  const unlocked = prev.unlockedSkins.includes(skinId)
                    ? prev.unlockedSkins
                    : [...prev.unlockedSkins, skinId];
                  const mode = skinId.split('_')[0] as GameMode;
                  return {
                    ...prev,
                    unlockedSkins: unlocked,
                    selectedSkinByMode: {
                      ...prev.selectedSkinByMode,
                      [mode]: skinId,
                    },
                  };
                });
              });
            }}
          />
        )}

        {showLevelSelect && (
          <LevelSelectModal
            mode={activeMode}
            maxUnlockedLevel={save.currentLevelByMode[activeMode]}
            activeLevel={activeLevel}
            starsMap={save.starsByLevel[activeMode] || {}}
            onSelectLevel={(lvl) => {
              soundEngine.buttonTap();
              setShowLevelSelect(false);
              setActiveLevel(lvl);
              setBoardRunKey((k) => k + 1);
            }}
            onClose={() => {
              soundEngine.buttonTap();
              setShowLevelSelect(false);
            }}
          />
        )}

        {showDailyModal && (
          <DailyRewardModal
            available={dailyAvailable}
            streak={save.dailyStreak}
            onClaim={handleClaimDaily}
            onClose={() => {
              soundEngine.buttonTap();
              setShowDailyModal(false);
            }}
          />
        )}

        {showSettings && (
          <SettingsModal
            settings={save.settings}
            onToggleSetting={handleToggleSetting}
            onResetProgress={handleResetProgress}
            onClose={() => {
              soundEngine.buttonTap();
              setShowSettings(false);
            }}
          />
        )}

        {pendingSimAd && (
          <SimulatedAdModal
            rewardLabel={pendingSimAd.label}
            onComplete={pendingSimAd.onSuccess}
            onCancel={() => setPendingSimAd(null)}
          />
        )}
      </div>
    </div>
  );
}
