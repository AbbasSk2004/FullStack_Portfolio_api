import rateLimit from 'express-rate-limit';

// -----------------------------------------------------------------------------
// Rate limiters for the public API.
//
// Three classes:
// 1. loginLimiter — protects /api/auth/login from brute-force
// 2. submitLimiter — aggressive cap on public write endpoints (inquiries, bookings)
//    to prevent spam/DB exhaustion. 10 req/hour per IP allows a user to submit
//    an inquiry + book a call without lockout while still protecting the DB.
// 3. globalApiLimiter — broad safety net for the entire /api surface. 100 req/15min
//    per IP is generous enough for legitimate browsing but constrains scripted abuse.
//
// All operate at the IP level (req.ip), which depends on `trust proxy` being
// correctly set to the actual hop count — see server.js.
// -----------------------------------------------------------------------------

// Throttle repeated login attempts to mitigate brute-force attacks.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 login requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in 15 minutes.',
  },
});

/**
 * Public write endpoints (POST /api/inquiries, POST /api/bookings).
 * 10 requests per hour per IP — tight enough to stop spam, loose enough that a
 * user can submit an inquiry and book a call without hitting the limit.
 */
export const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many submissions from this IP. Please try again later.',
  },
});

/**
 * Global API limiter — catches every request under /api.
 * 100 requests per 15 minutes per IP — allows normal browsing, filters bot abuse.
 */
export const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please slow down.',
  },
});

