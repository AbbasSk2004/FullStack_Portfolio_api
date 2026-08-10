import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
    },
    role: { type: String, trim: true },
    company: { type: String, trim: true },
    feedback: {
      type: String,
      required: [true, 'Feedback is required'],
      trim: true,
    },
    avatar: { type: String, trim: true },
  },
  { timestamps: true }
);

// Testimonials are only ever sorted by createdAt (no `order` field on this
// schema), so a single-field index covers both the public and admin lists.
testimonialSchema.index({ createdAt: -1 });

const Testimonial = mongoose.model('Testimonial', testimonialSchema);

export default Testimonial;
