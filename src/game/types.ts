export type RawIngredient = 'bun' | 'lettuce' | 'tomato' | 'cheese' | 'raw_patty';

export type ProcessedIngredient =
  | 'chopped_lettuce'
  | 'chopped_tomato'
  | 'cooked_patty'
  | 'burnt_patty';

export type IngredientType = RawIngredient | ProcessedIngredient;

export type PlateIngredient =
  | 'bun'
  | 'cooked_patty'
  | 'cheese'
  | 'chopped_lettuce'
  | 'chopped_tomato';

export type Item =
  | { kind: 'ingredient'; ingredient: IngredientType }
  | { kind: 'plate'; contents: PlateIngredient[] }
  | { kind: 'dirty_plate' }
  | { kind: 'extinguisher' };

export type RecipeId =
  | 'plain_burger'
  | 'cheese_burger'
  | 'lettuce_burger'
  | 'deluxe_burger';

export interface RecipeDefinition {
  id: RecipeId;
  name: string;
  shortLabel: string;
  ingredients: PlateIngredient[];
  basePoints: number;
  timeLimit: number;
}

export type ChefCharacterId =
  | 'owl'
  | 'raccoon'
  | 'curls'
  | 'cat'
  | 'beard'
  | 'wheelchair';

export interface ChefCharacterDef {
  id: ChefCharacterId;
  name: string;
  shortName: string;
  speciesLabel: string;
  scarfColor: string;
  jacketColor: string;
  accentColor: string;
  skinOrFurColor: string;
  secondaryColor: string;
  usesWheelchair?: boolean;
}

export type LevelId = '1-1' | '1-2' | '1-5';

export type ThemeId = 'volcanic' | 'balloon' | 'pirate';

export interface LevelDefinition {
  id: LevelId;
  name: string;
  subtitle: string;
  theme: ThemeId;
  durationSec: number;
  turntableSpeed: number; // rad/s
  orderIntervalSec: number;
  maxOrders: number;
  allowedRecipes: RecipeId[];
  starThresholds: [number, number, number];
  overworldPos: [number, number, number];
}

export type StationType =
  | 'counter'
  | 'bin'
  | 'cutting_board'
  | 'stove'
  | 'sink'
  | 'plate_rack'
  | 'plate_return'
  | 'serving'
  | 'trash';

export interface StationState {
  id: string;
  col: number;
  row: number;
  worldX: number;
  worldZ: number;
  type: StationType;
  binIngredient?: RawIngredient;
  item: Item | null;
  /** Number of stacked plates for plate_rack / plate_return */
  plateStack: number;
  /** Progress 0..1 for chopping, cooking, or washing */
  progress: number;
  /** 0..1 overcook burn progress once patty is cooked */
  burnProgress: number;
  /** 0..1 fire intensity on stove (0 = safe, >0 = burning) */
  fireLevel: number;
  /** Set true while a chef is actively chopping/washing on this frame */
  isActiveWork: boolean;
}

export interface TurntablePadState {
  index: number;
  baseAngle: number;
  item: Item | null;
}

export interface ChefState {
  slot: 0 | 1;
  characterId: ChefCharacterId;
  x: number;
  z: number;
  facingAngle: number;
  velocityX: number;
  velocityZ: number;
  walkCycle: number;
  dashTimer: number;
  dashCooldown: number;
  heldItem: Item | null;
  isChopping: boolean;
  isWashing: boolean;
  isSpraying: boolean;
  interactTargetId: string | null;
  interactTargetPad: number | null;
}

export interface OrderTicket {
  id: number;
  recipeId: RecipeId;
  remainingSec: number;
  totalSec: number;
}

export type ParticleKind = 'dust' | 'foam' | 'chop' | 'flame' | 'steam' | 'sparkle' | 'splash';

export interface ParticleState {
  id: number;
  kind: ParticleKind;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  size: number;
  color: string;
}

export interface ToastNotice {
  id: number;
  text: string;
  tone: 'success' | 'warn' | 'danger' | 'info';
  age: number;
  maxAge: number;
}

export type ControlMode = '1p' | '2p';

export type GamePhase = 'playing' | 'paused' | 'finished';

export interface PlayerInput {
  moveX: number;
  moveZ: number;
  interactPressed: boolean;
  actionHeld: boolean;
  dashPressed: boolean;
}

export interface FrameInput {
  players: [PlayerInput, PlayerInput];
  switchChefPressed: boolean;
}

export interface GameHudSnapshot {
  levelId: LevelId;
  phase: GamePhase;
  controlMode: ControlMode;
  activeChefSlot: 0 | 1;
  score: number;
  tipMultiplier: number;
  streak: number;
  bestStreak: number;
  ordersCompleted: number;
  ordersExpired: number;
  firesExtinguished: number;
  timeRemainingSec: number;
  totalDurationSec: number;
  orders: OrderTicket[];
  hasActiveFire: boolean;
  toasts: ToastNotice[];
  earnedStars: 0 | 1 | 2 | 3;
  chefSelections: [ChefCharacterId, ChefCharacterId];
}

export type SoundEvent =
  | 'pickup'
  | 'drop'
  | 'chop'
  | 'cookReady'
  | 'fireStart'
  | 'foamSpray'
  | 'fireExtinguished'
  | 'washComplete'
  | 'dash'
  | 'serveSuccess'
  | 'serveFail'
  | 'orderExpire'
  | 'countdownTick'
  | 'shiftEnd';

export interface GameSimulationState {
  level: LevelDefinition;
  phase: GamePhase;
  controlMode: ControlMode;
  activeChefSlot: 0 | 1;
  elapsedSec: number;
  timeRemainingSec: number;
  score: number;
  tipMultiplier: number;
  streak: number;
  bestStreak: number;
  ordersCompleted: number;
  ordersExpired: number;
  firesExtinguished: number;
  nextOrderId: number;
  nextParticleId: number;
  nextToastId: number;
  orderSpawnTimer: number;
  turntableAngle: number;
  turntablePads: TurntablePadState[];
  stations: StationState[];
  chefs: [ChefState, ChefState];
  orders: OrderTicket[];
  pendingPlateReturns: number[];
  particles: ParticleState[];
  toasts: ToastNotice[];
  lastCountdownWholeSec: number;
  pendingSounds: SoundEvent[];
}
