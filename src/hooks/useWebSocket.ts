'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState } from '@/types/game';

type ServerMessage = {
  type: 'room_created' | 'joined_room' | 'players_updated' | 'game_started' | 'state_updated' | 'game_over' | 'error';
  roomCode?: string;
  players?: { id: string; name: string }[];
  isHost?: boolean;
  gameState?: Record<string, unknown>;
  status?: string;
  error?: string;
};

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

export function useWebSocket(playerId: string) {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const listeners = useRef<Map<string, ((data: ServerMessage) => void)[]>>(new Map());
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!playerId) return;

    const socket = new WebSocket(WS_URL);
    wsRef.current = socket;

    socket.onopen = () => {
      setConnected(true);
      setWs(socket);
    };

    socket.onmessage = (event) => {
      try {
        const data: ServerMessage = JSON.parse(event.data);
        const handlers = listeners.current.get(data.type) || [];
        handlers.forEach((fn) => fn(data));

        // Also notify wildcard listeners
        const allHandlers = listeners.current.get('*') || [];
        allHandlers.forEach((fn) => fn(data));
      } catch {
        // ignore parse errors
      }
    };

    socket.onclose = () => {
      setConnected(false);
      setWs(null);
      // Auto-reconnect after 2s
      setTimeout(() => {
        if (wsRef.current?.readyState === WebSocket.CLOSED) {
          setConnected(false);
        }
      }, 2000);
    };

    socket.onerror = () => {
      // Will trigger onclose
    };

    return () => {
      socket.close();
    };
  }, [playerId]);

  const send = useCallback(
    (data: Record<string, unknown>) => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(data));
      }
    },
    []
  );

  const on = useCallback((type: string, handler: (data: ServerMessage) => void) => {
    const existing = listeners.current.get(type) || [];
    existing.push(handler);
    listeners.current.set(type, existing);

    return () => {
      const updated = (listeners.current.get(type) || []).filter((h) => h !== handler);
      listeners.current.set(type, updated);
    };
  }, []);

  return { ws, connected, send, on };
}
