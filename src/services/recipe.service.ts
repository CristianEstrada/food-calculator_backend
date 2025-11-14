import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface RecipeItemInput {
  ingredientId: string;
  qty: number;
  unitId: number;
  sortOrder?: number;
  notes?: string;
}

interface CreateRecipeData {
  name: string;
  baseServings: number;
  items: RecipeItemInput[];
  tags?: string[];
}

interface UpdateRecipeData {
  name?: string;
  baseServings?: number;
  items?: RecipeItemInput[];
  tags?: string[];
}

export class RecipeService {
  async create(userId: string, data: CreateRecipeData) {
    const { items, tags, ...recipeData } = data;

    // Check if recipe with same name exists for this user
    const existing = await prisma.recipe.findUnique({
      where: {
        userId_name: {
          userId,
          name: data.name,
        },
      },
    });

    if (existing) {
      throw new AppError(409, 'Recipe with this name already exists');
    }

    // Verify all ingredients exist and belong to user
    for (const item of items) {
      const ingredient = await prisma.ingredient.findFirst({
        where: {
          id: item.ingredientId,
          userId,
        },
      });

      if (!ingredient) {
        throw new AppError(
          404,
          `Ingredient ${item.ingredientId} not found or doesn't belong to you`
        );
      }
    }

    // Create recipe with items and tags
    const recipe = await prisma.recipe.create({
      data: {
        ...recipeData,
        userId,
        items: {
          create: items,
        },
        tags: tags
          ? {
              create: tags.map((tagName) => ({
                tag: {
                  connectOrCreate: {
                    where: {
                      userId_name: {
                        userId,
                        name: tagName,
                      },
                    },
                    create: {
                      userId,
                      name: tagName,
                    },
                  },
                },
              })),
            }
          : undefined,
      },
      include: {
        items: {
          include: {
            ingredient: true,
            unit: true,
          },
          orderBy: {
            sortOrder: 'asc',
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return recipe;
  }

  async findAll(userId: string, search?: string, tagId?: string) {
    const recipes = await prisma.recipe.findMany({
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
        ...(tagId
          ? {
              tags: {
                some: {
                  tagId,
                },
              },
            }
          : {}),
      },
      include: {
        items: {
          include: {
            ingredient: true,
            unit: true,
          },
          orderBy: {
            sortOrder: 'asc',
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    return recipes;
  }

  async findById(userId: string, id: string) {
    const recipe = await prisma.recipe.findFirst({
      where: {
        id,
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
            unit: true,
          },
          orderBy: {
            sortOrder: 'asc',
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!recipe) {
      throw new AppError(404, 'Recipe not found');
    }

    return recipe;
  }

  async update(userId: string, id: string, data: UpdateRecipeData) {
    // Verify ownership
    await this.findById(userId, id);

    const { items, tags, ...recipeData } = data;

    // If items are being updated, verify all ingredients exist
    if (items) {
      for (const item of items) {
        const ingredient = await prisma.ingredient.findFirst({
          where: {
            id: item.ingredientId,
            userId,
          },
        });

        if (!ingredient) {
          throw new AppError(
            404,
            `Ingredient ${item.ingredientId} not found or doesn't belong to you`
          );
        }
      }
    }

    // Update recipe
    const recipe = await prisma.recipe.update({
      where: { id },
      data: {
        ...recipeData,
        ...(items !== undefined
          ? {
              items: {
                deleteMany: {},
                create: items,
              },
            }
          : {}),
        ...(tags !== undefined
          ? {
              tags: {
                deleteMany: {},
                create: tags.map((tagName) => ({
                  tag: {
                    connectOrCreate: {
                      where: {
                        userId_name: {
                          userId,
                          name: tagName,
                        },
                      },
                      create: {
                        userId,
                        name: tagName,
                      },
                    },
                  },
                })),
              },
            }
          : {}),
      },
      include: {
        items: {
          include: {
            ingredient: true,
            unit: true,
          },
          orderBy: {
            sortOrder: 'asc',
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return recipe;
  }

  async delete(userId: string, id: string) {
    // Verify ownership
    await this.findById(userId, id);

    // Delete recipe (cascades to items and tags)
    await prisma.recipe.delete({
      where: { id },
    });

    return { message: 'Recipe deleted successfully' };
  }
}

export const recipeService = new RecipeService();
