import { describe, expect, it } from 'vitest';
import {
  KITCHEN_GRID_SIZE,
  createStarterKitchenLayout,
  getTileKind,
  gridToWorld,
  isWalkableTile,
} from './kitchenGrid';

describe('kitchenGrid', () => {
  it('builds a 10x10 tile layout with perimeter counters and a 2x2 central turntable', () => {
    const layout = createStarterKitchenLayout();
    expect(layout).toHaveLength(KITCHEN_GRID_SIZE * KITCHEN_GRID_SIZE);

    const counters = layout.filter((tile) => tile.kind === 'counter');
    const turntable = layout.filter((tile) => tile.kind === 'turntable');
    const floor = layout.filter((tile) => tile.kind === 'floor');

    expect(counters).toHaveLength(36);
    expect(turntable).toHaveLength(4);
    expect(floor).toHaveLength(60);
  });

  it('keeps a clear two-tile walking lane between the turntable and perimeter counters', () => {
    // Columns 1..3 and 6..8 on center rows 4..5 should be walkable (3-tile band: 1,2,3 and 6,7,8; at least 2 tiles clear)
    for (const row of [4, 5]) {
      expect(isWalkableTile(1, row)).toBe(true);
      expect(isWalkableTile(2, row)).toBe(true);
      expect(isWalkableTile(3, row)).toBe(true);
      expect(getTileKind(4, row)).toBe('turntable');
      expect(getTileKind(5, row)).toBe('turntable');
      expect(isWalkableTile(6, row)).toBe(true);
      expect(isWalkableTile(7, row)).toBe(true);
      expect(isWalkableTile(8, row)).toBe(true);
    }
  });

  it('rejects out-of-bounds and counter coordinates as non-walkable', () => {
    expect(isWalkableTile(-1, 2)).toBe(false);
    expect(isWalkableTile(10, 2)).toBe(false);
    expect(isWalkableTile(0, 0)).toBe(false);
    expect(isWalkableTile(4, 4)).toBe(false);
  });

  it('centers the grid symmetrically around the world origin', () => {
    const topLeft = gridToWorld(0, 0);
    const bottomRight = gridToWorld(9, 9);

    expect(topLeft).toEqual({ x: -4.5, z: -4.5 });
    expect(bottomRight).toEqual({ x: 4.5, z: 4.5 });
  });
});
