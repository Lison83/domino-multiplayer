'use client';

import { GameState } from '@/types/game';

interface GameOverProps {
  gameState: GameState;
  currentPlayerId: string;
  onPlayAgain: () => void;
  onLeave: () => void;
}

export default function GameOver({
  gameState,
  currentPlayerId,
  onPlayAgain,
  onLeave,
}: GameOverProps) {
  const isWinner = gameState.winner === currentPlayerId;
  const winnerName = gameState.players.find((p) => p.id === gameState.winner)?.name || '???';

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-500">
      <div className="bg-gradient-to-br from-gray-900 to-indigo-950 rounded-3xl p-8 max-w-md w-full text-center border border-white/10 shadow-2xl">
        <div className="text-6xl mb-4">{isWinner ? '🏆' : '😔'}</div>
        <h2 className="text-3xl font-black text-white mb-2">
          {isWinner ? 'Kazandın!' : `${winnerName} Kazandı!`}
        </h2>

        <div className="mt-6 space-y-2 mb-6">
          {gameState.players.map((player) => (
            <div
              key={player.id}
              className={`
                flex justify-between items-center px-4 py-3 rounded-xl
                ${
                  player.id === gameState.winner
                    ? 'bg-amber-500/20 border border-amber-500/30'
                    : 'bg-white/5'
                }
              `}
            >
              <span className="text-white font-medium">
                {player.name} {player.id === currentPlayerId ? '(Sen)' : ''}
              </span>
              <span className="text-white/80 font-bold">
                {gameState.scores[player.id]} puan
              </span>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onPlayAgain}
            className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold rounded-xl transition-all"
          >
            🔄 Tekrar Oyna
          </button>
          <button
            onClick={onLeave}
            className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white font-medium rounded-xl transition-all border border-white/10"
          >
            Çık
          </button>
        </div>
      </div>
    </div>
  );
}
