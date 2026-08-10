import dotenv from 'dotenv';
import connectDB from './db.js';
import Admin from '../models/Admin.js';

// Load .env.local if present, otherwise fall back to .env
dotenv.config({ path: '.env.local' });
dotenv.config();

/**
 * One-off script to create the initial admin account.
 * Usage: node config/seedAdmin.js <username> <password>
 */
const seedAdmin = async () => {
  const [, , username, password] = process.argv;

  if (!username || !password) {
    console.error('Usage: node config/seedAdmin.js <username> <password>');
    process.exit(1);
  }

  await connectDB();

  const exists = await Admin.findOne({ username });
  if (exists) {
    console.log(`⚠️  Admin "${username}" already exists.`);
    process.exit(0);
  }

  await Admin.create({ username, password });
  console.log(`✅ Admin "${username}" created successfully.`);
  process.exit(0);
};

seedAdmin();
