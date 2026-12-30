import type {
  ChefCharacterDef,
  ChefCharacterId,
  IngredientType,
  LevelDefinition,
  LevelId,
  PlateIngredient,
  RecipeDefinition,
  RecipeId,
} from './types';

export const RECIPES: Record<RecipeId, RecipeDefinition> = {
  plain_burger: {
    id: 'plain_burger',
    name: 'Classic Burger',
    shortLabel: 'Burger Cổ Điển',
    ingredients: ['bun', 'cooked_patty'],
    basePoints: 40,
    timeLimit: 48,
  },
  cheese_burger: {
    id: 'cheese_burger',
    name: 'Cheeseburger',
    shortLabel: 'Burger Phô Mai',
    ingredients: ['bun', 'cooked_patty', 'cheese'],
    basePoints: 55,
    timeLimit: 54,
  },
  lettuce_burger: {
    id: 'lettuce_burger',
    name: 'Fresh Lettuce Burger',
    shortLabel: 'Burger Rau Xanh',
    ingredients: ['bun', 'cooked_patty', 'chopped_lettuce'],
    basePoints: 60,
    timeLimit: 58,
  },
  deluxe_burger: {
    id: 'deluxe_burger',
    name: 'Sunrise Supreme',
    shortLabel: 'Burger Đặc Biệt',
    ingredients: ['bun', 'cooked_patty', 'cheese', 'chopped_lettuce', 'chopped_tomato'],
    basePoints: 85,
    timeLimit: 68,
  },
};

export const INGREDIENT_LABELS: Record<IngredientType, string> = {
  bun: 'Vỏ bánh',
  lettuce: 'Xà lách',
  tomato: 'Cà chua',
  cheese: 'Phô mai',
  raw_patty: 'Thịt sống',
  chopped_lettuce: 'Xà lách thái',
  chopped_tomato: 'Cà chua lát',
  cooked_patty: 'Thịt chín',
  burnt_patty: 'Thịt cháy',
};

export const CHEF_ROSTER: ChefCharacterDef[] = [
  {
    id: 'owl',
    name: 'Cú Hạt Dẻ',
    shortName: 'Cú',
    speciesLabel: 'Chestnut Owl',
    scarfColor: '#22d3ee',
    jacketColor: '#1d9a9e',
    accentColor: '#f59e0b',
    skinOrFurColor: '#8d5b3c',
    secondaryColor: '#f7ead6',
  },
  {
    id: 'raccoon',
    name: 'Gấu Mèo Bạc',
    shortName: 'Gấu mèo',
    speciesLabel: 'Silver Raccoon',
    scarfColor: '#ef4444',
    jacketColor: '#1d9a9e',
    accentColor: '#374151',
    skinOrFurColor: '#9ca3af',
    secondaryColor: '#262b36',
  },
  {
    id: 'curls',
    name: 'Bếp Trưởng Xoăn',
    shortName: 'Xoăn',
    speciesLabel: 'Curls Chef',
    scarfColor: '#84cc16',
    jacketColor: '#0f766e',
    accentColor: '#241812',
    skinOrFurColor: '#8c5332',
    secondaryColor: '#241812',
  },
  {
    id: 'cat',
    name: 'Mèo Cam',
    shortName: 'Mèo cam',
    speciesLabel: 'Ginger Cat',
    scarfColor: '#f59e0b',
    jacketColor: '#0e7490',
    accentColor: '#d97706',
    skinOrFurColor: '#ea8c38',
    secondaryColor: '#fff3dc',
  },
  {
    id: 'beard',
    name: 'Chú Râu Đỏ',
    shortName: 'Râu đỏ',
    speciesLabel: 'Beard Chef',
    scarfColor: '#a855f7',
    jacketColor: '#155e75',
    accentColor: '#9a3412',
    skinOrFurColor: '#c99768',
    secondaryColor: '#8f391b',
  },
  {
    id: 'wheelchair',
    name: 'Đầu Bếp Tóc Tết',
    shortName: 'Xe lăn',
    speciesLabel: 'Braids Chef',
    scarfColor: '#fb7185',
    jacketColor: '#0d9488',
    accentColor: '#14b8a6',
    skinOrFurColor: '#5c3622',
    secondaryColor: '#1e1613',
    usesWheelchair: true,
  },
];

export const CHEF_BY_ID: Record<ChefCharacterId, ChefCharacterDef> = Object.fromEntries(
  CHEF_ROSTER.map((chef) => [chef.id, chef]),
) as Record<ChefCharacterId, ChefCharacterDef>;

export const LEVELS: LevelDefinition[] = [
  {
    id: '1-1',
    name: 'Mỏ Núi Lửa',
    subtitle: 'Bàn xoay dây xích trên dòng dung nham',
    theme: 'volcanic',
    durationSec: 150,
    turntableSpeed: 0.38,
    orderIntervalSec: 14,
    maxOrders: 5,
    allowedRecipes: ['plain_burger', 'cheese_burger', 'lettuce_burger'],
    starThresholds: [120, 240, 380],
    overworldPos: [-4.5, 0.21, 2.2],
  },
  {
    id: '1-2',
    name: 'Bếp Khinh Khí Cầu',
    subtitle: 'Giỏ mây trôi giữa biển mây hoàng hôn',
    theme: 'balloon',
    durationSec: 150,
    turntableSpeed: 0.55,
    orderIntervalSec: 12.5,
    maxOrders: 5,
    allowedRecipes: ['plain_burger', 'cheese_burger', 'lettuce_burger', 'deluxe_burger'],
    starThresholds: [160, 300, 460],
    overworldPos: [0.4, 0.28, 0.0],
  },
  {
    id: '1-5',
    name: 'Tàu Cướp Biển',
    subtitle: 'Boong gỗ vượt sóng xanh ngọc rực nắng',
    theme: 'pirate',
    durationSec: 165,
    turntableSpeed: 0.72,
    orderIntervalSec: 11.5,
    maxOrders: 5,
    allowedRecipes: ['cheese_burger', 'lettuce_burger', 'deluxe_burger'],
    starThresholds: [200, 360, 540],
    overworldPos: [2.8, 1.13, -3.0],
  },
];

export const LEVEL_BY_ID: Record<LevelId, LevelDefinition> = Object.fromEntries(
  LEVELS.map((level) => [level.id, level]),
) as Record<LevelId, LevelDefinition>;

export function isPlateIngredient(ingredient: IngredientType): ingredient is PlateIngredient {
  return (
    ingredient === 'bun' ||
    ingredient === 'cooked_patty' ||
    ingredient === 'cheese' ||
    ingredient === 'chopped_lettuce' ||
    ingredient === 'chopped_tomato'
  );
}

export function canAddToPlate(
  contents: PlateIngredient[],
  ingredient: IngredientType,
): ingredient is PlateIngredient {
  if (!isPlateIngredient(ingredient)) {
    return false;
  }
  return !contents.includes(ingredient);
}

export function canMergePlates(a: PlateIngredient[], b: PlateIngredient[]): boolean {
  if (a.length === 0 && b.length === 0) {
    return false;
  }
  return a.every((ing) => !b.includes(ing));
}

export function getChoppableOutput(ingredient: IngredientType): IngredientType | null {
  if (ingredient === 'lettuce') return 'chopped_lettuce';
  if (ingredient === 'tomato') return 'chopped_tomato';
  return null;
}

export function matchesRecipe(contents: PlateIngredient[], recipeId: RecipeId): boolean {
  const required = RECIPES[recipeId].ingredients;
  if (contents.length !== required.length) {
    return false;
  }
  return required.every((ing) => contents.includes(ing));
}

export function computeEarnedStars(
  score: number,
  thresholds: [number, number, number],
): 0 | 1 | 2 | 3 {
  if (score >= thresholds[2]) return 3;
  if (score >= thresholds[1]) return 2;
  if (score >= thresholds[0]) return 1;
  return 0;
}
