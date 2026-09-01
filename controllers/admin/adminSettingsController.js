import Admin from '../../models/Admin.js';
import { catchAsync } from '../../middlewares/errorHandler.js';
import { signToken, cookieOptions } from '../authController.js';

// -----------------------------------------------------------------------------
// ADMIN settings controller (private). Mounted at /api/admin/settings, behind
// the `protect` + `requireAdmin` gate in routes/admin/index.js.
//
// Account settings for the authenticated admin: username and/or password
// update. Business rules live here — the backend has no services layer;
// controllers own their logic (same pattern as authController.js).
//
// SECURITY:
//   - currentPassword is ALWAYS verified, even inside an authenticated session.
//   - Only the three known fields are read off the body (no mass assignment).
//   - The new password is assigned in plaintext on purpose: the model's
//     pre-save hook hashes it AND bumps tokenVersion, which revokes every
//     previously-issued JWT. Because that revocation includes the cookie this
//     very request arrived on, we re-issue the session cookie after a password
//     rotation so the current device stays signed in (other devices log out).
// -----------------------------------------------------------------------------

/**
 * PUT /api/admin/settings — update the authenticated admin's username and/or
 * password. `currentPassword` is required; `username` and `newPassword` are
 * each optional.
 */
export const updateSettings = catchAsync(async (req, res) => {
  const { username, currentPassword, newPassword } = req.body;

  if (!currentPassword) {
    return res.status(400).json({
      success: false,
      message: 'Current password is required to change account settings.',
    });
  }

  // password has select:false — explicitly request the hash for comparison.
  const admin = await Admin.findById(req.admin._id).select('+password');

  if (!admin) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Admin no longer exists.',
    });
  }

  // Re-authenticate: account changes always require proof of the current
  // password, even though the request already carries a valid JWT.
  if (!(await admin.comparePassword(currentPassword))) {
    return res.status(401).json({
      success: false,
      message: 'Current password is incorrect.',
    });
  }

  // --- Username (only applied when it actually changes) ----------------------
  const nextUsername = typeof username === 'string' ? username.trim() : '';

  if (nextUsername && nextUsername !== admin.username) {
    if (nextUsername.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Username must be at least 3 characters.',
      });
    }

    // Uniqueness check excludes the admin's own document.
    const clash = await Admin.findOne({
      username: nextUsername,
      _id: { $ne: admin._id },
    })
      .select('_id')
      .lean();

    if (clash) {
      return res.status(409).json({
        success: false,
        message: 'That username is already taken.',
      });
    }

    admin.username = nextUsername;
  }

  // --- New password (optional) ------------------------------------------------
  // Length is checked up front for a clean 400 — the schema would reject it
  // too, but as a generic ValidationError.
  let passwordRotated = false;

  if (newPassword) {
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters.',
      });
    }
    admin.password = newPassword;
    passwordRotated = true;
  }

  // Nothing actually changed — skip the save round-trip.
  if (!admin.isModified()) {
    return res.status(200).json({
      success: true,
      data: { id: admin._id, username: admin.username },
    });
  }

  await admin.save();

  // tokenVersion was just bumped by the pre-save hook — mint a fresh cookie
  // carrying the new `v` claim (see SECURITY note above).
  if (passwordRotated) {
    res.cookie('token', signToken(admin), cookieOptions());
  }

  res.status(200).json({
    success: true,
    data: { id: admin._id, username: admin.username },
  });
});
