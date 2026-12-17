import React from 'react';
import { getTopRunCount, isContainerComplete, TUBE_CAPACITY } from '../game/levelGenerator';
import { ContainerState, GameMode, SkinDefinition } from '../game/types';

interface ContainerVisualProps {
  mode: GameMode;
  skin: SkinDefinition;
  items: ContainerState;
  isSelected: boolean;
  isInvalidShake: boolean;
  hintRole: 'source' | 'target' | null;
  colorblind: boolean;
  compact?: boolean;
  onClick?: () => void;
  containerRef?: (el: HTMLButtonElement | null) => void;
  isPourSource?: boolean;
  previewOnly?: boolean;
}

export const ContainerVisual: React.FC<ContainerVisualProps> = ({
  mode,
  skin,
  items,
  isSelected,
  isInvalidShake,
  hintRole,
  colorblind,
  compact = false,
  onClick,
  containerRef,
  isPourSource = false,
  previewOnly = false,
}) => {
  const complete = isContainerComplete(items);
  const topRun = getTopRunCount(items);
  const uid = React.useId().replace(/:/g, '');

  // Determine which slots are "lifted" when selected (all contiguous matching top items)
  const liftedFromIndex = isSelected ? items.length - topRun : items.length;

  const slotHeight = 31;
  const baseBottomY = 162;

  const getSlotY = (slotIndex: number) => baseBottomY - (slotIndex + 1) * slotHeight;

  const renderColorblindSymbol = (colorIdx: number, cx: number, cy: number) => {
    if (!colorblind) return null;
    const swatch = skin.palette[colorIdx % skin.palette.length];
    return (
      <g pointerEvents="none">
        <circle cx={cx} cy={cy} r={7.5} fill="rgba(0,0,0,0.34)" />
        <text
          x={cx}
          y={cy + 3.5}
          textAnchor="middle"
          fontSize="10"
          fontWeight="800"
          fill="#ffffff"
        >
          {swatch.symbol}
        </text>
      </g>
    );
  };

  const renderLiquid = () => {
    const tubeLeft = 18;
    const tubeWidth = 44;
    const tubeTop = 34;
    const tubeBottom = 168;
    const radius = 20;

    // Group contiguous layers slightly for clean rendering, or draw slot-by-slot seamlessly
    return (
      <g className={isSelected ? 'csm-liquid-lift' : ''}>
        <defs>
          <clipPath id={`clip-${uid}`}>
            <path
              d={`M ${tubeLeft} ${tubeTop + 4} L ${tubeLeft} ${tubeBottom - radius} A ${radius} ${radius} 0 0 0 ${tubeLeft + tubeWidth} ${tubeBottom - radius} L ${tubeLeft + tubeWidth} ${tubeTop + 4} Z`}
            />
          </clipPath>
          <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
            <stop offset="22%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="78%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.28)" />
          </linearGradient>
        </defs>

        {/* Glass back fill */}
        <path
          d={`M ${tubeLeft} ${tubeTop + 2} L ${tubeLeft} ${tubeBottom - radius} A ${radius} ${radius} 0 0 0 ${tubeLeft + tubeWidth} ${tubeBottom - radius} L ${tubeLeft + tubeWidth} ${tubeTop + 2}`}
          fill={skin.containerFill}
        />

        {/* Liquid layers clipped inside flask */}
        <g clipPath={`url(#clip-${uid})`}>
          {items.map((colorIdx, idx) => {
            const swatch = skin.palette[colorIdx % skin.palette.length];
            const y = getSlotY(idx) - 2;
            const h = slotHeight + 6;
            const isTop = idx === items.length - 1;
            const isLifted = idx >= liftedFromIndex;
            return (
              <g key={idx} opacity={isLifted && isSelected ? 0.96 : 1}>
                <rect
                  x={tubeLeft - 2}
                  y={y}
                  width={tubeWidth + 4}
                  height={h}
                  fill={swatch.base}
                />
                {/* Depth shading */}
                <rect
                  x={tubeLeft + tubeWidth * 0.62}
                  y={y}
                  width={tubeWidth * 0.4}
                  height={h}
                  fill={swatch.dark}
                  opacity={0.35}
                />
                {/* Specular band */}
                <rect
                  x={tubeLeft + 5}
                  y={y}
                  width={6}
                  height={h}
                  fill={swatch.light}
                  opacity={0.35}
                />
                {/* Meniscus top highlight */}
                {isTop && (
                  <ellipse
                    cx={tubeLeft + tubeWidth / 2}
                    cy={y + 2}
                    rx={tubeWidth / 2}
                    ry={4.5}
                    fill={swatch.light}
                    opacity={0.78}
                  />
                )}
                {renderColorblindSymbol(colorIdx, tubeLeft + tubeWidth / 2, y + slotHeight / 2)}
              </g>
            );
          })}
        </g>

        {/* Glass shine overlay */}
        <path
          d={`M ${tubeLeft} ${tubeTop + 2} L ${tubeLeft} ${tubeBottom - radius} A ${radius} ${radius} 0 0 0 ${tubeLeft + tubeWidth} ${tubeBottom - radius} L ${tubeLeft + tubeWidth} ${tubeTop + 2}`}
          fill={`url(#glass-${uid})`}
          stroke={isSelected ? skin.accentColor : skin.containerStroke}
          strokeWidth={isSelected ? 3 : 2.2}
        />

        {/* Vertical specular streak */}
        <rect
          x={tubeLeft + 6}
          y={tubeTop + 10}
          width={3.5}
          height={112}
          rx={2}
          fill="rgba(255,255,255,0.52)"
        />

        {/* Flared flask rim */}
        <rect
          x={tubeLeft - 4}
          y={tubeTop - 3}
          width={tubeWidth + 8}
          height={8}
          rx={4}
          fill={skin.isDark ? 'rgba(226,232,240,0.22)' : 'rgba(255,255,255,0.85)'}
          stroke={isSelected ? skin.accentColor : skin.containerStroke}
          strokeWidth={2}
        />

        {/* Cork stopper when complete */}
        {complete && (
          <g>
            <path
              d={`M ${tubeLeft + 9} ${tubeTop - 13} L ${tubeLeft + tubeWidth - 9} ${tubeTop - 13} L ${tubeLeft + tubeWidth - 6} ${tubeTop + 1} L ${tubeLeft + 6} ${tubeTop + 1} Z`}
              fill="#d97706"
              stroke="#92400e"
              strokeWidth={1.5}
            />
            <ellipse cx={40} cy={tubeTop - 13} rx={13} ry={3} fill="#fbbf24" />
          </g>
        )}
      </g>
    );
  };

  const renderBall = () => {
    const tubeLeft = 18;
    const tubeWidth = 44;
    const tubeTop = 38;
    const tubeBottom = 168;
    const radius = 21;
    const isBrass = skin.id === 'ball_marble';

    return (
      <g>
        <defs>
          {skin.palette.map((sw, ci) => (
            <radialGradient key={ci} id={`ball-${uid}-${ci}`} cx="34%" cy="30%" r="65%">
              <stop offset="0%" stopColor={sw.light} />
              <stop offset="48%" stopColor={sw.base} />
              <stop offset="100%" stopColor={sw.dark} />
            </radialGradient>
          ))}
        </defs>

        {/* Cylinder back */}
        <path
          d={`M ${tubeLeft} ${tubeTop} L ${tubeLeft} ${tubeBottom - radius} A ${radius} ${radius} 0 0 0 ${tubeLeft + tubeWidth} ${tubeBottom - radius} L ${tubeLeft + tubeWidth} ${tubeTop}`}
          fill={skin.containerFill}
          stroke={isSelected ? skin.accentColor : skin.containerStroke}
          strokeWidth={isSelected ? 3 : 2.2}
        />

        {/* Balls */}
        {items.map((colorIdx, idx) => {
          const swatch = skin.palette[colorIdx % skin.palette.length];
          const isLifted = isSelected && idx >= liftedFromIndex;
          const cy = getSlotY(idx) + slotHeight / 2 - (isLifted ? 24 : 0);
          const cx = 40;
          const r = 14.8;
          return (
            <g
              key={idx}
              style={{
                transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={`url(#ball-${uid}-${colorIdx % skin.palette.length})`}
                stroke="rgba(0,0,0,0.16)"
                strokeWidth={1}
              />
              {/* Marble vein for Royal Marble skin */}
              {isBrass && (
                <path
                  d={`M ${cx - 9} ${cy - 4} Q ${cx - 1} ${cy + 5} ${cx + 9} ${cy - 2}`}
                  fill="none"
                  stroke="rgba(255,255,255,0.34)"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              )}
              {/* Glossy crescent */}
              <ellipse
                cx={cx - 4.5}
                cy={cy - 5}
                rx={4.5}
                ry={2.6}
                transform={`rotate(-30 ${cx - 4.5} ${cy - 5})`}
                fill="rgba(255,255,255,0.68)"
              />
              {renderColorblindSymbol(colorIdx, cx, cy)}
              {isLifted && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 2.5}
                  fill="none"
                  stroke={swatch.light}
                  strokeWidth={1.6}
                  opacity={0.7}
                />
              )}
            </g>
          );
        })}

        {/* Front specular highlight */}
        <rect
          x={tubeLeft + 6}
          y={tubeTop + 8}
          width={3}
          height={108}
          rx={1.5}
          fill="rgba(255,255,255,0.42)"
          pointerEvents="none"
        />

        {/* Rim */}
        <rect
          x={tubeLeft - 4}
          y={tubeTop - 3}
          width={tubeWidth + 8}
          height={7}
          rx={3.5}
          fill={isBrass ? '#f59e0b' : skin.isDark ? 'rgba(226,232,240,0.28)' : 'rgba(255,255,255,0.9)'}
          stroke={isSelected ? skin.accentColor : skin.containerStroke}
          strokeWidth={1.8}
        />

        {/* Complete cap */}
        {complete && (
          <path
            d={`M ${tubeLeft + 4} ${tubeTop - 4} Q 40 ${tubeTop - 16} ${tubeLeft + tubeWidth - 4} ${tubeTop - 4} Z`}
            fill={isBrass ? '#fbbf24' : '#38bdf8'}
            opacity={0.88}
          />
        )}
      </g>
    );
  };

  const renderNut = () => {
    const isGold = skin.id === 'nut_gold';
    const boltColor = isGold ? '#d97706' : '#94a3b8';
    const boltDark = isGold ? '#78350f' : '#475569';
    const boltLight = isGold ? '#fde68a' : '#e2e8f0';

    return (
      <g>
        {/* Base flange */}
        <rect
          x={14}
          y={163}
          width={52}
          height={10}
          rx={4}
          fill={boltDark}
          stroke={isSelected ? skin.accentColor : 'rgba(0,0,0,0.28)'}
          strokeWidth={isSelected ? 2 : 1.2}
        />
        <rect x={16} y={164} width={48} height={3.5} rx={2} fill={boltLight} opacity={0.45} />

        {/* Vertical threaded bolt shaft */}
        <rect
          x={32}
          y={34}
          width={16}
          height={130}
          rx={6}
          fill={boltColor}
          stroke={boltDark}
          strokeWidth={1.4}
        />
        <rect x={34} y={36} width={4} height={126} rx={2} fill={boltLight} opacity={0.55} />

        {/* Bolt threads */}
        {Array.from({ length: 13 }).map((_, t) => (
          <line
            key={t}
            x1={32.5}
            y1={42 + t * 9.2}
            x2={47.5}
            y2={45 + t * 9.2}
            stroke={boltDark}
            strokeWidth={1.6}
            opacity={0.5}
          />
        ))}

        {/* Stacked Hex Nuts */}
        {items.map((colorIdx, idx) => {
          const sw = skin.palette[colorIdx % skin.palette.length];
          const isLifted = isSelected && idx >= liftedFromIndex;
          const y = getSlotY(idx) + 3 - (isLifted ? 24 : 0);
          const h = 24;
          const w = 46;
          const x = 40 - w / 2;
          return (
            <g key={idx}>
              {/* Outer hex nut body */}
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx={5}
                fill={sw.base}
                stroke={sw.dark}
                strokeWidth={1.6}
              />
              {/* Left facet */}
              <rect x={x + 1} y={y + 1.5} width={11} height={h - 3} rx={3} fill={sw.light} opacity={0.42} />
              {/* Right facet */}
              <rect x={x + w - 12} y={y + 1.5} width={11} height={h - 3} rx={3} fill={sw.dark} opacity={0.45} />
              {/* Vertical chamfer lines */}
              <line x1={x + 12} y1={y + 1} x2={x + 12} y2={y + h - 1} stroke="rgba(255,255,255,0.45)" strokeWidth={1.2} />
              <line x1={x + w - 12} y1={y + 1} x2={x + w - 12} y2={y + h - 1} stroke="rgba(0,0,0,0.3)" strokeWidth={1.2} />
              {/* Top rim gleam */}
              <rect x={x + 3} y={y + 2} width={w - 6} height={3} rx={1.5} fill="rgba(255,255,255,0.45)" />
              {renderColorblindSymbol(colorIdx, 40, y + h / 2)}
            </g>
          );
        })}

        {/* Locking cap when complete */}
        {complete && (
          <g>
            <rect x={28} y={24} width={24} height={11} rx={4} fill={boltLight} stroke={boltDark} strokeWidth={1.5} />
            <circle cx={40} cy={29.5} r={2.5} fill={boltDark} />
          </g>
        )}
      </g>
    );
  };

  const renderRing = () => {
    const isTropic = skin.id === 'ring_tropic';
    const pegBase = isTropic ? '#78350f' : '#d9a86c';
    const pegDark = isTropic ? '#451a03' : '#9c6b34';
    const pegLight = isTropic ? '#b45309' : '#f3d5a5';

    return (
      <g>
        {/* Wooden base plinth */}
        <rect
          x={12}
          y={162}
          width={56}
          height={11}
          rx={5}
          fill={pegDark}
          stroke={isSelected ? skin.accentColor : 'rgba(0,0,0,0.2)'}
          strokeWidth={isSelected ? 2 : 1}
        />
        <rect x={14} y={163} width={52} height={4} rx={2} fill={pegLight} opacity={0.5} />

        {/* Tapered wooden peg */}
        <path
          d="M 35 34 Q 40 28 45 34 L 47 163 L 33 163 Z"
          fill={pegBase}
          stroke={pegDark}
          strokeWidth={1.4}
        />
        <path d="M 36.5 36 L 35.5 161" stroke={pegLight} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />

        {/* Stacked Torus Rings */}
        {items.map((colorIdx, idx) => {
          const sw = skin.palette[colorIdx % skin.palette.length];
          const isLifted = isSelected && idx >= liftedFromIndex;
          const y = getSlotY(idx) + 3 - (isLifted ? 24 : 0);
          const h = 23;
          const w = 50;
          const x = 40 - w / 2;
          return (
            <g key={idx}>
              {/* Ring outer capsule */}
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx={11.5}
                fill={sw.base}
                stroke={sw.dark}
                strokeWidth={1.4}
              />
              {/* Bottom shadow curve */}
              <rect
                x={x + 2}
                y={y + h - 8}
                width={w - 4}
                height={6}
                rx={3}
                fill={sw.dark}
                opacity={0.34}
              />
              {/* Satin highlight arc */}
              <rect
                x={x + 6}
                y={y + 3}
                width={w - 12}
                height={4.5}
                rx={2.25}
                fill={sw.light}
                opacity={0.72}
              />
              {/* Center peg cutout illusion */}
              <rect x={34} y={y + 1} width={12} height={3} rx={1.5} fill={pegDark} opacity={0.45} />
              {renderColorblindSymbol(colorIdx, 40, y + h / 2 + 0.5)}
            </g>
          );
        })}

        {/* Star finial when complete */}
        {complete && (
          <circle cx={40} cy={27} r={6} fill="#fbbf24" stroke="#b45309" strokeWidth={1.5} />
        )}
      </g>
    );
  };

  const renderModeSvg = () => {
    switch (mode) {
      case 'liquid':
        return renderLiquid();
      case 'ball':
        return renderBall();
      case 'nut':
        return renderNut();
      case 'ring':
        return renderRing();
    }
  };

  const content = (
    <svg
      viewBox="0 0 80 184"
      className={`csm-container-svg ${isPourSource ? 'csm-pouring-tilt' : ''}`}
      aria-hidden="true"
    >
      {/* Hint glow ring */}
      {hintRole && (
        <rect
          x={6}
          y={4}
          width={68}
          height={176}
          rx={18}
          fill="none"
          stroke={hintRole === 'source' ? '#f59e0b' : '#10b981'}
          strokeWidth={3}
          strokeDasharray="6 4"
          className="csm-hint-dash"
        />
      )}

      {/* Subtle completion badge */}
      {complete && (
        <g className="csm-complete-badge">
          <circle cx={64} cy={22} r={9} fill="#10b981" stroke="#ffffff" strokeWidth={1.8} />
          <path
            d="M 60 22 L 63 25 L 68.5 19"
            fill="none"
            stroke="#ffffff"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {renderModeSvg()}
    </svg>
  );

  if (previewOnly) {
    return <div className={`csm-container-preview ${compact ? 'is-compact' : ''}`}>{content}</div>;
  }

  const labelColor =
    items.length > 0 ? skin.palette[items[items.length - 1] % skin.palette.length].name : 'Empty';

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={onClick}
      className={`csm-container-btn ${isSelected ? 'is-selected' : ''} ${
        isInvalidShake ? 'is-invalid-shake' : ''
      } ${complete ? 'is-complete' : ''} ${hintRole ? `is-hint-${hintRole}` : ''}`}
      aria-label={`Container with ${items.length} of ${TUBE_CAPACITY} items, top ${labelColor}${
        complete ? ', complete' : ''
      }`}
    >
      {hintRole && (
        <span className={`csm-hint-tag csm-hint-${hintRole}`}>
          {hintRole === 'source' ? 'TAP' : 'DROP'}
        </span>
      )}
      {content}
    </button>
  );
};
