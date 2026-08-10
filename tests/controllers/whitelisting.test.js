import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import Inquiry from '../../models/Inquiry.js';
import CallBooking from '../../models/CallBooking.js';
import { createInquiry } from '../../controllers/inquiryController.js';
import { createCallBooking } from '../../controllers/callBookingController.js';

// Mock the models
vi.mock('../../models/Inquiry.js');
vi.mock('../../models/CallBooking.js');

describe('Field Whitelisting on Public Write Endpoints', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    vi.clearAllMocks();
  });

  describe('POST /api/inquiries', () => {
    it('accepts only whitelisted fields (name, email, subject, phone, message)', async () => {
      app.post('/inquiries', createInquiry);

      const maliciousPayload = {
        name: 'Test User',
        email: 'test@example.com',
        subject: 'Question',
        phone: '+961 76 937 310',
        message: 'Hello',
        status: 'resolved', // Attempt to set admin-only field
        isImportant: true,  // Random field
      };

      Inquiry.create = vi.fn().mockResolvedValue({
        _id: 'inquiry123',
        name: 'Test User',
        email: 'test@example.com',
        subject: 'Question',
        phone: '+961 76 937 310',
        message: 'Hello',
        status: 'new', // Default, not what attacker sent
      });

      const res = await request(app).post('/inquiries').send(maliciousPayload);

      expect(res.status).toBe(201);
      expect(Inquiry.create).toHaveBeenCalledWith({
        name: 'Test User',
        email: 'test@example.com',
        subject: 'Question',
        phone: '+961 76 937 310',
        message: 'Hello',
      });
      expect(Inquiry.create).not.toHaveBeenCalledWith(
        expect.objectContaining({ status: 'resolved' })
      );
    });
  });

  describe('POST /api/bookings', () => {
    it('accepts only whitelisted fields (name, email, phone, date, time, topic, platform)', async () => {
      app.post('/bookings', createCallBooking);

      const maliciousPayload = {
        name: 'Test User',
        email: 'test@example.com',
        phone: '+961 76 937 310',
        date: '2026-08-10',
        time: '14:00',
        topic: 'Consultation',
        platform: 'google-meet',
        status: 'confirmed', // Attempt to set admin-only field
        priority: 'high',     // Random field
      };

      CallBooking.create = vi.fn().mockResolvedValue({
        _id: 'booking123',
        name: 'Test User',
        email: 'test@example.com',
        phone: '+961 76 937 310',
        date: '2026-08-10',
        time: '14:00',
        topic: 'Consultation',
        platform: 'google-meet',
        status: 'pending', // Default, not what attacker sent
      });

      const res = await request(app).post('/bookings').send(maliciousPayload);

      expect(res.status).toBe(201);
      expect(CallBooking.create).toHaveBeenCalledWith({
        name: 'Test User',
        email: 'test@example.com',
        phone: '+961 76 937 310',
        date: '2026-08-10',
        time: '14:00',
        topic: 'Consultation',
        platform: 'google-meet',
      });
      expect(CallBooking.create).not.toHaveBeenCalledWith(
        expect.objectContaining({ status: 'confirmed' })
      );
    });
  });
});
