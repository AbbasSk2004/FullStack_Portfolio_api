import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import cookieParser from 'cookie-parser';
import { protect } from '../../middlewares/authMiddleware.js';
import jwt from 'jsonwebtoken';
import Admin from '../../models/Admin.js';

// Mock the Admin model
vi.mock('../../models/Admin.js');

describe('Auth Middleware', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(cookieParser());
    app.use(express.json());

    // Test route protected by the middleware
    app.get('/protected', protect, (req, res) => {
      res.json({ success: true, admin: req.admin.username });
    });

    vi.clearAllMocks();
  });

  describe('protect middleware', () => {
    it('rejects requests with no token', async () => {
      const res = await request(app).get('/protected');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('No token provided');
    });

    it('rejects requests with invalid token', async () => {
      const res = await request(app)
        .get('/protected')
        .set('Cookie', ['token=invalid_token']);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Invalid or expired token');
    });

    it('rejects requests when admin no longer exists', async () => {
      const token = jwt.sign({ id: 'nonexistent123', v: 0 }, process.env.JWT_SECRET, {
        issuer: 'skaiki-api',
        audience: 'skaiki-front',
      });

      // Mock Admin.findById to return null
      Admin.findById = vi.fn().mockResolvedValue(null);

      const res = await request(app)
        .get('/protected')
        .set('Cookie', [`token=${token}`]);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Admin no longer exists');
    });

    it('allows requests with valid token and existing admin', async () => {
      const mockAdmin = { _id: 'admin123', username: 'testadmin', tokenVersion: 0 };
      const token = jwt.sign({ id: mockAdmin._id, v: 0 }, process.env.JWT_SECRET, {
        issuer: 'skaiki-api',
        audience: 'skaiki-front',
      });

      // Mock Admin.findById to return the mock admin
      Admin.findById = vi.fn().mockResolvedValue(mockAdmin);

      const res = await request(app)
        .get('/protected')
        .set('Cookie', [`token=${token}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.admin).toBe('testadmin');
    });

    it('revokes tokens whose tokenVersion is stale (password was rotated)', async () => {
      // Token minted at v:0, but the admin has since rotated their password
      // (pre-save hook bumped tokenVersion to 1). The session must be rejected.
      const mockAdmin = { _id: 'admin123', username: 'testadmin', tokenVersion: 1 };
      const token = jwt.sign({ id: mockAdmin._id, v: 0 }, process.env.JWT_SECRET, {
        issuer: 'skaiki-api',
        audience: 'skaiki-front',
      });

      Admin.findById = vi.fn().mockResolvedValue(mockAdmin);

      const res = await request(app)
        .get('/protected')
        .set('Cookie', [`token=${token}`]);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Session revoked');
    });

    it('rejects tokens signed with a different issuer/audience', async () => {
      const mockAdmin = { _id: 'admin123', username: 'testadmin', tokenVersion: 0 };
      const token = jwt.sign({ id: mockAdmin._id, v: 0 }, process.env.JWT_SECRET, {
        issuer: 'some-other-service',
        audience: 'some-other-client',
      });

      Admin.findById = vi.fn().mockResolvedValue(mockAdmin);

      const res = await request(app)
        .get('/protected')
        .set('Cookie', [`token=${token}`]);

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('Invalid or expired token');
    });
  });
});
