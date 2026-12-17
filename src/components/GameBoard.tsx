import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Lightbulb,
  Palette,
  PlusCircle,
  RotateCcw,
  Settings,
  Undo2,
  Video,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  applyMove,
  computeStars,
  findAnyValidMove,
  generateLevel,
  getColorCountForLevel,
  getMoveAmount,
  hasAnyValidMoves,
  isContainerComplete,
  isPuzzleSolved,
} from '../game/levelGenerator';
import { MODE_META, SKINS } from '../game/skins';
import {
  ActiveTransfer,
  ContainerState,
  GameMode,
  MoveRecord,
  SaveData,
} from '../game/types';
import { haptics } from '../utils/haptics';
import { ConfettiCanvas } from './ConfettiCanvas';
import { ContainerVisual } from './ContainerVisual';
import { TransferAnimationLayer } from './TransferAnimationLayer';

interface GameBoardProps {
  mode: GameMode;
  level: number;
  save: SaveData;
  onBackHome: () => void;
  onOpenSkins: () => void;
  onOpenSettings: () => void;
  onOpenLevelSelect: () => void;
  onSpendCoins: (amount: number) => boolean;
  onRequestRewardAd: (
    rewardType: 'extra_tube' | 'hint' | 'undo',
    onGranted: () => void
  ) => void;
  onLevelComplete: (stars: 1 | 2 | 3, moves: number, coinsEarned: number) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  mode,
  level,
  save,
  onBackHome,
  onOpenSkins,
  onOpenSettings,
  onOpenLevelSelect,
  onSpendCoins,
  onRequestRewardAd,
  onLevelComplete,
}) => {
  const skin = SKINS[save.selectedSkinByMode[mode]];
  const modeMeta = MODE_META[mode];

  const [containers, setContainers] = useState<ContainerState[]>(() =>
    generateLevel(mode, level)
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [freeUndos, setFreeUndos] = useState<number>(5);
  const [freeHints, setFreeHints] = useState<number>(1);
  const [extraTubesAdded, setExtraTubesAdded] = useState<number>(0);
  const [hintMove, setHintMove] = useState<{ from: number; to: number } | null>(null);
  const [shakeIndex, setShakeIndex] = useState<number | null>(null);
  const [activeTransfer, setActiveTransfer] = useState<ActiveTransfer | null>(null);
  const [burstKey, setBurstKey] = useState<number>(0);
  const [burstIntensity, setBurstIntensity] = useState<'mini' | 'win'>('mini');
  const [hasWon, setHasWon] = useState<boolean>(false);

  const containerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const transferTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const resetLevelState = useCallback(() => {
    if (transferTimerRef.current !== null) {
      window.clearTimeout(transferTimerRef.current);
      transferTimerRef.current = null;
    }
    setContainers(generateLevel(mode, level));
    setSelectedIndex(null);
    setHistory([]);
    setMoves(0);
    setFreeUndos(5);
    setFreeHints(1);
    setExtraTubesAdded(0);
    setHintMove(null);
    setShakeIndex(null);
    setActiveTransfer(null);
    setHasWon(false);
  }, [mode, level]);

  useEffect(() => {
    resetLevelState();
    return () => {
      if (transferTimerRef.current !== null) window.clearTimeout(transferTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, [resetLevelState]);

  const noMovesLeft = useMemo(() => {
    if (hasWon || activeTransfer) return false;
    return !hasAnyValidMoves(containers, mode);
  }, [containers, mode, hasWon, activeTransfer]);

  const triggerShake = (idx: number) => {
    setShakeIndex(idx);
    soundEngine.invalid();
    haptics.invalid();
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShakeIndex(null), 320);
  };

  const handleContainerTap = (idx: number) => {
    if (hasWon || activeTransfer) return;
    soundEngine.unlock();

    const tapped = containers[idx];

    if (selectedIndex === null) {
      if (tapped.length === 0 || isContainerComplete(tapped)) {
        if (tapped.length === 0) triggerShake(idx);
        return;
      }
      setSelectedIndex(idx);
      soundEngine.pick();
      haptics.pick();
      return;
    }

    if (selectedIndex === idx) {
      setSelectedIndex(null);
      soundEngine.buttonTap();
      return;
    }

    const amount = getMoveAmount(containers, selectedIndex, idx, mode);
    if (amount <= 0) {
      // Allow quick-switching selection if tapping another non-empty incomplete tube and target is incompatible?
      // Standard UX: shake invalid target and clear selection, or if target is non-empty and top differs, shake target.
      triggerShake(idx);
      setSelectedIndex(null);
      return;
    }

    const fromIdx = selectedIndex;
    const toIdx = idx;
    const movingColor = containers[fromIdx][containers[fromIdx].length - 1];

    const fromEl = containerRefs.current[fromIdx];
    const toEl = containerRefs.current[toIdx];

    setSelectedIndex(null);
    setHintMove(null);

    if (mode === 'liquid') {
      soundEngine.pour();
    } else {
      soundEngine.drop();
    }
    haptics.drop();

    const commitMove = () => {
      const nextContainers = applyMove(containers, fromIdx, toIdx, amount);
      const nextMoves = moves + 1;
      setContainers(nextContainers);
      setMoves(nextMoves);
      setHistory((prev) => [...prev, { from: fromIdx, to: toIdx, color: movingColor, count: amount }]);
      setActiveTransfer(null);

      // Check single tube completion
      if (isContainerComplete(nextContainers[toIdx])) {
        soundEngine.tubeComplete();
        haptics.complete();
        setBurstIntensity('mini');
        setBurstKey((k) => k + 1);
      }

      // Check full level win
      if (isPuzzleSolved(nextContainers)) {
        setHasWon(true);
        const colorCount = getColorCountForLevel(level);
        const stars = computeStars(nextMoves, colorCount, mode);
        const coinsEarned = 20 + Math.min(25, level) + stars * 5;
        soundEngine.levelWin();
        haptics.win();
        setBurstIntensity('win');
        setBurstKey((k) => k + 1);
        window.setTimeout(() => {
          onLevelComplete(stars, nextMoves, coinsEarned);
        }, 420);
      }
    };

    if (fromEl && toEl) {
      const fRect = fromEl.getBoundingClientRect();
      const tRect = toEl.getBoundingClientRect();
      setActiveTransfer({
        id: Date.now(),
        fromIndex: fromIdx,
        toIndex: toIdx,
        color: movingColor,
        count: amount,
        mode,
        fromRect: { left: fRect.left, top: fRect.top, width: fRect.width, height: fRect.height },
        toRect: { left: tRect.left, top: tRect.top, width: tRect.width, height: tRect.height },
        fromFillBefore: containers[fromIdx].length,
        toFillBefore: containers[toIdx].length,
      });
      transferTimerRef.current = window.setTimeout(commitMove, 200);
    } else {
      commitMove();
    }
  };

  const handleRestart = () => {
    soundEngine.unlock();
    soundEngine.buttonTap();
    resetLevelState();
  };

  const executeUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    const next = applyMove(containers, last.to, last.from, last.count);
    setContainers(next);
    setHistory((prev) => prev.slice(0, -1));
    setSelectedIndex(null);
    setHintMove(null);
    soundEngine.pick();
    haptics.pick();
  };

  const handleUndo = () => {
    if (history.length === 0 || hasWon || activeTransfer) return;
    soundEngine.unlock();

    if (freeUndos > 0) {
      setFreeUndos((u) => u - 1);
      executeUndo();
      return;
    }

    if (save.coins >= 25) {
      if (onSpendCoins(25)) {
        setFreeUndos(4); // +5 total including this one
        executeUndo();
      }
    } else {
      onRequestRewardAd('undo', () => {
        setFreeUndos((u) => u + 5);
        executeUndo();
      });
    }
  };

  const executeHint = () => {
    const move = findAnyValidMove(containers, mode);
    if (!move) {
      soundEngine.invalid();
      return;
    }
    setHintMove({ from: move.from, to: move.to });
    setSelectedIndex(move.from);
    soundEngine.pick();
    haptics.pick();
  };

  const handleHint = () => {
    if (hasWon || activeTransfer) return;
    soundEngine.unlock();

    if (freeHints > 0) {
      setFreeHints((h) => h - 1);
      executeHint();
      return;
    }

    if (save.coins >= 40) {
      if (onSpendCoins(40)) {
        executeHint();
      }
    } else {
      onRequestRewardAd('hint', () => {
        executeHint();
      });
    }
  };

  const handleHintWithAd = () => {
    if (hasWon || activeTransfer) return;
    soundEngine.unlock();
    soundEngine.buttonTap();
    onRequestRewardAd('hint', () => {
      executeHint();
    });
  };

  const handleAddTube = () => {
    if (hasWon || activeTransfer || extraTubesAdded >= 2) return;
    soundEngine.unlock();
    soundEngine.buttonTap();

    const grantTube = () => {
      setContainers((prev) => [...prev, []]);
      setExtraTubesAdded((c) => c + 1);
      setHintMove(null);
      soundEngine.tubeComplete();
      haptics.complete();
    };

    onRequestRewardAd('extra_tube', grantTube);
  };

  const paletteColors = useMemo(() => skin.palette.map((p) => p.base), [skin]);

  // Determine balanced row layout for containers (5 to 12 containers)
  const totalCount = containers.length;
  const topRowCount = totalCount <= 5 ? totalCount : Math.ceil(totalCount / 2);
  const topRow = containers.slice(0, topRowCount);
  const bottomRow = containers.slice(topRowCount);

  const isDense = totalCount >= 9;

  return (
    <div
      className={`csm-game ${skin.isDark ? 'is-dark-skin' : 'is-light-skin'}`}
      style={{ background: skin.bgGradient }}
    >
      <ConfettiCanvas burstKey={burstKey} intensity={burstIntensity} colors={paletteColors} />
      <TransferAnimationLayer transfer={activeTransfer} skin={skin} />

      {/* Top HUD */}
      <header className="csm-game-hud">
        <button
          type="button"
          className="csm-hud-icon-btn"
          onClick={() => {
            soundEngine.buttonTap();
            onBackHome();
          }}
          aria-label="Back to home"
        >
          <ArrowLeft size={20} />
        </button>

        <button
          type="button"
          className="csm-level-pill-btn"
          onClick={() => {
            soundEngine.buttonTap();
            onOpenLevelSelect();
          }}
          aria-label="Select level"
        >
          <span className="csm-level-mode-label">{modeMeta.shortTitle}</span>
          <span className="csm-level-num csm-tabular">Level {level}</span>
          <ChevronDown size={15} />
        </button>

        <div className="csm-hud-right">
          <div className="csm-hud-coins csm-tabular" aria-label={`${save.coins} coins`}>
            <span className="csm-coin-dot" aria-hidden="true">$</span>
            <span>{save.coins}</span>
          </div>
          <button
            type="button"
            className="csm-hud-icon-btn"
            onClick={() => {
              soundEngine.buttonTap();
              onOpenSkins();
            }}
            aria-label="Skins"
          >
            <Palette size={19} />
          </button>
          <button
            type="button"
            className="csm-hud-icon-btn"
            onClick={() => {
              soundEngine.buttonTap();
              onOpenSettings();
            }}
            aria-label="Settings"
          >
            <Settings size={19} />
          </button>
        </div>
      </header>

      {/* Sub-header telemetry */}
      <div className="csm-game-subbar">
        <span className="csm-tabular">Moves: {moves}</span>
        <span aria-hidden="true">·</span>
        <span>{skin.name}</span>
      </div>

      {/* Center Playfield */}
      <main className="csm-board-stage">
        {noMovesLeft && (
          <div className="csm-stuck-banner" role="status">
            <span>No moves left. Undo, Restart, or add +1 Tube.</span>
          </div>
        )}

        <div className={`csm-tubes-rows ${isDense ? 'is-dense' : ''}`}>
          <div className="csm-tubes-row">
            {topRow.map((items, idx) => (
              <ContainerVisual
                key={idx}
                mode={mode}
                skin={skin}
                items={items}
                isSelected={selectedIndex === idx}
                isInvalidShake={shakeIndex === idx}
                isPourSource={activeTransfer?.fromIndex === idx && mode === 'liquid'}
                hintRole={
                  hintMove?.from === idx
                    ? 'source'
                    : hintMove?.to === idx
                    ? 'target'
                    : null
                }
                colorblind={save.settings.colorblind}
                onClick={() => handleContainerTap(idx)}
                containerRef={(el) => {
                  containerRefs.current[idx] = el;
                }}
              />
            ))}
          </div>

          {bottomRow.length > 0 && (
            <div className="csm-tubes-row">
              {bottomRow.map((items, bIdx) => {
                const idx = topRowCount + bIdx;
                return (
                  <ContainerVisual
                    key={idx}
                    mode={mode}
                    skin={skin}
                    items={items}
                    isSelected={selectedIndex === idx}
                    isInvalidShake={shakeIndex === idx}
                    isPourSource={activeTransfer?.fromIndex === idx && mode === 'liquid'}
                    hintRole={
                      hintMove?.from === idx
                        ? 'source'
                        : hintMove?.to === idx
                        ? 'target'
                        : null
                    }
                    colorblind={save.settings.colorblind}
                    onClick={() => handleContainerTap(idx)}
                    containerRef={(el) => {
                      containerRefs.current[idx] = el;
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Thumb Action Bar */}
      <footer className="csm-powerup-bar">
        <button
          type="button"
          className="csm-power-btn"
          onClick={handleRestart}
          aria-label="Restart level"
        >
          <RotateCcw size={20} />
          <span className="csm-power-label">Restart</span>
        </button>

        <button
          type="button"
          className="csm-power-btn"
          onClick={handleUndo}
          disabled={history.length === 0}
          aria-label="Undo last move"
        >
          <Undo2 size={20} />
          <span className="csm-power-label">
            Undo{' '}
            <span className="csm-power-cost csm-tabular">
              {freeUndos > 0 ? `(${freeUndos})` : save.coins >= 25 ? '25$' : 'Ad'}
            </span>
          </span>
          {freeUndos === 0 && save.coins < 25 && (
            <Video size={12} className="csm-ad-corner" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          className="csm-power-btn"
          onClick={handleHint}
          aria-label="Show hint"
        >
          <Lightbulb size={20} />
          <span className="csm-power-label">
            Hint{' '}
            <span className="csm-power-cost csm-tabular">
              {freeHints > 0 ? `(${freeHints})` : save.coins >= 40 ? '40$' : '1 Ad'}
            </span>
          </span>
          {freeHints === 0 && save.coins < 40 && (
            <Video size={12} className="csm-ad-corner" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          className="csm-power-btn csm-power-ad-btn"
          onClick={handleHintWithAd}
          aria-label="Watch 1 ad for a hint"
        >
          <span className="csm-power-icon-pair" aria-hidden="true">
            <Lightbulb size={18} />
            <Video size={13} className="csm-ad-inline-badge" />
          </span>
          <span className="csm-power-label">Hint 1 Ad</span>
        </button>

        <button
          type="button"
          className={`csm-power-btn ${extraTubesAdded < 2 ? 'csm-power-ad-btn' : ''}`}
          onClick={handleAddTube}
          disabled={extraTubesAdded >= 2}
          aria-label="Watch 1 ad to add an extra container"
        >
          <span className="csm-power-icon-pair" aria-hidden="true">
            <PlusCircle size={18} />
            {extraTubesAdded < 2 && <Video size={13} className="csm-ad-inline-badge" />}
          </span>
          <span className="csm-power-label">
            {extraTubesAdded >= 2 ? '+Tube Max' : '+Tube 1 Ad'}
          </span>
        </button>
      </footer>
    </div>
  );
};
