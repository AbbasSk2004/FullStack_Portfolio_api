import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';

// requireAdmin is the second gate on the /api/admin subtree. It assumes
// `protect` ran first and attached req.admin; reaching it without one is a
// misconfiguration and must fail closed.
describe('requireAdmin middleware', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
  });

  it('rejects when req.admin is absent (protect did not run)', async () => {
    app.get('/admin-only', requireAdmin, (req, res) => {
      res.json({ success: true });
    });

    const res = await request(app).get('/admin-only');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Admin session required');
  });

  it('passes through when a verified admin is attached', async () => {
    app.get(
      '/admin-only',
      (req, res, next) => {
        req.admin = { _id: 'admin123', username: 'testadmin' };
        next();
      },
      requireAdmin,
      (req, res) => {
        res.json({ success: true, admin: req.admin.username });
      }
    );

    const res = await request(app).get('/admin-only');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.admin).toBe('testadmin');
  });
});
