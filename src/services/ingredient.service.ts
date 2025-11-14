import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { NutritionBasis } from '../types';

interface CreateIngredientData {
  name: string;
  defaultUnitId?: number;
  nutrition?: {
    basis: NutritionBasis;
    energyKcal?: number;
    proteinG?: number;
    fatG?: number;
    carbsG?: number;
    sugarG?: number;
    fiberG?: number;
    sodiumMg?: number;
  };
  density?: {
    densityGPerMl: number;
  };
}

interface UpdateIngredientData extends Partial<CreateIngredientData> {}

export class IngredientService {
  async create(userId: string, data: CreateIngredientData) {
    const { nutrition, density, ...ingredientData } = data;

    // Check if ingredient with same name exists for this user
    const existing = await prisma.ingredient.findUnique({
      where: {
        userId_name: {
          userId,
          name: data.name,
        },
      },
    });

    if (existing) {
      throw new AppError(409, 'Ingredient with this name already exists');
    }

    // Create ingredient with nutrition and density
    const ingredient = await prisma.ingredient.create({
      data: {
        ...ingredientData,
        userId,
        nutrition: nutrition
          ? {
              create: nutrition,
            }
          : undefined,
        density: density
          ? {
              create: density,
            }
          : undefined,
      },
      include: {
        nutrition: true,
        density: true,
        defaultUnit: true,
      },
    });

    return ingredient;
  }

  async findAll(userId: string, search?: string) {
    const ingredients = await prisma.ingredient.findMany({
      where: {
        userId,
        ...(search
          ? {
              name: {
                contains: search,
                mode: 'insensitive',
              },
            }
          : {}),
      },
      include: {
        nutrition: true,
        density: true,
        defaultUnit: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return ingredients;
  }

  async findById(userId: string, id: string) {
    const ingredient = await prisma.ingredient.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        nutrition: true,
        density: true,
        defaultUnit: true,
      },
    });

    if (!ingredient) {
      throw new AppError(404, 'Ingredient not found');
    }

    return ingredient;
  }

  async update(userId: string, id: string, data: UpdateIngredientData) {
    // Verify ownership
    await this.findById(userId, id);

    const { nutrition, density, ...ingredientData } = data;

    // Update ingredient
    const ingredient = await prisma.ingredient.update({
      where: { id },
      data: {
        ...ingredientData,
        nutrition: nutrition
          ? {
              upsert: {
                create: nutrition,
                update: nutrition,
              },
            }
          : undefined,
        density: density
          ? {
              upsert: {
                create: density,
                update: density,
              },
            }
          : undefined,
      },
      include: {
        nutrition: true,
        density: true,
        defaultUnit: true,
      },
    });

    return ingredient;
  }

  async delete(userId: string, id: string) {
    // Verify ownership
    await this.findById(userId, id);

    // Delete ingredient (cascades to nutrition and density)
    await prisma.ingredient.delete({
      where: { id },
    });

    return { message: 'Ingredient deleted successfully' };
  }
}

export const ingredientService = new IngredientService();
