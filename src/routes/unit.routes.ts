import { Router } from 'express';
import { unitController, unitValidation } from '../controllers/unit.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/units
 * @desc    Get all units
 * @access  Private
 */
router.get('/', (req, res, next) => unitController.getAllUnits(req, res, next));

/**
 * @route   GET /api/v1/units/groups
 * @desc    Get all unit groups
 * @access  Private
 */
router.get('/groups', (req, res, next) =>
  unitController.getAllGroups(req, res, next)
);

/**
 * @route   GET /api/v1/units/groups/:groupCode
 * @desc    Get units by group
 * @access  Private
 */
router.get('/groups/:groupCode', unitValidation.getByGroup, (req, res, next) =>
  unitController.getUnitsByGroup(req, res, next)
);

export default router;
