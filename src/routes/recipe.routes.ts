import { Router } from 'express';
import { recipeController, recipeValidation } from '../controllers/recipe.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/v1/recipes
 * @desc    Create a new recipe
 * @access  Private
 */
router.post('/', recipeValidation.create, (req, res, next) =>
  recipeController.create(req, res, next)
);

/**
 * @route   GET /api/v1/recipes
 * @desc    Get all recipes (with optional search and tag filter)
 * @access  Private
 */
router.get('/', recipeValidation.search, (req, res, next) =>
  recipeController.getAll(req, res, next)
);

/**
 * @route   GET /api/v1/recipes/:id
 * @desc    Get recipe by ID
 * @access  Private
 */
router.get('/:id', recipeValidation.getById, (req, res, next) =>
  recipeController.getById(req, res, next)
);

/**
 * @route   PUT /api/v1/recipes/:id
 * @desc    Update recipe
 * @access  Private
 */
router.put('/:id', recipeValidation.update, (req, res, next) =>
  recipeController.update(req, res, next)
);

/**
 * @route   DELETE /api/v1/recipes/:id
 * @desc    Delete recipe
 * @access  Private
 */
router.delete('/:id', recipeValidation.delete, (req, res, next) =>
  recipeController.delete(req, res, next)
);

export default router;
