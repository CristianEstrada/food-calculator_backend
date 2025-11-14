import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config/env';
import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { AIRecipeRequest, AIRecipeResponse, AIAnalysisResponse } from '../types';
import { logger } from '../config/logger';

const anthropic = new Anthropic({
  apiKey: config.ANTHROPIC_API_KEY,
});

export class AIService {
  /**
   * Generate a new recipe from available ingredients using AI
   */
  async generateRecipe(
    userId: string,
    request: AIRecipeRequest
  ): Promise<AIRecipeResponse> {
    const { ingredientIds, preferences } = request;

    // Get ingredient details
    const ingredients = await prisma.ingredient.findMany({
      where: {
        id: { in: ingredientIds },
        userId,
      },
      include: {
        nutrition: true,
        defaultUnit: true,
      },
    });

    if (ingredients.length === 0) {
      throw new AppError(400, 'No valid ingredients provided');
    }

    // Get all available units for reference
    const units = await prisma.unit.findMany({
      include: { group: true },
    });

    // Build prompt for Claude
    const prompt = this.buildRecipeGenerationPrompt(
      ingredients,
      units,
      preferences
    );

    try {
      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const responseText =
        message.content[0].type === 'text' ? message.content[0].text : '';

      // Parse AI response
      const recipe = this.parseRecipeResponse(responseText, ingredients, units);

      return recipe;
    } catch (error) {
      logger.error(`AI recipe generation error: ${error}`);
      throw new AppError(500, 'Failed to generate recipe with AI');
    }
  }

  /**
   * Analyze a recipe and provide suggestions
   */
  async analyzeRecipe(
    userId: string,
    recipeId: string,
    analysisType: 'nutritional' | 'substitutions' | 'improvements' | 'scaling'
  ): Promise<AIAnalysisResponse> {
    // Get recipe with full details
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
            unit: true,
          },
        },
      },
    });

    if (!recipe) {
      throw new AppError(404, 'Recipe not found');
    }

    // Build analysis prompt
    const prompt = this.buildAnalysisPrompt(recipe, analysisType);

    try {
      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1500,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const responseText =
        message.content[0].type === 'text' ? message.content[0].text : '';

      return this.parseAnalysisResponse(responseText);
    } catch (error) {
      logger.error(`AI recipe analysis error: ${error}`);
      throw new AppError(500, 'Failed to analyze recipe with AI');
    }
  }

  /**
   * Get ingredient suggestions based on partial recipe
   */
  async suggestIngredients(
    userId: string,
    existingIngredientIds: string[],
    cuisineType?: string
  ): Promise<string[]> {
    // Get user's all ingredients
    const allIngredients = await prisma.ingredient.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
      },
    });

    const existingIngredients = allIngredients.filter((ing) =>
      existingIngredientIds.includes(ing.id)
    );

    const prompt = `Given these ingredients in a recipe:
${existingIngredients.map((i) => `- ${i.name}`).join('\n')}

${cuisineType ? `Cuisine type: ${cuisineType}` : ''}

Suggest 5 complementary ingredients from this available list that would work well with the existing ingredients:
${allIngredients.map((i) => `- ${i.name}`).join('\n')}

Respond with ONLY the ingredient names, one per line, no explanations.`;

    try {
      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 300,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const responseText =
        message.content[0].type === 'text' ? message.content[0].text : '';

      const suggestedNames = responseText
        .split('\n')
        .map((line) => line.trim().replace(/^-\s*/, ''))
        .filter((line) => line.length > 0);

      // Map names back to IDs
      const suggestions = allIngredients
        .filter((ing) => suggestedNames.includes(ing.name))
        .map((ing) => ing.id);

      return suggestions;
    } catch (error) {
      logger.error(`AI ingredient suggestion error: ${error}`);
      throw new AppError(500, 'Failed to suggest ingredients with AI');
    }
  }

  /**
   * Build prompt for recipe generation
   */
  private buildRecipeGenerationPrompt(
    ingredients: any[],
    units: any[],
    preferences?: any
  ): string {
    const ingredientList = ingredients
      .map((ing) => {
        const nutrition = ing.nutrition
          ? `(${ing.nutrition.energyKcal}kcal per ${ing.nutrition.basis})`
          : '';
        return `- ${ing.name} ${nutrition}`;
      })
      .join('\n');

    const unitList = units.map((u) => `${u.code} (${u.name})`).join(', ');

    return `Create a recipe using some or all of these ingredients:
${ingredientList}

${preferences?.cuisineType ? `Cuisine: ${preferences.cuisineType}` : ''}
${preferences?.mealType ? `Meal type: ${preferences.mealType}` : ''}
${preferences?.difficulty ? `Difficulty: ${preferences.difficulty}` : ''}
${preferences?.servings ? `Servings: ${preferences.servings}` : 'Servings: 4'}

Available units: ${unitList}

Respond in this EXACT JSON format:
{
  "name": "Recipe Name",
  "description": "Brief description",
  "servings": 4,
  "difficulty": "easy|medium|hard",
  "estimatedTime": "30 minutes",
  "ingredients": [
    {
      "name": "ingredient name exactly as listed above",
      "qty": 100,
      "unit": "g"
    }
  ],
  "instructions": [
    "Step 1",
    "Step 2"
  ],
  "tags": ["tag1", "tag2"]
}

Make sure ingredient names match EXACTLY as provided above. Use appropriate units and realistic quantities.`;
  }

  /**
   * Build prompt for recipe analysis
   */
  private buildAnalysisPrompt(recipe: any, analysisType: string): string {
    const items = recipe.items
      .map(
        (item: any) =>
          `- ${item.ingredient.name}: ${item.qty} ${item.unit.code}${
            item.ingredient.nutrition
              ? ` (${item.ingredient.nutrition.energyKcal}kcal/${item.ingredient.nutrition.basis})`
              : ''
          }`
      )
      .join('\n');

    const basePrompt = `Recipe: ${recipe.name}
Base servings: ${recipe.baseServings}

Ingredients:
${items}`;

    const analysisPrompts = {
      nutritional: `${basePrompt}

Provide a nutritional analysis of this recipe. Include:
1. Overall nutritional balance
2. Health benefits
3. Any nutritional concerns
4. Suggestions for improving nutritional value`,

      substitutions: `${basePrompt}

Suggest ingredient substitutions for this recipe:
1. Healthier alternatives
2. Allergen-free options
3. Budget-friendly alternatives
4. Seasonal substitutions`,

      improvements: `${basePrompt}

Suggest improvements to this recipe:
1. Flavor enhancements
2. Texture improvements
3. Cooking technique suggestions
4. Presentation ideas`,

      scaling: `${basePrompt}

Provide advice on scaling this recipe:
1. Tips for making larger batches
2. Tips for making smaller portions
3. Ingredients that don't scale linearly
4. Storage suggestions`,
    };

    return (
      analysisPrompts[analysisType as keyof typeof analysisPrompts] || basePrompt
    );
  }

  /**
   * Parse recipe response from AI
   */
  private parseRecipeResponse(
    response: string,
    ingredients: any[],
    units: any[]
  ): AIRecipeResponse {
    try {
      // Extract JSON from response (might have markdown code blocks)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Map ingredient names to IDs and unit codes to IDs
      const mappedIngredients = parsed.ingredients.map((item: any) => {
        const ingredient = ingredients.find(
          (ing) => ing.name.toLowerCase() === item.name.toLowerCase()
        );

        if (!ingredient) {
          throw new Error(`Ingredient not found: ${item.name}`);
        }

        const unit = units.find((u) => u.code === item.unit);
        if (!unit) {
          throw new Error(`Unit not found: ${item.unit}`);
        }

        return {
          ingredientId: ingredient.id,
          qty: Number(item.qty),
          unitId: unit.id,
        };
      });

      return {
        name: parsed.name,
        description: parsed.description,
        servings: Number(parsed.servings),
        ingredients: mappedIngredients,
        instructions: parsed.instructions,
        tags: parsed.tags,
        estimatedTime: parsed.estimatedTime,
        difficulty: parsed.difficulty,
      };
    } catch (error) {
      logger.error(`Failed to parse AI recipe response: ${error}`);
      throw new AppError(500, 'Failed to parse AI-generated recipe');
    }
  }

  /**
   * Parse analysis response from AI
   */
  private parseAnalysisResponse(response: string): AIAnalysisResponse {
    // Split response into sections
    const sections = response.split('\n\n');
    const suggestions: string[] = [];
    const warnings: string[] = [];

    // Extract suggestions and warnings
    sections.forEach((section) => {
      if (section.toLowerCase().includes('suggestion')) {
        suggestions.push(section);
      } else if (
        section.toLowerCase().includes('warning') ||
        section.toLowerCase().includes('concern')
      ) {
        warnings.push(section);
      }
    });

    return {
      analysis: response,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  }
}

export const aiService = new AIService();
