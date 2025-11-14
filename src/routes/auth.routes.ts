import { Router } from 'express';
import { authController, authValidation } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', authValidation.register, (req, res, next) =>
  authController.register(req, res, next)
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', authValidation.login, (req, res, next) =>
  authController.login(req, res, next)
);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Public
 */
router.post('/logout', authValidation.refresh, (req, res, next) =>
  authController.logout(req, res, next)
);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', authValidation.refresh, (req, res, next) =>
  authController.refresh(req, res, next)
);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', authenticate, (req, res, next) =>
  authController.getCurrentUser(req, res, next)
);

export default router;
