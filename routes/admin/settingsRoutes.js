import express from 'express';
import { updateSettings } from '../../controllers/admin/adminSettingsController.js';

// -----------------------------------------------------------------------------
// ADMIN settings routes — mounted at /api/admin/settings, behind the `protect`
// + `requireAdmin` gate in routes/admin/index.js.
//
// Account settings for the authenticated admin: a single PUT. No collection
// semantics — the system has one account, already identified by the session.
// -----------------------------------------------------------------------------
const router = express.Router();

router.put('/', updateSettings);

export default router;
