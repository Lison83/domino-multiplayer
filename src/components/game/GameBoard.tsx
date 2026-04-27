'use client';

import { GameState, PlayerId, PlacedTile } from '@/types/game';
import DominoTileComponent from './DominoTile';
import { useState, useRef, useEffect } from 'react';

interface GameBoardProps {
  gameState: GameState;
  currentPlayerId: PlayerId;
  onPlayTile: (tileId: string, side: 'left' | 'right') => void;
  onDrawTile: () => void;
  onPassTurn: () => void;
}

export default function GameBoard({
  gameState,
  currentPlayerId,
  onPlayTile,
  onDrawTile,
  onPassTurn,
}: GameBoardProps) {
  const isMyTurn = gameState.current_turn === currentPlayerId;
  const myHand = gameState.players.find((p) => p.id === currentPlayerId)?.hand || [];
  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll board to latest tile
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [gameState.board.length]);

  const handleTileClick = (tileId: string) => {
    if (!isMyTurn) return;
    setSelectedTile(selectedTile === tileId ? null : tileId);
  };

  const handlePlayOnSide = (side: 'left' | 'right') => {
    if (selectedTile) {
      onPlayTile(selectedTile, side);
      setSelectedTile(null);
    }
  };

  // Check if selected tile is playable
  const selectedTileObj = selectedTile ? myHand.find((t) => t.id === selectedTile) : null;

  const myPlayer = gameState.players.find((p) => p.id === currentPlayerId);
  const opponents = gameState.players.filter((p) => p.id !== currentPlayerId);

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-b from-green-800 via-green-700 to-green-900 overflow-hidden">
      {/* Top bar - opponents */}
      <div className="flex justify-around py-2 px-2 bg-black/20 backdrop-blur-sm">
        {opponents.map((player, idx) => (
          <div
            key={player.id}
            className={`
              flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-300
              ${gameState.current_turn === player.id
                ? 'bg-amber-400/20 ring-1 ring-amber-400 shadow-lg shadow-amber-400/20 animate-pulse-glow'
                : 'bg-black/10'
              }
            `}
          >
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                {player.name[0]}
              </div>
              <span className="text-white font-semibold text-xs sm:text-sm truncate max-w-[80px]">
                {player.name}
              </span>
            </div>
            <span className="text-white/50 text-[10px]">{player.hand.length} 🀄</span>
          </div>
        ))}
      </div>

      {/* Game info bar */}
      <div className="flex justify-between items-center px-4 py-1.5">
        <span className="text-white/60 text-xs flex items-center gap-1">
          🀄 <span className="font-mono">{gameState.boneyard.length}</span> kaldı
        </span>
        {isMyTurn ? (
          <span className="text-amber-300 text-xs font-semibold animate-pulse">Sıra sende!</span>
        ) : (
          <span className="text-white/50 text-xs">
            Sıra: <span className="text-white/80">{gameState.players.find(p => p.id === gameState.current_turn)?.name}</span>
          </span>
        )}
        <span className="text-white/40 text-xs font-mono">#{gameState.board.length} taş</span>
      </div>

      {/* Board area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-x-auto overflow-y-hidden px-2"
        style={{ scrollBehavior: 'smooth' }}
      >
        <div
          ref={boardRef}
          className="flex items-center justify-center min-h-[160px] sm:min-h-[200px] p-4"
        >
          {gameState.board.length === 0 ? (
            <div className="text-center">
              <div className="text-4xl mb-2 opacity-30">🀄</div>
              <p className="text-white/40 text-sm italic">
                {isMyTurn ? 'Elindeki taşlardan birini oyna' : 'İlk hamle bekleniyor...'}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-1 p-2">
              {gameState.board.map((placed, i) => (
                <div
                  key={`${placed.tile.id}-${i}`}
                  className={`
                    animate-slide-up
                    ${i === 0 ? 'ring-1 ring-amber-400/40 rounded-lg p-0.5' : ''}
                  `}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <DominoTileComponent
                    tile={placed.tile}
                    rotation={placed.rotation === 180 ? 0 : placed.rotation}
                    size="md"
                  />
                </div>
              ))}
              {/* Play hint indicators */}
              {isMyTurn && selectedTileObj && (
                <>
                  <button
                    onClick={() => handlePlayOnSide('left')}
                    className="px-3 py-2 bg-amber-500/80 hover:bg-amber-400 text-white text-xs font-bold rounded-xl transition-all shadow-lg hover:scale-105"
                  >
                    ← Buraya
                  </button>
                  <span className="text-white/30 text-xs">veya</span>
                  <button
                    onClick={() => handlePlayOnSide('right')}
                    className="px-3 py-2 bg-amber-500/80 hover:bg-amber-400 text-white text-xs font-bold rounded-xl transition-all shadow-lg hover:scale-105"
                  >
                    Buraya →
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Boneyard indicator */}
      <div className="flex justify-center py-1">
        <div className="flex items-center gap-2 bg-black/20 px-3 py-1 rounded-full">
          <span className="text-sm">🀄</span>
          <span className="text-white/60 text-xs font-mono">{gameState.boneyard.length}</span>
        </div>
      </div>

      {/* Player hand */}
      <div className="bg-gradient-to-t from-black/40 to-black/20 backdrop-blur-md border-t border-white/5">
        {/* My player info */}
        <div className="flex items-center justify-between px-4 py-1">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-xs font-bold text-white ring-2 ring-emerald-400/30">
              {myPlayer?.name[0]}
            </div>
            <span className="text-white font-medium text-sm">{myPlayer?.name}</span>
          </div>
          <span className="text-white/40 text-xs">{myHand.length} taş</span>
        </div>

        {/* Tiles */}
        <div className="flex items-center justify-center gap-0.5 flex-wrap px-2 pb-2 max-w-full overflow-x-auto">
          {myHand.map((tile) => (
            <div
              key={tile.id}
              className={`transition-all duration-200 ${
                selectedTile === tile.id
                  ? 'transform -translate-y-3 scale-110 z-10'
                  : isMyTurn ? 'hover:-translate-y-1' : ''
              }`}
            >
              <DominoTileComponent
                tile={tile}
                size="md"
                highlighted={selectedTile === tile.id}
                disabled={!isMyTurn}
                onClick={() => handleTileClick(tile.id)}
              />
            </div>
          ))}
        </div>

        {/* Action buttons */}
        {isMyTurn && (
          <div className="flex justify-center gap-2 px-4 pb-3">
            {!selectedTile ? (
              <>
                <button
                  onClick={onDrawTile}
                  disabled={gameState.boneyard.length === 0}
                  className="px-4 py-2.5 bg-blue-500/80 hover:bg-blue-400 disabled:bg-gray-600/50 disabled:text-gray-400 text-white font-bold rounded-xl transition-all shadow-lg text-sm flex items-center gap-1"
                >
                  🀄 Taş Çek
                </button>
                <button
                  onClick={onPassTurn}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white/50 hover:text-white/80 font-medium rounded-xl transition-all text-sm border border-white/10"
                >
                  Pas
                </button>
              </>
            ) : (
              <button
                onClick={() => setSelectedTile(null)}
                className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white font-medium rounded-xl transition-all text-sm"
              >
                İptal
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
