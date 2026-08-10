import Inquiry from '../models/Inquiry.js';
import { sendAdminNotification } from '../utils/email.js';

// PUBLIC only. Admin read/manage (list/get/status/delete) now lives in the admin
// controller (controllers/admin/inquiryController.js), reachable only via
// /api/admin/inquiries behind protect + requireAdmin.

// POST /api/inquiries  (PUBLIC) — visitor submits a contact inquiry
export const createInquiry = async (req, res) => {
  try {
    const { name, email, subject, phone, message } = req.body;
    // Only accept whitelisted fields from the public; status stays default 'new'.
    const inquiry = await Inquiry.create({ name, email, subject, phone, message });

    // Awaited so send failures surface in the logs against this request, but the
    // result is deliberately ignored — sendAdminNotification never throws, and an
    // inquiry that already persisted must not fail on a bad email.
    await sendAdminNotification({
      tag: 'inquiry',
      subject: `New inquiry — ${inquiry.name}`,
      replyTo: inquiry.email,
      lines: [
        'A new inquiry has been submitted via the site.',
        '',
        `From:    ${inquiry.name} <${inquiry.email}>`,
        `Phone:   ${inquiry.phone || '(none provided)'}`,
        `Subject: ${inquiry.subject || '(none provided)'}`,
        '',
        'Message:',
        // The visitor's own line breaks are preserved as-is.
        inquiry.message,
        '',
        'Manage it in the admin panel under Inquiries.',
      ],
    });

    return res.status(201).json({
      success: true,
      message: 'Your inquiry has been received. We will be in touch shortly.',
      data: inquiry,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
