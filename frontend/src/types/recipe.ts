export interface Recipe {
  id: string;
  title: string;
  description: string;
  summary?: string;
  prepTime: number;
  cookTime: number;
  totalTimeMin?: number;
  servings: number;
  difficulty: string;
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  steps?: string[];
  nutrition: RecipeNutrition;
  tags: string[];
  missingIngredients: string[];
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  source?: string;
}

export interface RecipeIngredient {
  id?: string;
  name: string;
  amount?: string;
  quantity?: number;
  unit: string;
  available?: boolean;
  availableInPantry?: boolean;
  optional?: boolean;
  required?: boolean;
}

export interface RecipeInstruction {
  step: number;
  instruction: string;
  duration?: number;
}

export interface RecipeNutrition {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
}

export interface RecipeGenerationRequest {
  availableIngredients: string[];
  dietaryRestrictions: string[];
  allergens: string[];
  maxCookingTime: number;
  servings: number;
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';
  skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  cuisine?: string;
  count?: number;
}

export const MEAL_TYPES = [
  { value: 'BREAKFAST', label: 'Doručak', emoji: '🌅' },
  { value: 'LUNCH', label: 'Ručak', emoji: '☀️' },
  { value: 'DINNER', label: 'Večera', emoji: '🌙' },
  { value: 'SNACK', label: 'Međuobrok', emoji: '🍿' }
] as const;

export const SKILL_LEVELS = [
  { value: 'BEGINNER', label: 'Početnik', description: 'Jednostavni recepti' },
  { value: 'INTERMEDIATE', label: 'Srednji', description: 'Umjereno složeni recepti' },
  { value: 'ADVANCED', label: 'Napredni', description: 'Složeni recepti i tehnike' }
] as const;

export const CUISINE_TYPES = [
  'Mediteranska',
  'Talijanska', 
  'Azijska',
  'Meksička',
  'Francuska',
  'Balkanska',
  'Indijska',
  'Tajlandska',
  'Američka',
  'Bliskoistočna'
];

export const getDifficultyColor = (difficulty: string) => {
  switch (difficulty.toLowerCase()) {
    case 'easy':
    case 'lako':
      return 'text-green-600 bg-green-50';
    case 'medium':
    case 'srednje':
      return 'text-yellow-600 bg-yellow-50';
    case 'hard':
    case 'teško':
      return 'text-red-600 bg-red-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

export const formatCookingTime = (minutes: number) => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}min`;
};