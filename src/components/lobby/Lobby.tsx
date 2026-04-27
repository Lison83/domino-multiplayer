'use client';

interface LobbyProps {
  roomCode: string;
  players: { id: string; name: string; connected?: boolean }[];
  currentUserId: string;
  isHost: boolean;
  onStartGame: () => void;
  onLeave: () => void;
}

export default function Lobby({
  roomCode,
  players,
  currentUserId,
  isHost,
  onStartGame,
  onLeave,
}: LobbyProps) {
  const canStart = players.length >= 2 && players.length <= 4;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-950 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Room header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2">🀄 Domino</h1>
          <p className="text-indigo-300 text-sm">Oda kodunu arkadaşlarınla paylaş</p>
        </div>

        {/* Room code card */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-6 border border-white/10">
          <div className="text-center">
            <p className="text-white/60 text-xs uppercase tracking-widest mb-2">Oda Kodu</p>
            <div className="text-5xl font-black text-white tracking-[0.3em] mb-3">
              {roomCode}
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(roomCode)}
              className="text-indigo-300 hover:text-indigo-200 text-sm transition-colors"
            >
              📋 Kodu Kopyala
            </button>
          </div>
        </div>

        {/* Players list */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 mb-6 border border-white/10">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            👥 Oyuncular ({players.length}/4)
          </h2>
          <div className="space-y-2">
            {players.map((player, i) => (
              <div
                key={player.id}
                className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-white font-medium">
                    {player.name}
                    {player.id === currentUserId && ' (Sen)'}
                  </span>
                  {player.connected ? (
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  ) : (
                    <span className="w-2 h-2 bg-red-400 rounded-full" />
                  )}
                </div>
                <span className="text-white/40 text-sm">Oyuncu {i + 1}</span>
              </div>
            ))}

            {/* Empty slots */}
            {Array.from({ length: Math.max(0, 4 - players.length) }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="flex items-center justify-between bg-white/[0.02] rounded-lg px-4 py-3 border border-dashed border-white/10"
              >
                <span className="text-white/20">Bekleniyor...</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {isHost && (
            <button
              onClick={onStartGame}
              disabled={!canStart}
              className={`
                flex-1 py-4 rounded-xl font-bold text-lg transition-all
                ${
                  canStart
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white shadow-lg shadow-orange-500/30'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                }
              `}
            >
              🎮 {canStart ? 'Oyunu Başlat' : `En az 2 oyuncu gerekli (${players.length}/4)`}
            </button>
          )}
          <button
            onClick={onLeave}
            className="px-6 py-4 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-xl font-medium transition-all border border-white/10"
          >
            Çık
          </button>
        </div>
      </div>
    </div>
  );
}
