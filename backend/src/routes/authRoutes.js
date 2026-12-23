import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  getMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many password reset requests. Please try again in 15 minutes.',
  },
});

// Slows down password guessing. Successful sign-ins don't count.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many failed sign-in attempts. Please try again in 15 minutes.',
  },
});

// POST /api/auth/register               — create account
router.post('/register', register);

// POST /api/auth/login                  — authenticate & get token
router.post('/login', loginLimiter, login);

// POST /api/auth/forgot-password        — request password reset link (rate-limited)
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword);

// POST /api/auth/reset-password/:token  — set a new password with valid reset token
router.post('/reset-password/:token', resetPassword);

// GET  /api/auth/me                     — revalidate token on app load (protected)
router.get('/me', protect, getMe);

export default router;
