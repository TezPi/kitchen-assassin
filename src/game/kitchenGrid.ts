export const KITCHEN_PALETTE = {
  honeyMapleLight: '#eed19d',
  honeyMapleDark: '#dfb87d',
  tealCabinet: '#1d9a9e',
  ivoryCounter: '#fbf4e4',
  brassSunrise: '#d4a441',
  mintArrow: '#7ae3c7',
  plumBasalt: '#2b2038',
} as const;

export const KITCHEN_GRID_SIZE = 10;
export const TILE_SIZE = 1;

export type TileKind = 'floor' | 'counter' | 'turntable';

export interface GridCoord {
  col: number;
  row: number;
}

export interface WorldPoint {
  x: number;
  z: number;
}

export function isPerimeterCounter(
  col: number,
  row: number,
  size: number = KITCHEN_GRID_SIZE,
): boolean {
  return col === 0 || row === 0 || col === size - 1 || row === size - 1;
}

export function isTurntableTile(
  col: number,
  row: number,
  size: number = KITCHEN_GRID_SIZE,
): boolean {
  const half = size / 2;
  return (col === half - 1 || col === half) && (row === half - 1 || row === half);
}

export function getTileKind(
  col: number,
  row: number,
  size: number = KITCHEN_GRID_SIZE,
): TileKind {
  if (isPerimeterCounter(col, row, size)) {
    return 'counter';
  }
  if (isTurntableTile(col, row, size)) {
    return 'turntable';
  }
  return 'floor';
}

export function isWalkableTile(
  col: number,
  row: number,
  size: number = KITCHEN_GRID_SIZE,
): boolean {
  if (col < 0 || row < 0 || col >= size || row >= size) {
    return false;
  }
  return getTileKind(col, row, size) === 'floor';
}

export function gridToWorld(
  col: number,
  row: number,
  size: number = KITCHEN_GRID_SIZE,
  tileSize: number = TILE_SIZE,
): WorldPoint {
  const halfOffset = (size - 1) / 2;
  return {
    x: (col - halfOffset) * tileSize,
    z: (row - halfOffset) * tileSize,
  };
}

export function createStarterKitchenLayout(size: number = KITCHEN_GRID_SIZE): {
  coord: GridCoord;
  kind: TileKind;
  world: WorldPoint;
}[] {
  const tiles: { coord: GridCoord; kind: TileKind; world: WorldPoint }[] = [];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      tiles.push({
        coord: { col, row },
        kind: getTileKind(col, row, size),
        world: gridToWorld(col, row, size),
      });
    }
  }
  return tiles;
}
