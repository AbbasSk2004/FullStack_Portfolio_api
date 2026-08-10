import dotenv from 'dotenv';
import connectDB from './db.js';
import mongoose from 'mongoose';

import Approach from '../models/Approach.js';

// Load .env.local if present, otherwise fall back to .env (same order as
// server.js / config/seed.js).
dotenv.config({ path: '.env.local' });
dotenv.config();

// -----------------------------------------------------------------------------
// APPROACH-ONLY seeder.
//
// seed.js is a whole-site reset (Hero, About, Service, Project, Testimonial,
// Approach) — running it to fix one section would wipe the others, including
// anything edited through the admin panel. This script is surgical: it ONLY
// touches the Approach collection, so it's safe to run against a live DB.
//
// Approach is a SINGLETON: one document holding a section image plus an ordered
// array of text-only steps. Run with:  node config/seedApproach.js
// -----------------------------------------------------------------------------

const approachData = {
  approachImage: '/assets/approach.png',
  steps: [
    {
      stepNumber: 1,
      title: 'DISCOVERY & INSIGHT',
      description:
        'I start by understanding your world – your audience, your goals, and the challenges behind them.',
    },
    {
      stepNumber: 2,
      title: 'STRUCTURE & STRATEGY',
      description:
        'User flows, content direction, and the overall framework. This is where ideas take shape.',
    },
    {
      stepNumber: 3,
      title: 'DESIGN & BUILD',
      description:
        'I explore visuals and layouts that elevate your brand while staying aligned with your goals.',
    },
    {
      stepNumber: 4,
      title: 'REFINE & FINALIZE',
      description:
        'This final phase ensures everything feels cohesive, intuitive, and ready for real-world use.',
    },
  ],
};

const seedApproach = async () => {
  try {
    await connectDB();

    console.log('🧹 Clearing existing Approach documents...');
    await Approach.deleteMany({});

    console.log('🌱 Inserting Approach singleton...');
    const approach = await Approach.create(approachData);

    console.log('✅ Approach seed complete:');
    console.log(`   Approach:  ${approach ? 1 : 0} doc, ${approach.steps.length} steps`);
  } catch (err) {
    console.error('❌ Approach seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    process.exit(process.exitCode ?? 0);
  }
};

seedApproach();
