import { WebSocketServer, WebSocket } from 'ws';
import { createGame, playTile, drawTile, passTurn, serializeState } from '../src/lib/game';
import type { GameState } from '../src/types/game';

interface Room {
  code: string;
  hostId: string;
  players: PlayerInfo[];
  gameState: GameState | null;
  status: 'waiting' | 'playing';
  createdAt: number;
}

interface PlayerInfo {
  id: string;
  name: string;
  ws: WebSocket;
}

interface ClientMessage {
  type: 'create_room' | 'join_room' | 'start_game' | 'play_tile' | 'draw_tile' | 'pass_turn' | 'leave_room';
  roomCode?: string;
  playerId?: string;
  playerName?: string;
  tileId?: string;
  side?: 'left' | 'right';
}

class DominoServer {
  private rooms: Map<string, Room> = new Map();
  private playerRooms: Map<string, string> = new Map(); // playerId -> roomCode

  constructor(port: number) {
    const wss = new WebSocketServer({ port });
    console.log(`🀄 Domino sunucusu çalışıyor → ws://localhost:${port}`);

    // Clean up inactive rooms every 5 minutes
    setInterval(() => this.cleanupRooms(), 5 * 60 * 1000);

    wss.on('connection', (ws) => {
      console.log('Yeni bağlantı');

      ws.on('message', (data) => {
        try {
          const msg: ClientMessage = JSON.parse(data.toString());
          this.handleMessage(ws, msg);
        } catch (err) {
          ws.send(JSON.stringify({ type: 'error', error: 'Geçersiz mesaj' }));
        }
      });

      ws.on('close', () => {
        this.handleDisconnect(ws);
      });
    });
  }

  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return this.rooms.has(code) ? this.generateCode() : code;
  }

  private send(ws: WebSocket, data: Record<string, unknown>) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }

  private broadcast(room: Room, data: Record<string, unknown>, excludeId?: string) {
    room.players.forEach((p) => {
      if (p.id !== excludeId) {
        this.send(p.ws, data);
      }
    });
  }

  private broadcastAll(room: Room, data: Record<string, unknown>) {
    room.players.forEach((p) => this.send(p.ws, data));
  }

  private handleMessage(ws: WebSocket, msg: ClientMessage) {
    switch (msg.type) {
      case 'create_room':
        this.createRoom(ws, msg.playerId!, msg.playerName!);
        break;
      case 'join_room':
        this.joinRoom(ws, msg.roomCode!, msg.playerId!, msg.playerName!);
        break;
      case 'start_game':
        this.startGame(ws, msg.roomCode!, msg.playerId!);
        break;
      case 'play_tile':
        this.handlePlayTile(ws, msg.roomCode!, msg.playerId!, msg.tileId!, msg.side!);
        break;
      case 'draw_tile':
        this.handleDrawTile(ws, msg.roomCode!, msg.playerId!);
        break;
      case 'pass_turn':
        this.handlePassTurn(ws, msg.roomCode!, msg.playerId!);
        break;
      case 'leave_room':
        this.handleLeave(ws, msg.roomCode!, msg.playerId!);
        break;
    }
  }

  private createRoom(ws: WebSocket, playerId: string, playerName: string) {
    const code = this.generateCode();
    const room: Room = {
      code,
      hostId: playerId,
      players: [{ id: playerId, name: playerName, ws }],
      gameState: null,
      status: 'waiting',
      createdAt: Date.now(),
    };

    this.rooms.set(code, room);
    this.playerRooms.set(playerId, code);

    this.send(ws, {
      type: 'room_created',
      roomCode: code,
      players: room.players.map((p) => ({ id: p.id, name: p.name })),
      isHost: true,
    });

    console.log(`Oda kuruldu: ${code} - ${playerName}`);
  }

  private joinRoom(ws: WebSocket, roomCode: string, playerId: string, playerName: string) {
    const code = roomCode.toUpperCase();
    const room = this.rooms.get(code);

    if (!room) {
      this.send(ws, { type: 'error', error: 'Oda bulunamadı' });
      return;
    }

    if (room.status !== 'waiting') {
      this.send(ws, { type: 'error', error: 'Oyun zaten başlamış' });
      return;
    }

    if (room.players.length >= 4) {
      this.send(ws, { type: 'error', error: 'Oda dolu (max 4 kişi)' });
      return;
    }

    // Check if already in room
    if (room.players.some((p) => p.id === playerId)) {
      this.send(ws, {
        type: 'joined_room',
        roomCode: code,
        players: room.players.map((p) => ({ id: p.id, name: p.name })),
        isHost: room.hostId === playerId,
        gameState: room.gameState ? serializeState(room.gameState) : null,
        status: room.status,
      });
      return;
    }

    room.players.push({ id: playerId, name: playerName, ws });
    this.playerRooms.set(playerId, code);

    // Notify everyone
    const playersInfo = room.players.map((p) => ({ id: p.id, name: p.name }));

    this.broadcastAll(room, {
      type: 'players_updated',
      roomCode: code,
      players: playersInfo,
    });

    this.send(ws, {
      type: 'joined_room',
      roomCode: code,
      players: playersInfo,
      isHost: room.hostId === playerId,
      gameState: null,
      status: room.status,
    });

    console.log(`${playerName} odaya katıldı: ${code} (${room.players.length}/4)`);
  }

  private startGame(ws: WebSocket, roomCode: string, playerId: string) {
    const room = this.rooms.get(roomCode?.toUpperCase() || '');
    if (!room) return;

    if (room.hostId !== playerId) {
      this.send(ws, { type: 'error', error: 'Sadece oda sahibi başlatabilir' });
      return;
    }

    if (room.players.length < 2) {
      this.send(ws, { type: 'error', error: 'En az 2 oyuncu gerekli' });
      return;
    }

    const game = createGame(room.players.map((p) => ({ id: p.id, name: p.name })));
    room.gameState = game;
    room.status = 'playing';

    // Send individual game states (each player only sees their own hand)
    room.players.forEach((player) => {
      const playerState = this.getPlayerView(game, player.id);
      this.send(player.ws, {
        type: 'game_started',
        gameState: playerState,
      });
    });

    console.log(`Oyun başladı: ${roomCode} - ${room.players.length} oyuncu`);
  }

  private handlePlayTile(ws: WebSocket, roomCode: string, playerId: string, tileId: string, side: 'left' | 'right') {
    const room = this.rooms.get(roomCode?.toUpperCase() || '');
    if (!room?.gameState) return;

    const result = playTile(room.gameState, playerId, tileId, side);
    if (!result.valid) {
      this.send(ws, { type: 'error', error: result.error });
      return;
    }

    room.gameState = result.state;

    // Check game over
    if (result.state.phase === 'finished') {
      room.status = 'waiting'; // Reset for next game
      room.players.forEach((p) => {
        this.send(p.ws, {
          type: 'game_over',
          gameState: this.getPlayerView(result.state, p.id),
        });
      });
      return;
    }

    // Broadcast updated state
    room.players.forEach((p) => {
      this.send(p.ws, {
        type: 'state_updated',
        gameState: this.getPlayerView(room.gameState!, p.id),
      });
    });
  }

  private handleDrawTile(ws: WebSocket, roomCode: string, playerId: string) {
    const room = this.rooms.get(roomCode?.toUpperCase() || '');
    if (!room?.gameState) return;

    const result = drawTile(room.gameState, playerId);
    if (!result.valid) {
      this.send(ws, { type: 'error', error: result.error });
      return;
    }

    room.gameState = result.state;

    if (result.state.phase === 'finished') {
      room.status = 'waiting';
      room.players.forEach((p) => {
        this.send(p.ws, {
          type: 'game_over',
          gameState: this.getPlayerView(result.state, p.id),
        });
      });
      return;
    }

    room.players.forEach((p) => {
      this.send(p.ws, {
        type: 'state_updated',
        gameState: this.getPlayerView(room.gameState!, p.id),
      });
    });
  }

  private handlePassTurn(ws: WebSocket, roomCode: string, playerId: string) {
    const room = this.rooms.get(roomCode?.toUpperCase() || '');
    if (!room?.gameState) return;

    const result = passTurn(room.gameState, playerId);
    if (!result.valid) {
      this.send(ws, { type: 'error', error: result.error });
      return;
    }

    room.gameState = result.state;

    if (result.state.phase === 'finished') {
      room.status = 'waiting';
      room.players.forEach((p) => {
        this.send(p.ws, {
          type: 'game_over',
          gameState: this.getPlayerView(result.state, p.id),
        });
      });
    } else {
      room.players.forEach((p) => {
        this.send(p.ws, {
          type: 'state_updated',
          gameState: this.getPlayerView(room.gameState!, p.id),
        });
      });
    }
  }

  private handleLeave(ws: WebSocket, roomCode: string, playerId: string) {
    const room = this.rooms.get(roomCode?.toUpperCase() || '');
    if (!room) return;

    room.players = room.players.filter((p) => p.id !== playerId);
    this.playerRooms.delete(playerId);

    if (room.players.length === 0) {
      this.rooms.delete(room.code);
      console.log(`Oda silindi: ${roomCode}`);
      return;
    }

    // Reassign host if host left
    if (room.hostId === playerId && room.players.length > 0) {
      room.hostId = room.players[0].id;
    }

    this.broadcastAll(room, {
      type: 'players_updated',
      roomCode,
      players: room.players.map((p) => ({ id: p.id, name: p.name })),
    });
  }

  private handleDisconnect(ws: WebSocket) {
    const roomCode = [...this.playerRooms.entries()].find(([, v]) => {
      const room = this.rooms.get(v);
      return room?.players.some((p) => p.ws === ws);
    })?.[1];

    if (!roomCode) return;

    const room = this.rooms.get(roomCode);
    if (!room) return;

    const player = room.players.find((p) => p.ws === ws);
    if (player) {
      this.handleLeave(ws, roomCode, player.id);
    }
  }

  private getPlayerView(state: GameState, playerId: string): Record<string, unknown> {
    // Return game state but hide other players' hands
    const view = serializeState(state) as Record<string, unknown>;
    if (Array.isArray(view.players)) {
      view.players = (view.players as Array<Record<string, unknown>>).map((p) => ({
        ...p,
        hand: p.id === playerId ? p.hand : (p.hand as Array<unknown>).length, // Only show count
      }));
    }
    return view;
  }

  private cleanupRooms() {
    const now = Date.now();
    const timeout = 30 * 60 * 1000; // 30 minutes
    let cleaned = 0;

    this.rooms.forEach((room, code) => {
      if (room.players.length === 0 || (now - room.createdAt > timeout && room.status === 'waiting')) {
        this.rooms.delete(code);
        cleaned++;
      }
    });

    if (cleaned > 0) console.log(`Temizlendi: ${cleaned} oda`);
  }
}

// Start server
const port = parseInt(process.env.PORT || '3001', 10);
new DominoServer(port);
