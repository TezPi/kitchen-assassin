import { createLevelStations } from './kitchenGrid';
import {
  LEVEL_BY_ID,
  RECIPES,
  canAddToPlate,
  canMergePlates,
  computeEarnedStars,
  getChoppableOutput,
  matchesRecipe,
} from './recipes';
import type {
  ChefCharacterId,
  ChefState,
  ControlMode,
  FrameInput,
  GameHudSnapshot,
  GameSimulationState,
  Item,
  LevelId,
  OrderTicket,
  ParticleKind,
  PlayerInput,
  RecipeId,
  SoundEvent,
  StationState,
  TurntablePadState,
} from './types';

const CHEF_SPEED = 4.7;
const DASH_SPEED = 10.8;
const DASH_DURATION_SEC = 0.17;
const DASH_COOLDOWN_SEC = 0.6;
const CHEF_RADIUS = 0.34;
const WALKABLE_LIMIT = 3.66;
const TURNTABLE_BLOCK_RADIUS = 1.46;
export const TURNTABLE_PAD_RADIUS = 0.66;

const CHOP_DURATION_SEC = 1.65;
const COOK_DURATION_SEC = 5.0;
const OVERCOOK_DURATION_SEC = 7.5;
const WASH_DURATION_SEC = 1.85;
const EXTINGUISH_RATE = 0.85;
const PLATE_RETURN_DELAY_SEC = 5.0;

export function getTurntablePadWorldPos(
  turntableAngle: number,
  padIndex: number,
): { x: number; z: number } {
  const angle = turntableAngle + (padIndex * Math.PI) / 2;
  return {
    x: Math.cos(angle) * TURNTABLE_PAD_RADIUS,
    z: Math.sin(angle) * TURNTABLE_PAD_RADIUS,
  };
}

export function createEmptyInput(): FrameInput {
  return {
    players: [
      {
        moveX: 0,
        moveZ: 0,
        interactPressed: false,
        actionHeld: false,
        dashPressed: false,
      },
      {
        moveX: 0,
        moveZ: 0,
        interactPressed: false,
        actionHeld: false,
        dashPressed: false,
      },
    ],
    switchChefPressed: false,
  };
}

function pushSound(state: GameSimulationState, sound: SoundEvent): void {
  state.pendingSounds.push(sound);
}

function pushToast(
  state: GameSimulationState,
  text: string,
  tone: 'success' | 'warn' | 'danger' | 'info',
  maxAge = 2.4,
): void {
  state.toasts.push({
    id: state.nextToastId++,
    text,
    tone,
    age: 0,
    maxAge,
  });
  if (state.toasts.length > 4) {
    state.toasts.shift();
  }
}

function spawnParticle(
  state: GameSimulationState,
  kind: ParticleKind,
  x: number,
  y: number,
  z: number,
  vx: number,
  vy: number,
  vz: number,
  maxAge: number,
  size: number,
  color: string,
): void {
  if (state.particles.length >= 90) {
    state.particles.shift();
  }
  state.particles.push({
    id: state.nextParticleId++,
    kind,
    x,
    y,
    z,
    vx,
    vy,
    vz,
    age: 0,
    maxAge,
    size,
    color,
  });
}

function pickNextRecipe(state: GameSimulationState): RecipeId {
  const pool = state.level.allowedRecipes;
  const idx = (state.nextOrderId - 1) % pool.length;
  return pool[idx];
}

function spawnOrder(state: GameSimulationState): void {
  if (state.orders.length >= state.level.maxOrders) {
    return;
  }
  const recipeId = pickNextRecipe(state);
  const recipe = RECIPES[recipeId];
  const ticket: OrderTicket = {
    id: state.nextOrderId++,
    recipeId,
    remainingSec: recipe.timeLimit,
    totalSec: recipe.timeLimit,
  };
  state.orders.push(ticket);
}

export function createGameState(
  levelId: LevelId,
  controlMode: ControlMode,
  chefSelections: [ChefCharacterId, ChefCharacterId],
): GameSimulationState {
  const level = LEVEL_BY_ID[levelId];
  const stations = createLevelStations();

  const turntablePads: TurntablePadState[] = [0, 1, 2, 3].map((index) => ({
    index,
    baseAngle: (index * Math.PI) / 2,
    item: index === 0 ? { kind: 'ingredient', ingredient: 'bun' } : null,
  }));

  const chefs: [ChefState, ChefState] = [
    {
      slot: 0,
      characterId: chefSelections[0],
      x: -2.35,
      z: 1.5,
      facingAngle: 0,
      velocityX: 0,
      velocityZ: 0,
      walkCycle: 0,
      dashTimer: 0,
      dashCooldown: 0,
      heldItem: null,
      isChopping: false,
      isWashing: false,
      isSpraying: false,
      interactTargetId: null,
      interactTargetPad: null,
    },
    {
      slot: 1,
      characterId: chefSelections[1],
      x: 2.35,
      z: -1.35,
      facingAngle: Math.PI,
      velocityX: 0,
      velocityZ: 0,
      walkCycle: 0,
      dashTimer: 0,
      dashCooldown: 0,
      heldItem: null,
      isChopping: false,
      isWashing: false,
      isSpraying: false,
      interactTargetId: null,
      interactTargetPad: null,
    },
  ];

  const state: GameSimulationState = {
    level,
    phase: 'playing',
    controlMode,
    activeChefSlot: 0,
    elapsedSec: 0,
    timeRemainingSec: level.durationSec,
    score: 0,
    tipMultiplier: 1,
    streak: 0,
    bestStreak: 0,
    ordersCompleted: 0,
    ordersExpired: 0,
    firesExtinguished: 0,
    nextOrderId: 1,
    nextParticleId: 1,
    nextToastId: 1,
    orderSpawnTimer: level.orderIntervalSec * 0.65,
    turntableAngle: 0,
    turntablePads,
    stations,
    chefs,
    orders: [],
    pendingPlateReturns: [],
    particles: [],
    toasts: [],
    lastCountdownWholeSec: Math.ceil(level.durationSec),
    pendingSounds: [],
  };

  // Start immediately with two order tickets so the kitchen feels alive right away.
  spawnOrder(state);
  spawnOrder(state);

  return state;
}

export function extractHudSnapshot(state: GameSimulationState): GameHudSnapshot {
  const hasActiveFire = state.stations.some((st) => st.fireLevel > 0);
  return {
    levelId: state.level.id,
    phase: state.phase,
    controlMode: state.controlMode,
    activeChefSlot: state.activeChefSlot,
    score: state.score,
    tipMultiplier: state.tipMultiplier,
    streak: state.streak,
    bestStreak: state.bestStreak,
    ordersCompleted: state.ordersCompleted,
    ordersExpired: state.ordersExpired,
    firesExtinguished: state.firesExtinguished,
    timeRemainingSec: state.timeRemainingSec,
    totalDurationSec: state.level.durationSec,
    orders: state.orders.map((order) => ({ ...order })),
    hasActiveFire,
    toasts: state.toasts.map((toast) => ({ ...toast })),
    earnedStars: computeEarnedStars(state.score, state.level.starThresholds),
    chefSelections: [state.chefs[0].characterId, state.chefs[1].characterId],
  };
}

export function drainSoundEvents(state: GameSimulationState): SoundEvent[] {
  if (state.pendingSounds.length === 0) {
    return [];
  }
  const events = state.pendingSounds.slice();
  state.pendingSounds.length = 0;
  return events;
}

function findInteractTarget(
  state: GameSimulationState,
  chef: ChefState,
): { station: StationState | null; pad: TurntablePadState | null } {
  const probeDist = 0.78;
  const probeX = chef.x + Math.sin(chef.facingAngle) * probeDist;
  const probeZ = chef.z + Math.cos(chef.facingAngle) * probeDist;

  let bestScore = Number.POSITIVE_INFINITY;
  let bestStation: StationState | null = null;
  let bestPad: TurntablePadState | null = null;

  for (const station of state.stations) {
    const dx = station.worldX - probeX;
    const dz = station.worldZ - probeZ;
    const distToProbe = Math.hypot(dx, dz);
    const distToChef = Math.hypot(station.worldX - chef.x, station.worldZ - chef.z);
    if (distToProbe <= 0.96 && distToChef <= 1.52) {
      if (distToProbe < bestScore) {
        bestScore = distToProbe;
        bestStation = station;
        bestPad = null;
      }
    }
  }

  for (const pad of state.turntablePads) {
    const pos = getTurntablePadWorldPos(state.turntableAngle, pad.index);
    const distToProbe = Math.hypot(pos.x - probeX, pos.z - probeZ);
    const distToChef = Math.hypot(pos.x - chef.x, pos.z - chef.z);
    if (distToProbe <= 0.95 && distToChef <= 1.6) {
      if (distToProbe < bestScore) {
        bestScore = distToProbe;
        bestStation = null;
        bestPad = pad;
      }
    }
  }

  return { station: bestStation, pad: bestPad };
}

function tryCombineWithSurfaceItem(
  held: Item,
  surface: Item,
): { nextHeld: Item | null; nextSurface: Item | null; combined: boolean } {
  // Holding plate, surface has plate-ready ingredient -> scoop into held plate
  if (held.kind === 'plate' && surface.kind === 'ingredient') {
    if (canAddToPlate(held.contents, surface.ingredient)) {
      return {
        nextHeld: { kind: 'plate', contents: [...held.contents, surface.ingredient] },
        nextSurface: null,
        combined: true,
      };
    }
  }

  // Holding plate-ready ingredient, surface has plate -> drop onto surface plate
  if (held.kind === 'ingredient' && surface.kind === 'plate') {
    if (canAddToPlate(surface.contents, held.ingredient)) {
      return {
        nextHeld: null,
        nextSurface: { kind: 'plate', contents: [...surface.contents, held.ingredient] },
        combined: true,
      };
    }
  }

  // Both are plates with disjoint ingredients -> merge onto surface plate
  if (held.kind === 'plate' && surface.kind === 'plate') {
    if (canMergePlates(held.contents, surface.contents)) {
      return {
        nextHeld: { kind: 'plate', contents: [] },
        nextSurface: {
          kind: 'plate',
          contents: [...surface.contents, ...held.contents],
        },
        combined: true,
      };
    }
  }

  return { nextHeld: held, nextSurface: surface, combined: false };
}

function handleServePlate(
  state: GameSimulationState,
  chef: ChefState,
  station: StationState,
): void {
  const held = chef.heldItem;
  if (!held || held.kind !== 'plate' || held.contents.length === 0) {
    return;
  }

  // Match the oldest active order matching this plate's contents.
  let matchIndex = -1;
  let lowestRemaining = Number.POSITIVE_INFINITY;
  for (let i = 0; i < state.orders.length; i += 1) {
    const order = state.orders[i];
    if (matchesRecipe(held.contents, order.recipeId) && order.remainingSec < lowestRemaining) {
      lowestRemaining = order.remainingSec;
      matchIndex = i;
    }
  }

  chef.heldItem = null;
  state.pendingPlateReturns.push(PLATE_RETURN_DELAY_SEC);

  if (matchIndex >= 0) {
    const [matched] = state.orders.splice(matchIndex, 1);
    const recipe = RECIPES[matched.recipeId];
    const speedRatio = Math.max(0, matched.remainingSec / matched.totalSec);
    const speedBonus = Math.round(speedRatio * 20);
    const tipBonus = Math.round((recipe.basePoints * 0.25) * (state.tipMultiplier - 1));
    const earned = recipe.basePoints + speedBonus + tipBonus;

    state.score += earned;
    state.ordersCompleted += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.tipMultiplier = Math.min(4, 1 + state.streak);

    pushSound(state, 'serveSuccess');
    pushToast(
      state,
      `+${earned} điểm! ${recipe.shortLabel} (TIP x${state.tipMultiplier})`,
      'success',
    );

    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      spawnParticle(
        state,
        'sparkle',
        station.worldX,
        1.15,
        station.worldZ,
        Math.cos(a) * 1.4,
        1.8 + (i % 3) * 0.4,
        Math.sin(a) * 1.4,
        0.75,
        0.16,
        i % 2 === 0 ? '#f7c948' : '#7ae3c7',
      );
    }

    if (state.orders.length === 0) {
      spawnOrder(state);
    }
  } else {
    state.streak = 0;
    state.tipMultiplier = 1;
    pushSound(state, 'serveFail');
    pushToast(state, 'Món giao chưa khớp với đơn hiện tại!', 'warn');
  }
}

function handleStationInteract(
  state: GameSimulationState,
  chef: ChefState,
  station: StationState,
): void {
  const held = chef.heldItem;

  switch (station.type) {
    case 'bin': {
      const binIngredient = station.binIngredient;
      if (!binIngredient) return;
      if (!held) {
        if (station.item) {
          chef.heldItem = station.item;
          station.item = null;
        } else {
          chef.heldItem = { kind: 'ingredient', ingredient: binIngredient };
        }
        pushSound(state, 'pickup');
        return;
      }
      if (held.kind === 'plate' && canAddToPlate(held.contents, binIngredient)) {
        chef.heldItem = {
          kind: 'plate',
          contents: [...held.contents, binIngredient],
        };
        pushSound(state, 'pickup');
        return;
      }
      if (held.kind === 'ingredient' && held.ingredient === binIngredient && !station.item) {
        chef.heldItem = null;
        pushSound(state, 'drop');
        return;
      }
      return;
    }

    case 'plate_rack': {
      if (!held && station.plateStack > 0) {
        station.plateStack -= 1;
        chef.heldItem = { kind: 'plate', contents: [] };
        pushSound(state, 'pickup');
        return;
      }
      if (held && held.kind === 'plate' && held.contents.length === 0) {
        station.plateStack += 1;
        chef.heldItem = null;
        pushSound(state, 'drop');
        return;
      }
      if (
        held &&
        held.kind === 'ingredient' &&
        station.plateStack > 0 &&
        canAddToPlate([], held.ingredient)
      ) {
        station.plateStack -= 1;
        chef.heldItem = { kind: 'plate', contents: [held.ingredient] };
        pushSound(state, 'pickup');
        return;
      }
      return;
    }

    case 'plate_return': {
      if (!held && station.plateStack > 0) {
        station.plateStack -= 1;
        chef.heldItem = { kind: 'dirty_plate' };
        pushSound(state, 'pickup');
      }
      return;
    }

    case 'sink': {
      if (held && held.kind === 'dirty_plate') {
        if (!station.item) {
          station.item = { kind: 'dirty_plate' };
          station.progress = 0;
        } else {
          station.plateStack += 1;
        }
        chef.heldItem = null;
        pushSound(state, 'drop');
        return;
      }
      if (!held && station.item && station.item.kind === 'dirty_plate' && station.progress === 0) {
        chef.heldItem = station.item;
        station.item = null;
        pushSound(state, 'pickup');
      }
      return;
    }

    case 'trash': {
      if (!held) return;
      if (held.kind === 'ingredient') {
        chef.heldItem = null;
        pushSound(state, 'drop');
        return;
      }
      if (held.kind === 'plate' && held.contents.length > 0) {
        chef.heldItem = { kind: 'plate', contents: [] };
        pushSound(state, 'drop');
        return;
      }
      return;
    }

    case 'serving': {
      handleServePlate(state, chef, station);
      return;
    }

    case 'stove': {
      if (station.fireLevel > 0) {
        pushToast(state, 'Bếp đang cháy! Hãy dùng bình cứu hỏa (phím F)!', 'danger', 1.8);
        return;
      }
      if (!held && station.item) {
        chef.heldItem = station.item;
        station.item = null;
        station.progress = 0;
        station.burnProgress = 0;
        pushSound(state, 'pickup');
        return;
      }
      if (held && !station.item) {
        if (held.kind === 'ingredient' && held.ingredient === 'raw_patty') {
          station.item = held;
          station.progress = 0;
          station.burnProgress = 0;
          chef.heldItem = null;
          pushSound(state, 'drop');
          return;
        }
        return;
      }
      if (held && station.item) {
        const merged = tryCombineWithSurfaceItem(held, station.item);
        if (merged.combined) {
          chef.heldItem = merged.nextHeld;
          station.item = merged.nextSurface;
          station.progress = 0;
          station.burnProgress = 0;
          pushSound(state, 'pickup');
        }
      }
      return;
    }

    case 'cutting_board':
    case 'counter': {
      if (!held && station.item) {
        chef.heldItem = station.item;
        station.item = null;
        station.progress = 0;
        pushSound(state, 'pickup');
        return;
      }
      if (held && !station.item) {
        station.item = held;
        station.progress = 0;
        chef.heldItem = null;
        pushSound(state, 'drop');
        return;
      }
      if (held && station.item) {
        const merged = tryCombineWithSurfaceItem(held, station.item);
        if (merged.combined) {
          chef.heldItem = merged.nextHeld;
          station.item = merged.nextSurface;
          station.progress = 0;
          pushSound(state, 'pickup');
        }
      }
    }
  }
}

function handleTurntableInteract(
  state: GameSimulationState,
  chef: ChefState,
  pad: TurntablePadState,
): void {
  const held = chef.heldItem;
  if (!held && pad.item) {
    chef.heldItem = pad.item;
    pad.item = null;
    pushSound(state, 'pickup');
    return;
  }
  if (held && !pad.item) {
    pad.item = held;
    chef.heldItem = null;
    pushSound(state, 'drop');
    return;
  }
  if (held && pad.item) {
    const merged = tryCombineWithSurfaceItem(held, pad.item);
    if (merged.combined) {
      chef.heldItem = merged.nextHeld;
      pad.item = merged.nextSurface;
      pushSound(state, 'pickup');
    }
  }
}

function updateChefMovement(
  state: GameSimulationState,
  chef: ChefState,
  input: PlayerInput,
  dt: number,
): void {
  chef.dashCooldown = Math.max(0, chef.dashCooldown - dt);

  let moveX = input.moveX;
  let moveZ = input.moveZ;
  const len = Math.hypot(moveX, moveZ);
  if (len > 0.001) {
    moveX /= len;
    moveZ /= len;
    chef.facingAngle = Math.atan2(moveX, moveZ);
  }

  if (input.dashPressed && chef.dashCooldown <= 0) {
    chef.dashTimer = DASH_DURATION_SEC;
    chef.dashCooldown = DASH_COOLDOWN_SEC;
    pushSound(state, 'dash');
    // Emit 3 decreasing toybox dust puffs behind the chef!
    for (let i = 0; i < 3; i += 1) {
      const back = 0.25 + i * 0.22;
      spawnParticle(
        state,
        'dust',
        chef.x - Math.sin(chef.facingAngle) * back,
        0.16,
        chef.z - Math.cos(chef.facingAngle) * back,
        -Math.sin(chef.facingAngle) * 0.6,
        0.55,
        -Math.cos(chef.facingAngle) * 0.6,
        0.42,
        0.24 - i * 0.045,
        '#f7efe2',
      );
    }
  }

  const isDashing = chef.dashTimer > 0;
  if (isDashing) {
    chef.dashTimer = Math.max(0, chef.dashTimer - dt);
    const dirX = len > 0.001 ? moveX : Math.sin(chef.facingAngle);
    const dirZ = len > 0.001 ? moveZ : Math.cos(chef.facingAngle);
    chef.velocityX = dirX * DASH_SPEED;
    chef.velocityZ = dirZ * DASH_SPEED;
  } else if (len > 0.001) {
    chef.velocityX = moveX * CHEF_SPEED;
    chef.velocityZ = moveZ * CHEF_SPEED;
  } else {
    chef.velocityX = 0;
    chef.velocityZ = 0;
  }

  chef.x += chef.velocityX * dt;
  chef.z += chef.velocityZ * dt;

  // Clamp inside perimeter counter walls
  chef.x = Math.max(-WALKABLE_LIMIT, Math.min(WALKABLE_LIMIT, chef.x));
  chef.z = Math.max(-WALKABLE_LIMIT, Math.min(WALKABLE_LIMIT, chef.z));

  // Push smoothly out of central circular turntable
  const distFromCenter = Math.hypot(chef.x, chef.z);
  if (distFromCenter < TURNTABLE_BLOCK_RADIUS) {
    if (distFromCenter < 0.0001) {
      chef.z = TURNTABLE_BLOCK_RADIUS;
    } else {
      const scale = TURNTABLE_BLOCK_RADIUS / distFromCenter;
      chef.x *= scale;
      chef.z *= scale;
    }
  }

  const speed = Math.hypot(chef.velocityX, chef.velocityZ);
  if (speed > 0.2) {
    chef.walkCycle += dt * (isDashing ? 18 : 11);
  }
}

function resolveChefSeparation(chefs: [ChefState, ChefState]): void {
  const [a, b] = chefs;
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const dist = Math.hypot(dx, dz);
  const minDist = CHEF_RADIUS * 2;
  if (dist < minDist && dist > 0.0001) {
    const overlap = (minDist - dist) / 2;
    const nx = dx / dist;
    const nz = dz / dist;
    a.x = Math.max(-WALKABLE_LIMIT, Math.min(WALKABLE_LIMIT, a.x - nx * overlap));
    a.z = Math.max(-WALKABLE_LIMIT, Math.min(WALKABLE_LIMIT, a.z - nz * overlap));
    b.x = Math.max(-WALKABLE_LIMIT, Math.min(WALKABLE_LIMIT, b.x + nx * overlap));
    b.z = Math.max(-WALKABLE_LIMIT, Math.min(WALKABLE_LIMIT, b.z + nz * overlap));
  }
}

function handleChefAction(
  state: GameSimulationState,
  chef: ChefState,
  targetStation: StationState | null,
  dt: number,
): void {
  // 1. Fire extinguisher foam spray!
  if (chef.heldItem && chef.heldItem.kind === 'extinguisher') {
    chef.isSpraying = true;
    pushSound(state, 'foamSpray');

    const fwdX = Math.sin(chef.facingAngle);
    const fwdZ = Math.cos(chef.facingAngle);
    if (Math.random() < Math.min(1, dt * 26)) {
      spawnParticle(
        state,
        'foam',
        chef.x + fwdX * 0.52,
        0.72,
        chef.z + fwdZ * 0.52,
        fwdX * 3.1 + (Math.random() - 0.5) * 0.7,
        0.45 + Math.random() * 0.35,
        fwdZ * 3.1 + (Math.random() - 0.5) * 0.7,
        0.45,
        0.18,
        '#f8fafc',
      );
    }

    for (const station of state.stations) {
      if (station.fireLevel <= 0) continue;
      const toX = station.worldX - chef.x;
      const toZ = station.worldZ - chef.z;
      const dist = Math.hypot(toX, toZ);
      if (dist > 2.35 || dist < 0.001) continue;
      const alignment = (toX * fwdX + toZ * fwdZ) / dist;
      if (alignment > 0.35) {
        station.fireLevel = Math.max(0, station.fireLevel - EXTINGUISH_RATE * dt);
        if (station.fireLevel === 0) {
          station.burnProgress = 0;
          state.firesExtinguished += 1;
          pushSound(state, 'fireExtinguished');
          pushToast(state, 'Đã dập tắt lửa an toàn!', 'info');
        }
      }
    }
    return;
  }

  if (!targetStation || chef.heldItem !== null) {
    return;
  }

  // 2. Chopping on cutting board
  if (
    targetStation.type === 'cutting_board' &&
    targetStation.item &&
    targetStation.item.kind === 'ingredient'
  ) {
    const choppedOutput = getChoppableOutput(targetStation.item.ingredient);
    if (choppedOutput) {
      chef.isChopping = true;
      targetStation.isActiveWork = true;
      targetStation.progress = Math.min(1, targetStation.progress + dt / CHOP_DURATION_SEC);
      pushSound(state, 'chop');

      if (Math.random() < Math.min(1, dt * 10)) {
        const sliceColor =
          targetStation.item.ingredient === 'tomato' ? '#e63946' : '#58c953';
        spawnParticle(
          state,
          'chop',
          targetStation.worldX,
          1.08,
          targetStation.worldZ,
          (Math.random() - 0.5) * 1.1,
          1.6,
          (Math.random() - 0.5) * 1.1,
          0.35,
          0.11,
          sliceColor,
        );
      }

      if (targetStation.progress >= 1) {
        targetStation.item = { kind: 'ingredient', ingredient: choppedOutput };
        targetStation.progress = 0;
      }
      return;
    }
  }

  // 3. Washing dirty plate in sink
  if (
    targetStation.type === 'sink' &&
    targetStation.item &&
    targetStation.item.kind === 'dirty_plate'
  ) {
    chef.isWashing = true;
    targetStation.isActiveWork = true;
    targetStation.progress = Math.min(1, targetStation.progress + dt / WASH_DURATION_SEC);

    if (Math.random() < Math.min(1, dt * 12)) {
      spawnParticle(
        state,
        'splash',
        targetStation.worldX,
        0.95,
        targetStation.worldZ,
        (Math.random() - 0.5) * 0.9,
        1.4,
        (Math.random() - 0.5) * 0.9,
        0.38,
        0.1,
        '#bae6fd',
      );
    }

    if (targetStation.progress >= 1) {
      targetStation.progress = 0;
      if (targetStation.plateStack > 0) {
        targetStation.plateStack -= 1;
        targetStation.item = { kind: 'dirty_plate' };
      } else {
        targetStation.item = null;
      }

      const rack = state.stations.find((st) => st.type === 'plate_rack');
      if (rack) {
        rack.plateStack += 1;
      } else {
        chef.heldItem = { kind: 'plate', contents: [] };
      }
      pushSound(state, 'washComplete');
      pushToast(state, 'Rửa đĩa sạch bong!', 'info', 1.6);
    }
  }
}

function updateStations(state: GameSimulationState, dt: number): void {
  for (const station of state.stations) {
    if (station.type !== 'stove') {
      continue;
    }

    if (station.fireLevel > 0) {
      if (Math.random() < Math.min(1, dt * 16)) {
        spawnParticle(
          state,
          'flame',
          station.worldX + (Math.random() - 0.5) * 0.28,
          1.05,
          station.worldZ + (Math.random() - 0.5) * 0.28,
          (Math.random() - 0.5) * 0.35,
          1.35 + Math.random() * 0.5,
          (Math.random() - 0.5) * 0.35,
          0.45,
          0.18 + Math.random() * 0.08,
          Math.random() < 0.5 ? '#ff7b00' : '#ffd166',
        );
      }
      continue;
    }

    if (!station.item || station.item.kind !== 'ingredient') {
      station.progress = 0;
      station.burnProgress = 0;
      continue;
    }

    if (station.item.ingredient === 'raw_patty') {
      station.progress = Math.min(1, station.progress + dt / COOK_DURATION_SEC);
      if (Math.random() < Math.min(1, dt * 5)) {
        spawnParticle(
          state,
          'steam',
          station.worldX + (Math.random() - 0.5) * 0.2,
          1.12,
          station.worldZ + (Math.random() - 0.5) * 0.2,
          0,
          0.75,
          0,
          0.65,
          0.12,
          '#f8fafc',
        );
      }
      if (station.progress >= 1) {
        station.item = { kind: 'ingredient', ingredient: 'cooked_patty' };
        station.progress = 1;
        station.burnProgress = 0;
        pushSound(state, 'cookReady');
      }
    } else if (station.item.ingredient === 'cooked_patty') {
      station.burnProgress = Math.min(1, station.burnProgress + dt / OVERCOOK_DURATION_SEC);
      if (station.burnProgress > 0.45 && Math.random() < Math.min(1, dt * 8)) {
        spawnParticle(
          state,
          'steam',
          station.worldX + (Math.random() - 0.5) * 0.22,
          1.14,
          station.worldZ + (Math.random() - 0.5) * 0.22,
          0,
          0.95,
          0,
          0.55,
          0.14,
          station.burnProgress > 0.75 ? '#52525b' : '#d4d4d8',
        );
      }
      if (station.burnProgress >= 1) {
        station.item = { kind: 'ingredient', ingredient: 'burnt_patty' };
        station.fireLevel = 1;
        pushSound(state, 'fireStart');
        pushToast(state, 'CHÁY CHẢO! Lấy bình cứu hỏa ngay!', 'danger', 3.0);
      }
    }
  }
}

function updateOrdersAndTimer(state: GameSimulationState, dt: number): void {
  state.elapsedSec += dt;
  state.timeRemainingSec = Math.max(0, state.timeRemainingSec - dt);

  const currentWhole = Math.ceil(state.timeRemainingSec);
  if (currentWhole <= 10 && currentWhole > 0 && currentWhole < state.lastCountdownWholeSec) {
    pushSound(state, 'countdownTick');
  }
  state.lastCountdownWholeSec = currentWhole;

  if (state.timeRemainingSec <= 0) {
    state.phase = 'finished';
    pushSound(state, 'shiftEnd');
    return;
  }

  // Pending dirty plate returns
  if (state.pendingPlateReturns.length > 0) {
    const returnStation = state.stations.find((st) => st.type === 'plate_return');
    const remaining: number[] = [];
    for (const timer of state.pendingPlateReturns) {
      const next = timer - dt;
      if (next <= 0) {
        if (returnStation) {
          returnStation.plateStack += 1;
        }
      } else {
        remaining.push(next);
      }
    }
    state.pendingPlateReturns = remaining;
  }

  // Order timers & expiration
  const surviving: OrderTicket[] = [];
  for (const order of state.orders) {
    order.remainingSec -= dt;
    if (order.remainingSec <= 0) {
      state.ordersExpired += 1;
      state.streak = 0;
      state.tipMultiplier = 1;
      state.score = Math.max(0, state.score - 15);
      pushSound(state, 'orderExpire');
      pushToast(state, 'Hết giờ một đơn hàng! (-15 điểm)', 'warn');
    } else {
      surviving.push(order);
    }
  }
  state.orders = surviving;

  // Order spawning
  state.orderSpawnTimer -= dt;
  if (state.orders.length === 0 || state.orderSpawnTimer <= 0) {
    spawnOrder(state);
    state.orderSpawnTimer = state.level.orderIntervalSec;
  }
}

function updateParticlesAndToasts(state: GameSimulationState, dt: number): void {
  const nextParticles = [];
  for (const p of state.particles) {
    p.age += dt;
    if (p.age >= p.maxAge) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.kind === 'chop' || p.kind === 'splash') {
      p.vy -= 5.5 * dt;
    }
    nextParticles.push(p);
  }
  state.particles = nextParticles;

  state.toasts = state.toasts
    .map((toast) => ({ ...toast, age: toast.age + dt }))
    .filter((toast) => toast.age < toast.maxAge);
}

export function stepGameState(
  state: GameSimulationState,
  input: FrameInput,
  rawDt: number,
): void {
  if (state.phase !== 'playing') {
    return;
  }

  const dt = Math.min(0.05, Math.max(0, rawDt));
  if (dt === 0) return;

  // Switch active chef in 1P solo mode
  if (state.controlMode === '1p' && input.switchChefPressed) {
    state.activeChefSlot = state.activeChefSlot === 0 ? 1 : 0;
  }

  // Reset per-frame station work flags
  for (const station of state.stations) {
    station.isActiveWork = false;
  }

  // Rotate central wooden turntable
  state.turntableAngle = (state.turntableAngle + state.level.turntableSpeed * dt) % (Math.PI * 2);

  // Determine per-chef inputs
  const idleInput: PlayerInput = {
    moveX: 0,
    moveZ: 0,
    interactPressed: false,
    actionHeld: false,
    dashPressed: false,
  };

  const chefInputs: [PlayerInput, PlayerInput] =
    state.controlMode === '1p'
      ? state.activeChefSlot === 0
        ? [input.players[0], idleInput]
        : [idleInput, input.players[0]]
      : [input.players[0], input.players[1]];

  // Move chefs
  for (let i = 0; i < 2; i += 1) {
    const chef = state.chefs[i];
    chef.isChopping = false;
    chef.isWashing = false;
    chef.isSpraying = false;
    updateChefMovement(state, chef, chefInputs[i], dt);
  }
  resolveChefSeparation(state.chefs);

  // Target detection, discrete interact, and continuous action
  for (let i = 0; i < 2; i += 1) {
    const chef = state.chefs[i];
    const chefInput = chefInputs[i];
    const { station, pad } = findInteractTarget(state, chef);
    chef.interactTargetId = station ? station.id : null;
    chef.interactTargetPad = pad ? pad.index : null;

    if (chefInput.interactPressed) {
      if (station) {
        handleStationInteract(state, chef, station);
      } else if (pad) {
        handleTurntableInteract(state, chef, pad);
      }
    }

    if (chefInput.actionHeld) {
      handleChefAction(state, chef, station, dt);
    }
  }

  updateStations(state, dt);
  updateOrdersAndTimer(state, dt);
  updateParticlesAndToasts(state, dt);
}
