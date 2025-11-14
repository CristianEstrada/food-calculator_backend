import { Response, NextFunction } from 'express';
import { body, param, query } from 'express-validator';
import { calculationService } from '../services/calculation.service';
import { AuthRequest } from '../types';
import { validate } from '../middleware/validate';

export const calculationValidation = {
  calculate: [
    body('recipeId').isUUID().withMessage('Invalid recipe ID'),
    body('targetMode')
      .isIn(['servings', 'batch'])
      .withMessage('Target mode must be servings or batch'),
    body('targetValue')
      .isFloat({ min: 0.01 })
      .withMessage('Target value must be positive'),
    validate,
  ],
  getHistory: [
    query('recipeId').optional().isUUID().withMessage('Invalid recipe ID'),
    validate,
  ],
  getById: [param('id').isUUID().withMessage('Invalid calculation run ID'), validate],
};

export class CalculationController {
  async calculate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const result = await calculationService.calculateRecipe(
        req.user.userId,
        req.body
      );

      res.status(200).json({
        success: true,
        data: result,
        message: 'Recipe calculated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const recipeId = req.query.recipeId as string | undefined;
      const history = await calculationService.getCalculationHistory(
        req.user.userId,
        recipeId
      );

      res.status(200).json({
        success: true,
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('User not authenticated');

      const calcRun = await calculationService.getCalculationRun(
        req.user.userId,
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: calcRun,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const calculationController = new CalculationController();
