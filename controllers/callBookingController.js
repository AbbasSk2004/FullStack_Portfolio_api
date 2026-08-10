import CallBooking from '../models/CallBooking.js';
import { sendAdminNotification } from '../utils/email.js';

// PUBLIC only. Admin read/manage (list/get/status/delete) now lives in the admin
// controller (controllers/admin/callBookingController.js), reachable only via
// /api/admin/bookings behind protect + requireAdmin.

// Display labels for the platform enum, so the notification email reads
// "Google Meet" rather than the stored "google-meet" slug.
const PLATFORM_LABELS = {
  zoom: 'Zoom',
  'google-meet': 'Google Meet',
  whatsapp: 'WhatsApp call',
};

// POST /api/bookings  (PUBLIC) — visitor books a call
export const createCallBooking = async (req, res) => {
  try {
    const { name, email, phone, date, time, topic, platform } = req.body;
    // Whitelist public fields; status remains default 'pending'.
    const booking = await CallBooking.create({ name, email, phone, date, time, topic, platform });

    // Rendered for the admin's mail client, so the date is formatted for humans
    // while `time` passes through as the raw slot string the visitor picked.
    const when = new Date(booking.date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });

    // Awaited so send failures surface in the logs against this request, but the
    // result is deliberately ignored — sendAdminNotification never throws, and a
    // booking that already persisted must not fail on a bad email.
    await sendAdminNotification({
      tag: 'booking',
      subject: `New call booking — ${booking.name}`,
      replyTo: booking.email,
      lines: [
        'A new call has been requested via the site.',
        '',
        `Requester: ${booking.name} <${booking.email}>`,
        `Phone:     ${booking.phone || '(none provided)'}`,
        `When:      ${when} at ${booking.time}`,
        `Platform:  ${PLATFORM_LABELS[booking.platform] ?? booking.platform}`,
        `Topic:     ${booking.topic || '(none provided)'}`,
        `Status:    ${booking.status}`,
        '',
        'Manage it in the admin panel under Bookings.',
      ],
    });

    return res.status(201).json({
      success: true,
      message: 'Your call request has been submitted.',
      data: booking,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
