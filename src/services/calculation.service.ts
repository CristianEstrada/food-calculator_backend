import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { unitService } from './unit.service';
import {
  CalcTargetMode,
  CalculationResult,
  NutritionSummary,
  CalculatedIngredient,
} from '../types';

interface CalculationRequest {
  recipeId: string;
  targetMode: CalcTargetMode;
  targetValue: number;
}

export class CalculationService {
  /**
   * Calculate recipe quantities and nutrition for a target value
   */
  async calculateRecipe(
    userId: string,
    request: CalculationRequest
  ): Promise<CalculationResult> {
    const { recipeId, targetMode, targetValue } = request;

    // Get recipe with all items and ingredient details
    const recipe = await prisma.recipe.findFirst({
      where: {
        id: recipeId,
        userId,
      },
      include: {
        items: {
          include: {
            ingredient: {
              include: {
                nutrition: true,
                density: true,
              },
            },
            unit: {
              include: {
                group: true,
              },
            },
          },
        },
      },
    });

    if (!recipe) {
      throw new AppError(404, 'Recipe not found');
    }

    // Calculate multiplier based on target mode
    const baseServings = Number(recipe.baseServings);
    let multiplier: number;

    if (targetMode === 'servings') {
      multiplier = targetValue / baseServings;
    } else if (targetMode === 'batch') {
      multiplier = targetValue;
    } else {
      throw new AppError(400, 'Invalid target mode');
    }

    // Calculate quantities for each ingredient
    const calculatedItems: CalculatedIngredient[] = [];
    const totalNutrition: NutritionSummary = {
      energyKcal: 0,
      proteinG: 0,
      fatG: 0,
      carbsG: 0,
      sodiumMg: 0,
    };

    for (const item of recipe.items) {
      const scaledQty = Number(item.qty) * multiplier;

      // Calculate nutrition for this ingredient
      const nutrition = await this.calculateIngredientNutrition(
        item.ingredient,
        scaledQty,
        item.unitId
      );

      calculatedItems.push({
        ingredientId: item.ingredientId,
        ingredientName: item.ingredient.name,
        qtyOut: scaledQty,
        unitId: item.unitId,
        unitCode: item.unit.code,
        nutrition,
      });

      // Add to total
      totalNutrition.energyKcal += nutrition.energyKcal;
      totalNutrition.proteinG += nutrition.proteinG;
      totalNutrition.fatG += nutrition.fatG;
      totalNutrition.carbsG += nutrition.carbsG;
      totalNutrition.sodiumMg += nutrition.sodiumMg;
    }

    // Store calculation run in database
    const calcRun = await prisma.calcRun.create({
      data: {
        userId,
        recipeId,
        targetMode,
        targetValue,
        baseServings,
        items: {
          create: calculatedItems.map((item) => ({
            ingredientId: item.ingredientId,
            qtyOut: item.qtyOut,
            unitId: item.unitId,
            energyKcal: item.nutrition.energyKcal,
            proteinG: item.nutrition.proteinG,
            fatG: item.nutrition.fatG,
            carbsG: item.nutrition.carbsG,
            sodiumMg: item.nutrition.sodiumMg,
          })),
        },
      },
    });

    return {
      calcRunId: calcRun.id,
      recipeId,
      targetMode,
      targetValue,
      baseServings,
      multiplier,
      items: calculatedItems,
      totalNutrition,
    };
  }

  /**
   * Calculate nutrition for a specific ingredient quantity
   */
  private async calculateIngredientNutrition(
    ingredient: any,
    quantity: number,
    unitId: number
  ): Promise<NutritionSummary> {
    if (!ingredient.nutrition) {
      return {
        energyKcal: 0,
        proteinG: 0,
        fatG: 0,
        carbsG: 0,
        sodiumMg: 0,
      };
    }

    const { basis } = ingredient.nutrition;
    let referenceQuantity: number;

    // Convert quantity to the reference basis
    if (basis === 'per_100g') {
      // Convert to grams
      const { quantity: qtyInGrams } = await unitService.convertToBase(
        unitId,
        quantity,
        ingredient.id
      );
      referenceQuantity = qtyInGrams / 100; // per 100g
    } else if (basis === 'per_100ml') {
      // Convert to ml
      const { quantity: qtyInMl } = await unitService.convertToBase(
        unitId,
        quantity,
        ingredient.id
      );
      referenceQuantity = qtyInMl / 100; // per 100ml
    } else if (basis === 'per_unit') {
      // Use quantity as-is (must be in count units)
      referenceQuantity = quantity;
    } else {
      throw new AppError(400, `Unknown nutrition basis: ${basis}`);
    }

    // Calculate nutrition values
    return {
      energyKcal: Number(ingredient.nutrition.energyKcal || 0) * referenceQuantity,
      proteinG: Number(ingredient.nutrition.proteinG || 0) * referenceQuantity,
      fatG: Number(ingredient.nutrition.fatG || 0) * referenceQuantity,
      carbsG: Number(ingredient.nutrition.carbsG || 0) * referenceQuantity,
      sodiumMg: Number(ingredient.nutrition.sodiumMg || 0) * referenceQuantity,
    };
  }

  /**
   * Get calculation history for a user
   */
  async getCalculationHistory(userId: string, recipeId?: string) {
    return prisma.calcRun.findMany({
      where: {
        userId,
        ...(recipeId ? { recipeId } : {}),
      },
      include: {
        recipe: {
          select: {
            id: true,
            name: true,
          },
        },
        items: {
          include: {
            ingredient: {
              select: {
                id: true,
                name: true,
              },
            },
            unit: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });
  }

  /**
   * Get a specific calculation run
   */
  async getCalculationRun(userId: string, calcRunId: string) {
    const calcRun = await prisma.calcRun.findFirst({
      where: {
        id: calcRunId,
        userId,
      },
      include: {
        recipe: true,
        items: {
          include: {
            ingredient: true,
            unit: true,
          },
        },
      },
    });

    if (!calcRun) {
      throw new AppError(404, 'Calculation run not found');
    }

    return calcRun;
  }
}

export const calculationService = new CalculationService();
