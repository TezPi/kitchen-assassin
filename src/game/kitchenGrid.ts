import type { Item, RawIngredient, StationState, StationType } from './types';

export const KITCHEN_PALETTE = {
  honeyMapleLight: '#eed19d',
  honeyMapleDark: '#dfb87d',
  tealCabinet: '#1d9a9e',
  tealCabinetDark: '#14777b',
  ivoryCounter: '#fbf4e4',
  brassSunrise: '#d4a441',
  mintArrow: '#7ae3c7',
  plumBasalt: '#2b2038',
  tomatoRed: '#e63946',
  lettuceGreen: '#4eb849',
  cheeseGold: '#f7c948',
  cobaltRibbon: '#2155b8',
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

export function worldToGrid(
  x: number,
  z: number,
  size: number = KITCHEN_GRID_SIZE,
  tileSize: number = TILE_SIZE,
): GridCoord {
  const halfOffset = (size - 1) / 2;
  return {
    col: Math.round(x / tileSize + halfOffset),
    row: Math.round(z / tileSize + halfOffset),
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

interface StationSpec {
  type: StationType;
  binIngredient?: RawIngredient;
  item?: Item;
  plateStack?: number;
}

/**
 * 10x10 workstation map directly following the Co-op Cooking Game visual specification:
 * - Back rail (row 0): 5 ingredient bins (bun, lettuce, tomato, cheese, raw_patty) + upper-right twin gas ranges
 * - Left rail (col 0): upper-left twin cutting boards + lower-left plate return, deep steel sink, clean plate rack, trash
 * - Right rail (col 9): fire extinguisher near stoves + serving conveyor belt + plating counters + trash
 * - Front rail (row 9): generous staging counters
 */
function getStationSpec(col: number, row: number): StationSpec {
  // Rear rail (row 0): bins left-to-right + twin gas stoves upper-right
  if (row === 0) {
    if (col === 2) return { type: 'bin', binIngredient: 'bun' };
    if (col === 3) return { type: 'bin', binIngredient: 'lettuce' };
    if (col === 4) return { type: 'bin', binIngredient: 'tomato' };
    if (col === 5) return { type: 'bin', binIngredient: 'cheese' };
    if (col === 6) return { type: 'bin', binIngredient: 'raw_patty' };
    if (col === 7) return { type: 'stove' };
    if (col === 8) return { type: 'stove' };
    return { type: 'counter' };
  }

  // Left rail (col 0): twin cutting boards upper-left, sink & plates lower-left
  if (col === 0) {
    if (row === 1 || row === 2) return { type: 'cutting_board' };
    if (row === 3) return { type: 'counter', item: { kind: 'plate', contents: [] } };
    if (row === 5) return { type: 'plate_return', plateStack: 0 };
    if (row === 6) return { type: 'sink' };
    if (row === 7) return { type: 'plate_rack', plateStack: 3 };
    if (row === 8) return { type: 'trash' };
    return { type: 'counter' };
  }

  // Right rail (col 9): fire extinguisher near stoves + serving conveyor belt
  if (col === 9) {
    if (row === 2) return { type: 'counter', item: { kind: 'extinguisher' } };
    if (row === 3) return { type: 'counter', item: { kind: 'plate', contents: [] } };
    if (row === 4 || row === 5) return { type: 'serving' };
    if (row === 7) return { type: 'trash' };
    return { type: 'counter' };
  }

  // Bottom rail (row 9): staging counters with one handy starter plate
  if (row === 9) {
    if (col === 5) return { type: 'counter', item: { kind: 'plate', contents: [] } };
    return { type: 'counter' };
  }

  return { type: 'counter' };
}

export function createLevelStations(): StationState[] {
  const stations: StationState[] = [];
  for (let row = 0; row < KITCHEN_GRID_SIZE; row += 1) {
    for (let col = 0; col < KITCHEN_GRID_SIZE; col += 1) {
      if (!isPerimeterCounter(col, row)) {
        continue;
      }
      const world = gridToWorld(col, row);
      const spec = getStationSpec(col, row);
      stations.push({
        id: `st-${col}-${row}`,
        col,
        row,
        worldX: world.x,
        worldZ: world.z,
        type: spec.type,
        binIngredient: spec.binIngredient,
        item: spec.item ? structuredClone(spec.item) : null,
        plateStack: spec.plateStack ?? 0,
        progress: 0,
        burnProgress: 0,
        fireLevel: 0,
        isActiveWork: false,
      });
    }
  }
  return stations;
}
