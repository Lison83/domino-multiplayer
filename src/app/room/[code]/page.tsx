'use client';

import { useState, useEffect, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import Lobby from '@/components/lobby/Lobby';
import GameBoard from '@/components/game/GameBoard';
import GameOver from '@/components/game/GameOver';
import type { GameState } from '@/types/game';

function getUserId() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('domino_user_id') || '';
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

export default function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const userId = getUserId();

  const [gameState, setGameState] = useState<GameState | null>(null);
  const [players, setPlayers] = useState<{ id: string; name: string }[]>([]);
  const [roomStatus, setRoomStatus] = useState<'waiting' | 'playing'>('waiting');
  const [isHost, setIsHost] = useState(false);
  const [connected, setConnected] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const userName = typeof window !== 'undefined' ? localStorage.getItem('domino_user_name') || 'Oyuncu' : 'Oyuncu';

  useEffect(() => {
    if (!userId) return;

    const socket = new WebSocket(WS_URL);
    wsRef.current = socket;
    let joined = false;

    socket.onopen = () => {
      setConnected(true);
      // Join the room
      socket.send(JSON.stringify({
        type: 'join_room',
        roomCode: code,
        playerId: userId,
        playerName: userName,
      }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case 'joined_room':
          setPlayers(data.players || []);
          setIsHost(data.isHost || false);
          setRoomStatus(data.status || 'waiting');
          if (data.gameState) {
            setGameState(data.gameState as GameState);
          }
          joined = true;
          break;

        case 'players_updated':
          setPlayers(data.players || []);
          break;

        case 'game_started':
          setRoomStatus('playing');
          setGameState(data.gameState as GameState);
          break;

        case 'state_updated':
          setGameState(data.gameState as GameState);
          break;

        case 'game_over':
          setGameState(data.gameState as GameState);
          break;

        case 'error':
          if (!joined) {
            setErrorMsg(data.error || 'Bir hata oluştu');
          } else {
            console.warn('Oyun hatası:', data.error);
          }
          break;
      }
    };

    socket.onclose = () => {
      setConnected(false);
    };

    return () => {
      socket.close();
    };
  }, [code, userId, userName]);

  const send = (data: Record<string, unknown>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  };

  const handleStartGame = () => {
    send({ type: 'start_game', roomCode: code, playerId: userId });
  };

  const handlePlayTile = (tileId: string, side: 'left' | 'right') => {
    send({ type: 'play_tile', roomCode: code, playerId: userId, tileId, side });
  };

  const handleDrawTile = () => {
    send({ type: 'draw_tile', roomCode: code, playerId: userId });
  };

  const handlePassTurn = () => {
    send({ type: 'pass_turn', roomCode: code, playerId: userId });
  };

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-indigo-950 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{errorMsg}</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-indigo-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">Sunucuya bağlanılıyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {roomStatus === 'waiting' ? (
        <Lobby
          roomCode={code}
          players={players}
          currentUserId={userId}
          isHost={isHost}
          onStartGame={handleStartGame}
          onLeave={() => router.push('/')}
        />
      ) : gameState ? (
        <>
          <GameBoard
            gameState={gameState}
            currentPlayerId={userId}
            onPlayTile={handlePlayTile}
            onDrawTile={handleDrawTile}
            onPassTurn={handlePassTurn}
          />
          {gameState.phase === 'finished' && (
            <GameOver
              gameState={gameState}
              currentPlayerId={userId}
              onPlayAgain={handleStartGame}
              onLeave={() => router.push('/')}
            />
          )}
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-white/60">
          Oyun başlatılıyor...
        </div>
      )}
    </div>
  );
}
