import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { catchAsync } from '../middlewares/errorHandler.js';

// JWT issuer/audience — pinned so a token minted for another service (or an
// attacker replaying one from a different system sharing the secret) is
// rejected at verify time rather than silently trusted.
const JWT_ISSUER = 'skaiki-api';
const JWT_AUDIENCE = 'skaiki-front';

// Signs a JWT carrying the admin id and the current tokenVersion. The `v` claim
// is what makes password rotation revoke outstanding sessions — see
// authMiddleware.protect, which rejects a token whose `v` is stale.
const signToken = (admin) =>
  jwt.sign({ id: admin._id, v: admin.tokenVersion ?? 0 }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

// Builds the HttpOnly cookie options.
const cookieOptions = () => {
  const days = Number(process.env.COOKIE_EXPIRES_DAYS || 7);
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: days * 24 * 60 * 60 * 1000,
  };
};

export { JWT_ISSUER, JWT_AUDIENCE, signToken, cookieOptions };

/**
 * POST /api/auth/login
 * Authenticates an admin and issues a JWT via an HttpOnly cookie.
 */
export const login = catchAsync(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide username and password.',
    });
  }

  // password has select:false, so explicitly request it
  const admin = await Admin.findOne({ username }).select('+password');

  if (!admin || !(await admin.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials.',
    });
  }

  const token = signToken(admin);

  res.cookie('token', token, cookieOptions());

  res.status(200).json({
    success: true,
    data: { id: admin._id, username: admin.username },
  });
});

/**
 * POST /api/auth/logout
 * Clears the auth cookie.
 */
export const logout = catchAsync(async (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 0,
  });

  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated admin (requires protect middleware).
 */
export const checkMe = catchAsync(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { id: req.admin._id, username: req.admin.username },
  });
});
