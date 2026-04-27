import {
  GamePhase,
  GameState,
  Player,
  PlayerId,
  DominoTile,
  PlacedTile,
} from '@/types/game';
import { createTileSet, shuffleTiles, highestDouble, handSum } from './tiles';
import { canPlayTile, findValidPlays, getPlacement, getPlayableSides } from './board';

/** Create a fresh game state */
export function createGame(players: { id: string; name: string }[]): GameState {
  const tileSet = shuffleTiles(createTileSet());
  const numPlayers = players.length;
  const tilesPerPlayer = numPlayers === 2 ? 7 : numPlayers <= 4 ? 5 : 7;

  const gamePlayers: Player[] = players.map((p) => ({
    id: p.id,
    name: p.name,
    hand: [],
    score: 0,
  }));

  // Deal tiles
  const dealt = tileSet.splice(0, numPlayers * tilesPerPlayer);
  gamePlayers.forEach((player, i) => {
    player.hand = dealt.slice(i * tilesPerPlayer, (i + 1) * tilesPerPlayer);
  });

  // Determine who starts (highest double)
  let firstPlayer = 0;
  let highestDoubleVal = -1;
  gamePlayers.forEach((player, i) => {
    const hd = highestDouble(player.hand);
    if (hd && hd.top > highestDoubleVal) {
      highestDoubleVal = hd.top;
      firstPlayer = i;
    }
  });

  const turnOrder = gamePlayers.map((p) => p.id);

  return {
    id: '',
    room_code: '',
    phase: 'playing',
    players: gamePlayers,
    board: [],
    boneyard: tileSet,
    current_turn: turnOrder[firstPlayer],
    turn_order: turnOrder,
    winner: null,
    scores: {},
    last_action: null,
  };
}

/** Play a tile from a player's hand */
export function playTile(
  state: GameState,
  playerId: PlayerId,
  tileId: string,
  side: 'left' | 'right'
): { valid: boolean; state: GameState; error?: string } {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return { valid: false, state, error: 'Player not found' };

  if (state.current_turn !== playerId) {
    return { valid: false, state, error: 'Not your turn' };
  }

  const tileIndex = player.hand.findIndex((t) => t.id === tileId);
  if (tileIndex === -1) {
    return { valid: false, state, error: 'Tile not in hand' };
  }

  const tile = player.hand[tileIndex];

  if (state.board.length > 0 && !canPlayTile(state.board, tile)) {
    return { valid: false, state, error: 'Tile cannot be played' };
  }

  const placement = getPlacement(state.board, tile, side);
  if (!placement) {
    return { valid: false, state, error: 'Invalid placement' };
  }

  // Remove tile from hand
  player.hand.splice(tileIndex, 1);

  // Add to board
  const newBoard = [...state.board];
  if (side === 'left') {
    newBoard.unshift(placement);
  } else {
    newBoard.push(placement);
  }

  const newState = {
    ...state,
    board: newBoard,
    players: state.players.map((p) => (p.id === playerId ? { ...player } : p)),
    last_action: `play:${playerId}:${tileId}:${side}`,
  };

  // Check win condition
  if (player.hand.length === 0) {
    return finishGame(newState, playerId);
  }

  // Next turn
  newState.current_turn = nextPlayer(state.turn_order, playerId);

  return { valid: true, state: newState };
}

/** Draw a tile from the boneyard */
export function drawTile(
  state: GameState,
  playerId: PlayerId
): { valid: boolean; state: GameState; error?: string } {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return { valid: false, state, error: 'Player not found' };

  if (state.current_turn !== playerId) {
    return { valid: false, state, error: 'Not your turn' };
  }

  if (state.boneyard.length === 0) {
    // No tiles to draw, turn passes
    const newState = { ...state, last_action: `pass:${playerId}` };
    newState.current_turn = nextPlayer(state.turn_order, playerId);

    // Check if game is blocked
    if (isGameBlocked(newState)) {
      return finishBlockedGame(newState);
    }

    return { valid: true, state: newState };
  }

  const [drawn, ...remaining] = state.boneyard;
  player.hand.push(drawn);

  const newState = {
    ...state,
    boneyard: remaining,
    players: state.players.map((p) => (p.id === playerId ? { ...player } : p)),
    last_action: `draw:${playerId}`,
  };

  return { valid: true, state: newState };
}

/** Pass turn */
export function passTurn(
  state: GameState,
  playerId: PlayerId
): { valid: boolean; state: GameState; error?: string } {
  if (state.current_turn !== playerId) {
    return { valid: false, state, error: 'Not your turn' };
  }

  const newState = {
    ...state,
    last_action: `pass:${playerId}`,
  };
  newState.current_turn = nextPlayer(state.turn_order, playerId);

  if (isGameBlocked(newState)) {
    return finishBlockedGame(newState);
  }

  return { valid: true, state: newState };
}

/** Check if all players are blocked (no valid moves, boneyard empty) */
function isGameBlocked(state: GameState): boolean {
  return state.players.every((p) => {
    if (state.boneyard.length > 0) return false;
    return findValidPlays(state.board, p.hand).length === 0;
  });
}

function nextPlayer(turnOrder: PlayerId[], current: PlayerId): PlayerId {
  const idx = turnOrder.indexOf(current);
  return turnOrder[(idx + 1) % turnOrder.length];
}

function finishGame(state: GameState, winnerId: PlayerId) {
  const scores: Record<PlayerId, number> = {};
  state.players.forEach((p) => {
    scores[p.id] = p.id === winnerId ? 0 : handSum(p.hand);
  });

  return {
    valid: true,
    state: {
      ...state,
      phase: 'finished' as GamePhase,
      winner: winnerId,
      scores,
    },
  };
}

function finishBlockedGame(state: GameState) {
  // Lowest hand sum wins
  let lowest = Infinity;
  let winner: PlayerId = state.players[0].id;

  const scores: Record<PlayerId, number> = {};
  state.players.forEach((p) => {
    const sum = handSum(p.hand);
    scores[p.id] = sum;
    if (sum < lowest) {
      lowest = sum;
      winner = p.id;
    }
  });

  return {
    valid: true,
    state: {
      ...state,
      phase: 'finished' as GamePhase,
      winner,
      scores,
    },
  };
}

/** Serialize game state for Supabase (remove methods, keep data) */
export function serializeState(state: GameState): Record<string, unknown> {
  return JSON.parse(JSON.stringify(state));
}

/** Deserialize game state from Supabase */
export function deserializeState(data: Record<string, unknown>): GameState {
  return data as unknown as GameState;
}
