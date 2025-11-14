import { Router } from 'express';
import authRoutes from './auth.routes';
import ingredientRoutes from './ingredient.routes';
import recipeRoutes from './recipe.routes';
import calculationRoutes from './calculation.routes';
import unitRoutes from './unit.routes';
import aiRoutes from './ai.routes';

const router = Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/ingredients', ingredientRoutes);
router.use('/recipes', recipeRoutes);
router.use('/calculations', calculationRoutes);
router.use('/units', unitRoutes);
router.use('/ai', aiRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FoodCalc API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
