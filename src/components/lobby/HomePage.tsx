'use client';

import { useState } from 'react';

interface HomePageProps {
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (roomCode: string, playerName: string) => void;
  loading: boolean;
}

export default function HomePage({ onCreateRoom, onJoinRoom, loading }: HomePageProps) {
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [name, setName] = useState('');
  const [roomCode, setRoomCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (tab === 'create') {
      onCreateRoom(name.trim());
    } else {
      if (!roomCode.trim()) return;
      onJoinRoom(roomCode.trim().toUpperCase(), name.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-950 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-7xl mb-4">🀄</div>
          <h1 className="text-5xl font-black text-white mb-2 tracking-tight">
            DOMINO
          </h1>
          <p className="text-indigo-300/80 text-sm">
            Arkadaşlarınla oyna • Çevrimiçi • Multiplayer
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-white/5 rounded-xl p-1 mb-6">
          <button
            onClick={() => setTab('create')}
            className={`flex-1 py-3 rounded-lg font-semibold text-sm transition-all ${
              tab === 'create'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-white/50 hover:text-white'
            }`}
          >
            🏠 Oda Kur
          </button>
          <button
            onClick={() => setTab('join')}
            className={`flex-1 py-3 rounded-lg font-semibold text-sm transition-all ${
              tab === 'join'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-white/50 hover:text-white'
            }`}
          >
            🔗 Odaya Katıl
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
              Adın
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="İsmini gir..."
              maxLength={20}
              className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              required
            />
          </div>

          {tab === 'join' && (
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Oda Kodu
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="Örn: ABC123"
                maxLength={6}
                className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all tracking-[0.2em] text-center font-mono text-lg"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold text-lg rounded-xl transition-all shadow-lg shadow-indigo-500/25"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Yükleniyor...
              </span>
            ) : tab === 'create' ? (
              '🎮 Oda Kur ve Başla'
            ) : (
              '🚀 Oyuna Katıl'
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-white/20 text-xs mt-8">
          Double-6 Domino • 2-4 Oyuncu • Mobil Uyumlu
        </p>
      </div>
    </div>
  );
}
