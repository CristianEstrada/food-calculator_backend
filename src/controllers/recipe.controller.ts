import { Response, NextFunction } from 'express';
import { body, param, query } from 'express-validator';
import { recipeService } from '../services/recipe.service';
import { AuthRequest } from '../types';
import { validate } from '../middleware/validate';

export const recipeValidation = {
  create: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('baseServings')
      .isFloat({ min: 0.01 })
      .withMessage('Base servings must be positive'),
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.ingredientId').isUUID().withMessage('Invalid ingredient ID'),
    body('items.*.qty')
      .isFloat({ min: 0.001 })
      .withMessage('Quantity must be positive'),
    body('items.*.unitId').isInt().withMessage('Invalid unit ID'),
    body('tags').optional().isArray(),
    validate,
  ],
  update: [
    param('id').isUUID().withMessage('Invalid recipe ID'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('baseServings')
      .optional()
      .isFloat({ min: 0.01 })
      .withMessage('Base servings must be positive'),
    body('items').optional().isArray(),
    body('items.*.ingredientId')
      .optional()
      .isUUID()
      .withMessage('Invalid ingredient ID'),
    body('items.*.qty')
      .optional()
      .isFloat({ min: 0.001 })
      .withMessage('Quantity must be positive'),
    validate,
  ],
  delete: [param('id').isUUID().withMessage('Invalid recipe ID'), validate],
  getById: [param('id').isUUID().withMessage('Invalid recipe ID'), validate],
  search: [
    query('search').optional().trim(),
    query('tagId').optional().isUUID(),
    validate,
  ],
};

export class RecipeController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const recipe = await recipeService.create(req.user.userId, req.body);

      res.status(201).json({
        success: true,
        data: recipe,
        message: 'Recipe created successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const search = req.query.search as string | undefined;
      const tagId = req.query.tagId as string | undefined;
      const recipes = await recipeService.findAll(req.user.userId, search, tagId);

      res.status(200).json({
        success: true,
        data: recipes,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const recipe = await recipeService.findById(req.user.userId, req.params.id);

      res.status(200).json({
        success: true,
        data: recipe,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const recipe = await recipeService.update(
        req.user.userId,
        req.params.id,
        req.body
      );

      res.status(200).json({
        success: true,
        data: recipe,
        message: 'Recipe updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const result = await recipeService.delete(req.user.userId, req.params.id);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const recipeController = new RecipeController();
