import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { JWT_ISSUER, JWT_AUDIENCE } from '../controllers/authController.js';

/**
 * Protects routes by validating the JWT stored in the HttpOnly cookie.
 * Attaches the authenticated admin to req.admin on success.
 */
export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. No token provided.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Admin no longer exists.',
      });
    }

    // Revoke stale tokens — if the admin rotated their password (which bumps
    // tokenVersion in the pre-save hook), every token minted before that
    // rotation carries an outdated `v` claim and must be rejected here instead
    // of remaining valid until natural expiry (7d).
    if (admin.tokenVersion !== (decoded.v ?? 0)) {
      return res.status(401).json({
        success: false,
        message: 'Session revoked. Please log in again.',
      });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Invalid or expired token.',
    });
  }
};
