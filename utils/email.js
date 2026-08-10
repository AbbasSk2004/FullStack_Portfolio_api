// -----------------------------------------------------------------------------
// Admin email notifications (Resend).
//
// Shared by the public write endpoints that should ping the admin: call bookings
// and contact inquiries. Both need identical plumbing (lazy env resolution, a
// skip when unconfigured, and total failure containment), so it lives here once.
//
// Everything is best-effort and NON-BLOCKING for correctness, the same contract
// as utils/revalidate.js: the document is already persisted by the time we send,
// so a failed email must never turn a successful 201 into an error. Worst case
// the admin reads it in the dashboard inbox instead of their mail client.
// -----------------------------------------------------------------------------

import { Resend } from 'resend';

// RESEND_FROM must be a Resend-VERIFIED sender — a Gmail address is rejected.
// Defaults to Resend's shared onboarding domain, which needs no DNS setup.
const FROM_FALLBACK = 'onboarding@resend.dev';

/**
 * Send a plain-text notification to the admin address.
 *
 * Env is read INSIDE the function, not at module load: this module is imported
 * transitively by server.js, whose import graph is evaluated BEFORE
 * dotenv.config() runs. Capturing process.env at the top level would freeze the
 * values as undefined forever — the exact prod bug called out in revalidate.js.
 *
 * @param {object}   options
 * @param {string}   options.subject  mail subject line
 * @param {string[]} options.lines    body lines, joined with newlines
 * @param {string}   [options.replyTo] so hitting Reply answers the visitor
 * @param {string}   [options.tag]    log prefix, e.g. 'booking' → [booking-email]
 * @returns {Promise<{ok: boolean, skipped?: boolean, error?: string}>} never throws
 */
export const sendAdminNotification = async ({ subject, lines, replyTo, tag = 'admin' }) => {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ADMIN_NOTIFY_EMAIL;

  if (!apiKey || !to) {
    // Not configured yet — no-op rather than error, so the write endpoints keep
    // working before email is wired up. Warned, because a silent skip is the
    // hardest failure mode to notice.
    console.warn(
      `[${tag}-email] RESEND_API_KEY or ADMIN_NOTIFY_EMAIL not set — skipping notification.`
    );
    return { ok: true, skipped: true };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM || FROM_FALLBACK,
      to,
      replyTo,
      subject,
      text: lines.join('\n'),
    });

    if (error) {
      // Resend reports send failures in the response body rather than throwing.
      console.error(`[${tag}-email] Resend rejected the send:`, error.message ?? error);
      return { ok: false, error: error.message ?? String(error) };
    }

    return { ok: true };
  } catch (error) {
    // Network failure / bad key — log and move on; the document is already saved.
    console.error(`[${tag}-email] Failed to send notification:`, error.message);
    return { ok: false, error: error.message };
  }
};

export default { sendAdminNotification };
