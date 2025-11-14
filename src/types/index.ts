import { Request } from 'express';

// Auth Types
export interface JwtPayload {
  userId: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Ingredient Types
export type NutritionBasis = 'per_100g' | 'per_100ml' | 'per_unit';

export interface IngredientWithDetails {
  id: string;
  name: string;
  defaultUnitId: number | null;
  nutrition?: {
    basis: NutritionBasis;
    energyKcal: number | null;
    proteinG: number | null;
    fatG: number | null;
    carbsG: number | null;
    sugarG: number | null;
    fiberG: number | null;
    sodiumMg: number | null;
  };
  density?: {
    densityGPerMl: number;
  };
}

// Recipe Types
export type CalcTargetMode = 'servings' | 'batch';

export interface RecipeWithItems {
  id: string;
  name: string;
  baseServings: number;
  items: RecipeItemWithDetails[];
  tags?: { id: string; name: string }[];
}

export interface RecipeItemWithDetails {
  ingredientId: string;
  ingredientName: string;
  qty: number;
  unitId: number;
  unitCode: string;
  notes?: string;
}

// Calculation Types
export interface CalculationRequest {
  recipeId: string;
  targetMode: CalcTargetMode;
  targetValue: number;
}

export interface CalculationResult {
  calcRunId: string;
  recipeId: string;
  targetMode: CalcTargetMode;
  targetValue: number;
  baseServings: number;
  multiplier: number;
  items: CalculatedIngredient[];
  totalNutrition: NutritionSummary;
}

export interface CalculatedIngredient {
  ingredientId: string;
  ingredientName: string;
  qtyOut: number;
  unitId: number;
  unitCode: string;
  nutrition: NutritionSummary;
}

export interface NutritionSummary {
  energyKcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  sodiumMg: number;
}

// AI Types
export interface AIRecipeRequest {
  ingredientIds: string[];
  preferences?: {
    cuisineType?: string;
    mealType?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    servings?: number;
  };
}

export interface AIRecipeAnalysisRequest {
  recipeId: string;
  analysisType: 'nutritional' | 'substitutions' | 'improvements' | 'scaling';
}

export interface AIRecipeResponse {
  name: string;
  description: string;
  servings: number;
  ingredients: {
    ingredientId: string;
    qty: number;
    unitId: number;
  }[];
  instructions: string[];
  tags?: string[];
  estimatedTime?: string;
  difficulty?: string;
}

export interface AIAnalysisResponse {
  analysis: string;
  suggestions?: string[];
  warnings?: string[];
}
