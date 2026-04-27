import { DominoTile, Pip, TileId } from '@/types/game';

/** Generate all 28 tiles for a double-6 domino set */
export function createTileSet(): DominoTile[] {
  const tiles: DominoTile[] = [];
  for (let top = 0; top <= 6; top++) {
    for (let bottom = top; bottom <= 6; bottom++) {
      tiles.push({ id: `${top}-${bottom}`, top: top as Pip, bottom: bottom as Pip });
    }
  }
  return tiles;
}

/** Fisher-Yates shuffle */
export function shuffleTiles(tiles: DominoTile[]): DominoTile[] {
  const shuffled = [...tiles];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** Get tile by its string ID */
export function getTileById(tiles: DominoTile[], id: TileId): DominoTile | undefined {
  return tiles.find(t => t.id === id);
}

/** Remove tile from array by ID */
export function removeTile(tiles: DominoTile[], id: TileId): DominoTile[] {
  return tiles.filter(t => t.id !== id);
}

/** Check if tile is a double */
export function isDouble(tile: DominoTile): boolean {
  return tile.top === tile.bottom;
}

/** Get the pip sum of a tile */
export function tileSum(tile: DominoTile): number {
  return tile.top + tile.bottom;
}

/** Total pip count of a hand */
export function handSum(hand: DominoTile[]): number {
  return hand.reduce((sum, t) => sum + tileSum(t), 0);
}

/** Find the highest double in a hand */
export function highestDouble(hand: DominoTile[]): DominoTile | null {
  const doubles = hand.filter(isDouble);
  if (doubles.length === 0) return null;
  return doubles.reduce((a, b) => (a.top > b.top ? a : b));
}
