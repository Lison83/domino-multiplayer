// ── Domino Game Types ──

export type Pip = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type TileId = string; // "0-0", "3-5", etc.

export interface DominoTile {
  id: TileId;
  top: Pip;
  bottom: Pip;
}

export interface PlacedTile {
  tile: DominoTile;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
}

export type PlayerId = string;

export interface Player {
  id: PlayerId;
  name: string;
  hand: DominoTile[];
  score: number;
}

export type GamePhase = 'waiting' | 'playing' | 'finished';

export interface GameState {
  id: string;
  room_code: string;
  phase: GamePhase;
  players: Player[];
  board: PlacedTile[];
  boneyard: DominoTile[];
  current_turn: PlayerId;
  turn_order: PlayerId[];
  winner: PlayerId | null;
  scores: Record<PlayerId, number>;
  last_action: string | null;
}

export interface RoomInfo {
  id: string;
  code: string;
  host_id: string;
  player_count: number;
  max_players: number;
  status: 'waiting' | 'playing';
  created_at: string;
}
