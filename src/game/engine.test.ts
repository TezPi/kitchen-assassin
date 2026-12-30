import { describe, expect, it } from 'vitest';
import {
  createEmptyInput,
  createGameState,
  getTurntablePadWorldPos,
  stepGameState,
} from './engine';
import type { GameSimulationState, StationState } from './types';

function findStation(
  state: GameSimulationState,
  predicate: (station: StationState) => boolean,
): StationState {
  const found = state.stations.find(predicate);
  if (!found) {
    throw new Error('Expected station not found');
  }
  return found;
}

function positionChefFacingStation(
  state: GameSimulationState,
  chefSlot: 0 | 1,
  station: StationState,
): void {
  const chef = state.chefs[chefSlot];
  const offsetX = station.col === 0 ? 0.85 : station.col === 9 ? -0.85 : 0;
  const offsetZ = station.row === 0 ? 0.85 : station.row === 9 ? -0.85 : 0;
  chef.x = station.worldX + offsetX;
  chef.z = station.worldZ + offsetZ;
  chef.facingAngle = Math.atan2(station.worldX - chef.x, station.worldZ - chef.z);
}

function pressInteract(state: GameSimulationState, chefSlot: 0 | 1): void {
  const input = createEmptyInput();
  if (state.controlMode === '1p') {
    state.activeChefSlot = chefSlot;
    input.players[0].interactPressed = true;
  } else {
    input.players[chefSlot].interactPressed = true;
  }
  stepGameState(state, input, 0.016);
}

function holdActionFor(state: GameSimulationState, chefSlot: 0 | 1, seconds: number): void {
  const steps = Math.ceil(seconds / 0.05);
  for (let i = 0; i < steps; i += 1) {
    const input = createEmptyInput();
    if (state.controlMode === '1p') {
      state.activeChefSlot = chefSlot;
      input.players[0].actionHeld = true;
    } else {
      input.players[chefSlot].actionHeld = true;
    }
    stepGameState(state, input, 0.05);
  }
}

describe('Kitchen Assassin simulation engine', () => {
  it('cooks a patty, assembles a classic burger, serves an order, and boosts TIP streak', () => {
    const state = createGameState('1-1', '1p', ['owl', 'raccoon']);
    // Ensure first order is plain_burger
    state.orders = [
      { id: 1, recipeId: 'plain_burger', remainingSec: 45, totalSec: 48 },
    ];

    const pattyBin = findStation(state, (s) => s.type === 'bin' && s.binIngredient === 'raw_patty');
    const bunBin = findStation(state, (s) => s.type === 'bin' && s.binIngredient === 'bun');
    const stove = findStation(state, (s) => s.type === 'stove');
    const rack = findStation(state, (s) => s.type === 'plate_rack');
    const serving = findStation(state, (s) => s.type === 'serving');

    // 1. Grab raw patty and place on stove
    positionChefFacingStation(state, 0, pattyBin);
    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toEqual({ kind: 'ingredient', ingredient: 'raw_patty' });

    positionChefFacingStation(state, 0, stove);
    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toBeNull();
    expect(stove.item).toEqual({ kind: 'ingredient', ingredient: 'raw_patty' });

    // 2. Advance simulation 5.2s so the patty finishes cooking
    for (let i = 0; i < 105; i += 1) {
      stepGameState(state, createEmptyInput(), 0.05);
    }
    expect(stove.item).toEqual({ kind: 'ingredient', ingredient: 'cooked_patty' });

    // 3. Grab clean plate, scoop bun from bun bin, scoop cooked patty from stove
    positionChefFacingStation(state, 0, rack);
    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toEqual({ kind: 'plate', contents: [] });

    positionChefFacingStation(state, 0, bunBin);
    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toEqual({ kind: 'plate', contents: ['bun'] });

    positionChefFacingStation(state, 0, stove);
    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toEqual({
      kind: 'plate',
      contents: ['bun', 'cooked_patty'],
    });
    expect(stove.item).toBeNull();

    // 4. Serve on conveyor belt
    positionChefFacingStation(state, 0, serving);
    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toBeNull();
    expect(state.ordersCompleted).toBe(1);
    expect(state.score).toBeGreaterThan(40);
    expect(state.tipMultiplier).toBe(2);
    expect(state.pendingPlateReturns).toHaveLength(1);
  });

  it('chops lettuce on a cutting board when holding action', () => {
    const state = createGameState('1-1', '1p', ['owl', 'raccoon']);
    const lettuceBin = findStation(state, (s) => s.type === 'bin' && s.binIngredient === 'lettuce');
    const board = findStation(state, (s) => s.type === 'cutting_board');

    positionChefFacingStation(state, 0, lettuceBin);
    pressInteract(state, 0);
    positionChefFacingStation(state, 0, board);
    pressInteract(state, 0);
    expect(board.item).toEqual({ kind: 'ingredient', ingredient: 'lettuce' });

    holdActionFor(state, 0, 2.0);
    expect(board.item).toEqual({ kind: 'ingredient', ingredient: 'chopped_lettuce' });
  });

  it('catches fire if a cooked patty is left too long and extinguishes with the fire extinguisher', () => {
    const state = createGameState('1-1', '1p', ['owl', 'raccoon']);
    const stove = findStation(state, (s) => s.type === 'stove');
    const extCounter = findStation(state, (s) => s.item?.kind === 'extinguisher');

    stove.item = { kind: 'ingredient', ingredient: 'cooked_patty' };

    // Overcook past 7.5s
    for (let i = 0; i < 160; i += 1) {
      stepGameState(state, createEmptyInput(), 0.05);
    }
    expect(stove.item).toEqual({ kind: 'ingredient', ingredient: 'burnt_patty' });
    expect(stove.fireLevel).toBe(1);

    // Grab extinguisher and spray facing stove
    positionChefFacingStation(state, 0, extCounter);
    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toEqual({ kind: 'extinguisher' });

    positionChefFacingStation(state, 0, stove);
    holdActionFor(state, 0, 1.5);
    expect(stove.fireLevel).toBe(0);
    expect(state.firesExtinguished).toBe(1);
  });

  it('washes returned dirty plates in the sink and restocks the clean plate rack', () => {
    const state = createGameState('1-1', '1p', ['owl', 'raccoon']);
    const plateReturn = findStation(state, (s) => s.type === 'plate_return');
    const sink = findStation(state, (s) => s.type === 'sink');
    const rack = findStation(state, (s) => s.type === 'plate_rack');
    const initialCleanCount = rack.plateStack;

    plateReturn.plateStack = 1;
    positionChefFacingStation(state, 0, plateReturn);
    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toEqual({ kind: 'dirty_plate' });

    positionChefFacingStation(state, 0, sink);
    pressInteract(state, 0);
    expect(sink.item).toEqual({ kind: 'dirty_plate' });

    holdActionFor(state, 0, 2.2);
    expect(sink.item).toBeNull();
    expect(rack.plateStack).toBe(initialCleanCount + 1);
  });

  it('rotates the central turntable and lets chefs place and retrieve items across pads', () => {
    const state = createGameState('1-1', '2p', ['owl', 'raccoon']);
    const initialAngle = state.turntableAngle;

    for (let i = 0; i < 40; i += 1) {
      stepGameState(state, createEmptyInput(), 0.05);
    }
    expect(state.turntableAngle).toBeGreaterThan(initialAngle);

    // Move chef 0 to face pad 0 (which starts holding a bun) and pick it up
    const padPos = getTurntablePadWorldPos(state.turntableAngle, 0);
    const radialDist = Math.hypot(padPos.x, padPos.z);
    state.chefs[0].x = (padPos.x / radialDist) * 1.5;
    state.chefs[0].z = (padPos.z / radialDist) * 1.5;
    state.chefs[0].facingAngle = Math.atan2(-padPos.x, -padPos.z);

    pressInteract(state, 0);
    expect(state.chefs[0].heldItem).toEqual({ kind: 'ingredient', ingredient: 'bun' });
    expect(state.turntablePads[0].item).toBeNull();
  });

  it('switches active chef in 1P mode with Tab and blocks walking through the turntable', () => {
    const state = createGameState('1-1', '1p', ['owl', 'raccoon']);
    expect(state.activeChefSlot).toBe(0);

    const switchInput = createEmptyInput();
    switchInput.switchChefPressed = true;
    stepGameState(state, switchInput, 0.016);
    expect(state.activeChefSlot).toBe(1);

    // Attempt to walk directly into center (0, 0)
    state.chefs[1].x = 1.6;
    state.chefs[1].z = 0;
    for (let i = 0; i < 20; i += 1) {
      const walk = createEmptyInput();
      walk.players[0].moveX = -1;
      stepGameState(state, walk, 0.05);
    }
    expect(Math.hypot(state.chefs[1].x, state.chefs[1].z)).toBeGreaterThanOrEqual(1.45);
  });
});
