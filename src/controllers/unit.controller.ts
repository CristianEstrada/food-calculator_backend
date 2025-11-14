import { Response, NextFunction } from 'express';
import { param } from 'express-validator';
import { unitService } from '../services/unit.service';
import { AuthRequest } from '../types';
import { validate } from '../middleware/validate';

export const unitValidation = {
  getByGroup: [param('groupCode').notEmpty().withMessage('Group code is required'), validate],
};

export class UnitController {
  async getAllUnits(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const units = await unitService.getAllUnits();

      res.status(200).json({
        success: true,
        data: units,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllGroups(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const groups = await unitService.getAllGroups();

      res.status(200).json({
        success: true,
        data: groups,
      });
    } catch (error) {
      next(error);
    }
  }

  async getUnitsByGroup(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const units = await unitService.getUnitsByGroup(req.params.groupCode);

      res.status(200).json({
        success: true,
        data: units,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const unitController = new UnitController();
