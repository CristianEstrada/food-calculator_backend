import { Response, NextFunction } from 'express';
import { body, param, query } from 'express-validator';
import { ingredientService } from '../services/ingredient.service';
import { AuthRequest } from '../types';
import { validate } from '../middleware/validate';

export const ingredientValidation = {
  create: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('defaultUnitId').optional().isInt().withMessage('Invalid unit ID'),
    body('nutrition.basis')
      .optional()
      .isIn(['per_100g', 'per_100ml', 'per_unit'])
      .withMessage('Invalid nutrition basis'),
    body('nutrition.energyKcal')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Energy must be positive'),
    body('density.densityGPerMl')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Density must be positive'),
    validate,
  ],
  update: [
    param('id').isUUID().withMessage('Invalid ingredient ID'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('defaultUnitId').optional().isInt().withMessage('Invalid unit ID'),
    body('nutrition.basis')
      .optional()
      .isIn(['per_100g', 'per_100ml', 'per_unit'])
      .withMessage('Invalid nutrition basis'),
    validate,
  ],
  delete: [param('id').isUUID().withMessage('Invalid ingredient ID'), validate],
  getById: [param('id').isUUID().withMessage('Invalid ingredient ID'), validate],
  search: [
    query('search').optional().trim(),
    validate,
  ],
};

export class IngredientController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const ingredient = await ingredientService.create(
        req.user.userId,
        req.body
      );

      res.status(201).json({
        success: true,
        data: ingredient,
        message: 'Ingredient created successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const search = req.query.search as string | undefined;
      const ingredients = await ingredientService.findAll(
        req.user.userId,
        search
      );

      res.status(200).json({
        success: true,
        data: ingredients,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const ingredient = await ingredientService.findById(
        req.user.userId,
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: ingredient,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const ingredient = await ingredientService.update(
        req.user.userId,
        req.params.id,
        req.body
      );

      res.status(200).json({
        success: true,
        data: ingredient,
        message: 'Ingredient updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const result = await ingredientService.delete(
        req.user.userId,
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const ingredientController = new IngredientController();
