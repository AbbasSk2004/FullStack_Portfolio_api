import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // never return the hash by default
    },
    // Incremented on password change to invalidate every previously-issued JWT.
    // `protect` compares this against the `v` claim in the token, so a rotated
    // password immediately revokes all outstanding sessions instead of leaving
    // them valid until natural expiry (7d).
    tokenVersion: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Hash the password before saving whenever it is created or modified.
// Bumping tokenVersion here (rather than in the controller) guarantees the
// revocation happens on EVERY password write path, including seeds and scripts.
adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  // Skip the bump on initial creation — there are no tokens to revoke yet.
  if (!this.isNew) this.tokenVersion += 1;
  next();
});

// Instance helper to compare a candidate password against the stored hash.
adminSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const Admin = mongoose.model('Admin', adminSchema);

export default Admin;
