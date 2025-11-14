import { Response, NextFunction } from 'express';
import { body, param } from 'express-validator';
import { aiService } from '../services/ai.service';
import { AuthRequest } from '../types';
import { validate } from '../middleware/validate';

export const aiValidation = {
  generateRecipe: [
    body('ingredientIds')
      .isArray({ min: 1 })
      .withMessage('At least one ingredient is required'),
    body('ingredientIds.*').isUUID().withMessage('Invalid ingredient ID'),
    body('preferences.cuisineType').optional().isString(),
    body('preferences.mealType').optional().isString(),
    body('preferences.difficulty')
      .optional()
      .isIn(['easy', 'medium', 'hard'])
      .withMessage('Invalid difficulty'),
    body('preferences.servings')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Servings must be positive'),
    validate,
  ],
  analyzeRecipe: [
    param('recipeId').isUUID().withMessage('Invalid recipe ID'),
    body('analysisType')
      .isIn(['nutritional', 'substitutions', 'improvements', 'scaling'])
      .withMessage('Invalid analysis type'),
    validate,
  ],
  suggestIngredients: [
    body('existingIngredientIds')
      .isArray()
      .withMessage('Existing ingredient IDs must be an array'),
    body('existingIngredientIds.*').isUUID().withMessage('Invalid ingredient ID'),
    body('cuisineType').optional().isString(),
    validate,
  ],
};

export class AIController {
  async generateRecipe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const recipe = await aiService.generateRecipe(req.user.userId, req.body);

      res.status(200).json({
        success: true,
        data: recipe,
        message: 'Recipe generated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async analyzeRecipe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const analysis = await aiService.analyzeRecipe(
        req.user.userId,
        req.params.recipeId,
        req.body.analysisType
      );

      res.status(200).json({
        success: true,
        data: analysis,
      });
    } catch (error) {
      next(error);
    }
  }

  async suggestIngredients(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const suggestions = await aiService.suggestIngredients(
        req.user.userId,
        req.body.existingIngredientIds,
        req.body.cuisineType
      );

      res.status(200).json({
        success: true,
        data: suggestions,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const aiController = new AIController();
