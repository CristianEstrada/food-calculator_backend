import { Router } from 'express';
import {
  ingredientController,
  ingredientValidation,
} from '../controllers/ingredient.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/v1/ingredients
 * @desc    Create a new ingredient
 * @access  Private
 */
router.post('/', ingredientValidation.create, (req, res, next) =>
  ingredientController.create(req, res, next)
);

/**
 * @route   GET /api/v1/ingredients
 * @desc    Get all ingredients (with optional search)
 * @access  Private
 */
router.get('/', ingredientValidation.search, (req, res, next) =>
  ingredientController.getAll(req, res, next)
);

/**
 * @route   GET /api/v1/ingredients/:id
 * @desc    Get ingredient by ID
 * @access  Private
 */
router.get('/:id', ingredientValidation.getById, (req, res, next) =>
  ingredientController.getById(req, res, next)
);

/**
 * @route   PUT /api/v1/ingredients/:id
 * @desc    Update ingredient
 * @access  Private
 */
router.put('/:id', ingredientValidation.update, (req, res, next) =>
  ingredientController.update(req, res, next)
);

/**
 * @route   DELETE /api/v1/ingredients/:id
 * @desc    Delete ingredient
 * @access  Private
 */
router.delete('/:id', ingredientValidation.delete, (req, res, next) =>
  ingredientController.delete(req, res, next)
);

export default router;
