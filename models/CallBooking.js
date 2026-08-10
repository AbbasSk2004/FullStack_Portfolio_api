import mongoose from 'mongoose';

const callBookingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    // Optional: a fallback contact route, and required in practice for a
    // WhatsApp call — but not enforced here, since the platform can change
    // after the booking is made.
    phone: { type: String, trim: true },
    date: {
      type: Date,
      required: [true, 'Booking date is required'],
    },
    time: {
      type: String,
      required: [true, 'Booking time is required'],
      trim: true,
    },
    topic: { type: String, trim: true },
    // How the visitor wants to take the call. Defaults to zoom so bookings
    // created before this field existed (and any client that omits it) still
    // read back with a sensible value rather than undefined.
    platform: {
      type: String,
      enum: ['zoom', 'google-meet', 'whatsapp'],
      default: 'zoom',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// The admin list filters by status and sorts by the booking date
// (admin/callBookingController.getAllBookings); the stats donut groups by status.
callBookingSchema.index({ status: 1, date: 1 });

const CallBooking = mongoose.model('CallBooking', callBookingSchema);

export default CallBooking;
