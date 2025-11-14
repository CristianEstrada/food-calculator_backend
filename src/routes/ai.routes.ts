import { Router } from 'express';
import { aiController, aiValidation } from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/v1/ai/generate-recipe
 * @desc    Generate a recipe using AI based on ingredients
 * @access  Private
 */
router.post('/generate-recipe', aiValidation.generateRecipe, (req, res, next) =>
  aiController.generateRecipe(req, res, next)
);

/**
 * @route   POST /api/v1/ai/analyze-recipe/:recipeId
 * @desc    Analyze a recipe using AI
 * @access  Private
 */
router.post(
  '/analyze-recipe/:recipeId',
  aiValidation.analyzeRecipe,
  (req, res, next) => aiController.analyzeRecipe(req, res, next)
);

/**
 * @route   POST /api/v1/ai/suggest-ingredients
 * @desc    Get AI suggestions for complementary ingredients
 * @access  Private
 */
router.post(
  '/suggest-ingredients',
  aiValidation.suggestIngredients,
  (req, res, next) => aiController.suggestIngredients(req, res, next)
);

export default router;
