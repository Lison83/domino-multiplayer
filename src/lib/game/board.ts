import { DominoTile, Pip, PlacedTile, TileId } from '@/types/game';

/** Open ends on the board */
export interface BoardEnds {
  left: Pip | null;
  right: Pip | null;
}

/** Get the current open pip values at both ends of the board */
export function getBoardEnds(board: PlacedTile[]): BoardEnds {
  if (board.length === 0) return { left: null, right: null };

  // Board is kept as a sequential line — first tile's exposed end is "left", last tile's is "right"
  const first = board[0];
  const last = board[board.length - 1];

  return {
    left: first.rotation === 0 || first.rotation === 90 ? first.tile.top : first.tile.bottom,
    right: last.rotation === 0 ? last.tile.bottom : last.rotation === 90 ? last.tile.top : last.tile.bottom,
  };
}

/** Can this tile be played on the board? */
export function canPlayTile(board: PlacedTile[], tile: DominoTile): boolean {
  const ends = getBoardEnds(board);
  if (ends.left === null && ends.right === null) return true; // first move
  return (
    tile.top === ends.left ||
    tile.bottom === ends.left ||
    tile.top === ends.right ||
    tile.bottom === ends.right
  );
}

/** Determine placement position and rotation for a tile played on the board */
export function getPlacement(
  board: PlacedTile[],
  tile: DominoTile,
  side: 'left' | 'right'
): PlacedTile | null {
  const ends = getBoardEnds(board);

  if (board.length === 0) {
    // First tile — place at origin
    return {
      tile,
      x: 0,
      y: 0,
      rotation: 0,
    };
  }

  const targetPip = side === 'left' ? ends.left : ends.right;
  if (targetPip === null) return null;

  // Figure out rotation to match the target pip
  let rotation: 0 | 90 | 180 | 270 = 0;
  if (tile.top === targetPip) {
    rotation = side === 'right' ? 0 : 180;
  } else if (tile.bottom === targetPip) {
    rotation = side === 'right' ? 180 : 0;
  } else {
    return null; // doesn't match
  }

  // Position based on last/first tile
  const refTile = side === 'right' ? board[board.length - 1] : board[0];
  const dx = side === 'right' ? 1 : -1;

  return {
    tile,
    x: refTile.x + dx,
    y: refTile.y,
    rotation,
  };
}

/** Find all valid plays from a hand for the current board */
export function findValidPlays(
  board: PlacedTile[],
  hand: DominoTile[]
): DominoTile[] {
  return hand.filter(t => canPlayTile(board, t));
}

/** Which sides can a tile be played on? */
export function getPlayableSides(
  board: PlacedTile[],
  tile: DominoTile
): ('left' | 'right')[] {
  const ends = getBoardEnds(board);
  const sides: ('left' | 'right')[] = [];
  if (ends.left !== null && (tile.top === ends.left || tile.bottom === ends.left)) {
    sides.push('left');
  }
  if (ends.right !== null && (tile.top === ends.right || tile.bottom === ends.right)) {
    sides.push('right');
  }
  return sides;
}
