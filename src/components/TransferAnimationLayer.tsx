import React from 'react';
import { ActiveTransfer, SkinDefinition } from '../game/types';

interface TransferAnimationLayerProps {
  transfer: ActiveTransfer | null;
  skin: SkinDefinition;
}

export const TransferAnimationLayer: React.FC<TransferAnimationLayerProps> = ({
  transfer,
  skin,
}) => {
  if (!transfer) return null;

  const swatch = skin.palette[transfer.color % skin.palette.length];
  const { fromRect, toRect, mode } = transfer;

  const startX = fromRect.left + fromRect.width / 2;
  const startY = fromRect.top + fromRect.height * 0.14;
  const endX = toRect.left + toRect.width / 2;
  const endY = toRect.top + toRect.height * 0.24;

  if (mode === 'liquid') {
    const midX = (startX + endX) / 2;
    const peakY = Math.min(startY, endY) - 34;
    const pathD = `M ${startX} ${startY} Q ${midX} ${peakY} ${endX} ${endY}`;

    return (
      <div className="csm-transfer-overlay" aria-hidden="true">
        <svg className="csm-transfer-svg">
          <path
            d={pathD}
            fill="none"
            stroke={swatch.base}
            strokeWidth={9}
            strokeLinecap="round"
            className="csm-pour-stream"
          />
          <path
            d={pathD}
            fill="none"
            stroke={swatch.light}
            strokeWidth={3}
            strokeLinecap="round"
            className="csm-pour-stream"
          />
          <circle cx={endX} cy={endY} r={8} fill={swatch.light} className="csm-pour-splash" />
        </svg>
      </div>
    );
  }

  // Piece flight arc for ball / nut / ring (supports multi-unit matching group)
  const dx = endX - startX;
  const dy = endY - startY;
  const pieces = Array.from({ length: Math.max(1, transfer.count) });

  return (
    <div className="csm-transfer-overlay" aria-hidden="true">
      <div
        className="csm-flying-piece"
        style={
          {
            left: `${startX}px`,
            top: `${startY}px`,
            '--dx': `${dx}px`,
            '--dy': `${dy}px`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
          } as React.CSSProperties
        }
      >
        {pieces.map((_, pIdx) => (
          <React.Fragment key={pIdx}>
            {mode === 'ball' && (
              <div
                className="csm-fly-ball"
                style={{
                  background: `radial-gradient(circle at 32% 28%, ${swatch.light}, ${swatch.base} 55%, ${swatch.dark})`,
                  boxShadow: `0 8px 18px ${swatch.glow}`,
                }}
              />
            )}
            {mode === 'nut' && (
              <div
                className="csm-fly-nut"
                style={{
                  background: `linear-gradient(90deg, ${swatch.light} 0%, ${swatch.base} 30%, ${swatch.base} 70%, ${swatch.dark} 100%)`,
                  borderColor: swatch.dark,
                  boxShadow: `0 6px 16px ${swatch.glow}`,
                }}
              />
            )}
            {mode === 'ring' && (
              <div
                className="csm-fly-ring"
                style={{
                  background: `linear-gradient(180deg, ${swatch.light} 0%, ${swatch.base} 50%, ${swatch.dark} 100%)`,
                  borderColor: swatch.dark,
                  boxShadow: `0 6px 16px ${swatch.glow}`,
                }}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
