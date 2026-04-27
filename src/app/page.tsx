'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import HomePage from '@/components/lobby/HomePage';

function getUserId() {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('domino_user_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('domino_user_id', id);
  }
  return id;
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const userId = typeof window !== 'undefined' ? getUserId() : '';

  const handleCreateRoom = (playerName: string) => {
    setLoading(true);
    const socket = new WebSocket(WS_URL);

    socket.onopen = () => {
      socket.send(JSON.stringify({
        type: 'create_room',
        playerId: userId,
        playerName,
      }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'room_created') {
        socket.close();
        router.push(`/room/${data.roomCode}`);
      } else if (data.type === 'error') {
        alert(data.error);
        socket.close();
        setLoading(false);
      }
    };

    socket.onerror = () => {
      alert('Sunucuya bağlanılamadı. Lütfen daha sonra tekrar deneyin.');
      setLoading(false);
    };
  };

  const handleJoinRoom = (roomCode: string, playerName: string) => {
    setLoading(true);
    const socket = new WebSocket(WS_URL);

    socket.onopen = () => {
      socket.send(JSON.stringify({
        type: 'join_room',
        roomCode,
        playerId: userId,
        playerName,
      }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'joined_room') {
        socket.close();
        router.push(`/room/${data.roomCode}`);
      } else if (data.type === 'error') {
        alert(data.error);
        socket.close();
        setLoading(false);
      }
    };

    socket.onerror = () => {
      alert('Sunucuya bağlanılamadı. Lütfen daha sonra tekrar deneyin.');
      setLoading(false);
    };
  };

  return (
    <HomePage
      onCreateRoom={handleCreateRoom}
      onJoinRoom={handleJoinRoom}
      loading={loading}
    />
  );
}
