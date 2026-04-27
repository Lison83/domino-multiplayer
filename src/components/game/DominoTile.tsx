'use client';

import { DominoTile, Pip } from '@/types/game';

const PIP_POSITIONS: Record<Pip, [number, number][]> = {
  0: [],
  1: [[0.5, 0.5]],
  2: [[0.3, 0.7], [0.7, 0.3]],
  3: [[0.3, 0.7], [0.5, 0.5], [0.7, 0.3]],
  4: [[0.25, 0.25], [0.25, 0.75], [0.75, 0.25], [0.75, 0.75]],
  5: [[0.25, 0.25], [0.25, 0.75], [0.5, 0.5], [0.75, 0.25], [0.75, 0.75]],
  6: [
    [0.25, 0.2],
    [0.25, 0.5],
    [0.25, 0.8],
    [0.75, 0.2],
    [0.75, 0.5],
    [0.75, 0.8],
  ],
};

interface TileProps {
  tile: DominoTile;
  rotation?: number;
  size?: 'sm' | 'md' | 'lg';
  highlighted?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export default function DominoTileComponent({
  tile,
  rotation = 0,
  size = 'md',
  highlighted = false,
  onClick,
  disabled = false,
}: TileProps) {
  const dims = { sm: 22, md: 36, lg: 52 };
  const d = dims[size];
  const pipR = size === 'sm' ? 1.8 : size === 'md' ? 3 : 4.5;
  const isDouble = tile.top === tile.bottom;

  const renderPips = (pips: Pip, offsetY: number) =>
    PIP_POSITIONS[pips].map(([px, py], i) => (
      <circle
        key={i}
        cx={px * d}
        cy={offsetY + py * (d * 0.45)}
        r={pipR}
        fill={isDouble ? '#8b0000' : '#1a1a2e'}
      />
    ));

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative transition-all duration-200 select-none outline-none
        ${highlighted
          ? 'scale-110 z-10'
          : 'hover:scale-105'
        }
        ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer active:scale-95'}
      `}
      style={{
        width: d + 8,
        height: d * 2 + 14,
        transform: `rotate(${rotation}deg)`,
      }}
    >
      <svg
        width={d + 8}
        height={d * 2 + 14}
        viewBox={`0 0 ${d + 8} ${d * 2 + 14}`}
        className="drop-shadow-lg"
      >
        {/* Tile body with rounded corners */}
        <defs>
          <linearGradient id={`grad-${tile.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffef5" />
            <stop offset="100%" stopColor="#f0e6d3" />
          </linearGradient>
          <filter id={`shadow-${tile.id}`}>
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodOpacity="0.2" />
          </filter>
        </defs>

        {/* Main tile */}
        <rect
          x={1}
          y={1}
          width={d + 6}
          height={d * 2 + 12}
          rx={4}
          ry={4}
          fill={`url(#grad-${tile.id})`}
          stroke={highlighted ? '#f59e0b' : '#8b7355'}
          strokeWidth={highlighted ? 2 : 1}
          filter={isDouble ? `url(#shadow-${tile.id})` : undefined}
        />

        {/* Inner border */}
        <rect
          x={3}
          y={3}
          width={d + 2}
          height={d * 2 + 8}
          rx={3}
          ry={3}
          fill="none"
          stroke={isDouble ? '#8b0000' : '#b8a080'}
          strokeWidth={0.5}
        />

        {/* Divider */}
        <line
          x1={3}
          y1={d + 7}
          x2={d + 5}
          y2={d + 7}
          stroke={isDouble ? '#8b0000' : '#8b7355'}
          strokeWidth={1}
          strokeDasharray={isDouble ? 'none' : '3,2'}
        />

        {/* Top pips */}
        {renderPips(tile.top, 6)}
        {/* Bottom pips */}
        {renderPips(tile.bottom, d + 12)}

        {/* Double indicator dot */}
        {isDouble && (
          <circle cx={d + 4} cy={d + 7} r={1.5} fill="#8b0000" opacity={0.6} />
        )}
      </svg>
    </button>
  );
}
