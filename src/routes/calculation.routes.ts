import { Router } from 'express';
import {
  calculationController,
  calculationValidation,
} from '../controllers/calculation.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/v1/calculations
 * @desc    Calculate recipe quantities and nutrition
 * @access  Private
 */
router.post('/', calculationValidation.calculate, (req, res, next) =>
  calculationController.calculate(req, res, next)
);

/**
 * @route   GET /api/v1/calculations
 * @desc    Get calculation history
 * @access  Private
 */
router.get('/', calculationValidation.getHistory, (req, res, next) =>
  calculationController.getHistory(req, res, next)
);

/**
 * @route   GET /api/v1/calculations/:id
 * @desc    Get calculation run by ID
 * @access  Private
 */
router.get('/:id', calculationValidation.getById, (req, res, next) =>
  calculationController.getById(req, res, next)
);

export default router;
