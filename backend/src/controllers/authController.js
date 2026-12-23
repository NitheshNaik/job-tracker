import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ok   = (res, data, status = 200) => res.status(status).json({ success: true,  data });
const fail = (res, error, status = 400) => res.status(status).json({ success: false, error });

const isText = (v) => typeof v === 'string' && v.length > 0;

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const GENERIC_RESET_MESSAGE =
  'If an account exists for this email, a reset link has been sent';

/**
 * Sign a JWT for a given user ID.
 * Reads JWT_SECRET and JWT_EXPIRES_IN from env.
 */
function signToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Build the safe user object to return to the client
 * (never expose the hashed password).
 */
function safeUser(user) {
  return {
    _id:   user._id,
    name:  user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

// ─── POST /api/auth/register ──────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name = '', email, password } = req.body;

    // Basic presence checks (Mongoose also validates, but nice to give clear msgs)
    if (!isText(email) || !isText(password)) {
      return fail(res, 'Email and password are required.', 400);
    }
    if (typeof name !== 'string') {
      return fail(res, 'Name must be text.', 400);
    }

    // Check for duplicate email
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return fail(res, 'An account with this email already exists.', 409);
    }

    // Create user — password hashing happens in the pre-save hook on User model
    const user = await User.create({ name: name.trim(), email, password });

    const token = signToken(user._id);
    return ok(res, { token, user: safeUser(user) }, 201);
  } catch (err) {
    if (err.name === 'ValidationError') {
      // Extract the first validation message for a clean UX error
      const msg = Object.values(err.errors)[0]?.message ?? err.message;
      return fail(res, msg, 400);
    }
    if (err.code === 11000) {
      return fail(res, 'An account with this email already exists.', 409);
    }
    console.error('[authController.register]', err);
    return fail(res, 'Server error during registration.', 500);
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isText(email) || !isText(password)) {
      return fail(res, 'Email and password are required.', 400);
    }

    // Explicitly select password (it's set to select: false on the schema)
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      // Use a generic message — don't reveal whether the email exists
      return fail(res, 'Incorrect email or password.', 401);
    }

    const passwordMatch = await user.matchPassword(password);
    if (!passwordMatch) {
      return fail(res, 'Incorrect email or password.', 401);
    }

    const token = signToken(user._id);
    return ok(res, { token, user: safeUser(user) });
  } catch (err) {
    console.error('[authController.login]', err);
    return fail(res, 'Server error during login.', 500);
  }
};

// ─── POST /api/auth/forgot-password ───────────────────────────────────────────
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.toLowerCase().trim() : '';

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return fail(res, 'Please enter a valid email address.', 400);
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return ok(res, { message: GENERIC_RESET_MESSAGE });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = hashResetToken(rawToken);
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
    const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your Trackr password',
        text: `You requested a password reset. Open this link within 15 minutes to set a new password:\n\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
        html: `<p>You requested a password reset for your Trackr account.</p><p><a href="${resetUrl}">Reset your password</a> (valid for 15 minutes).</p><p>If you did not request this, you can safely ignore this email.</p>`,
      });
    } catch (emailErr) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      console.error('[authController.forgotPassword] Email send failed:', emailErr.message);
    }

    return ok(res, { message: GENERIC_RESET_MESSAGE });
  } catch (err) {
    console.error('[authController.forgotPassword]', err);
    return ok(res, { message: GENERIC_RESET_MESSAGE });
  }
};

// ─── POST /api/auth/reset-password/:token ─────────────────────────────────────
export const resetPassword = async (req, res) => {
  try {
    const rawToken = req.params.token;
    const { password } = req.body;

    if (!rawToken || !rawToken.trim()) {
      return fail(res, 'Reset link is invalid or has expired', 400);
    }

    const hashedToken = hashResetToken(rawToken.trim());

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return fail(res, 'Reset link is invalid or has expired', 400);
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return fail(res, 'Password must be at least 6 characters', 400);
    }

    // Reuses User schema pre('save') bcrypt hashing hook
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return ok(res, { message: 'Password reset successful. You can now sign in.' });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const msg = Object.values(err.errors)[0]?.message ?? err.message;
      return fail(res, msg, 400);
    }
    console.error('[authController.resetPassword]', err);
    return fail(res, 'Server error while resetting password.', 500);
  }
};

// ─── GET /api/auth/me  (protected) ───────────────────────────────────────────
// Called on app load to revalidate a stored token and re-hydrate user state.
export const getMe = async (req, res) => {
  // req.user is already populated by the protect middleware
  return ok(res, { user: safeUser(req.user) });
};
