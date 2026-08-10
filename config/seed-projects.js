import dotenv from 'dotenv';
import connectDB from './db.js';
import mongoose from 'mongoose';

import Project from '../models/Project.js';

// Load .env.local if present, otherwise fall back to .env (same order as
// server.js / config/seed.js / config/seedAdmin.js).
dotenv.config({ path: '.env.local' });
dotenv.config();

// -----------------------------------------------------------------------------
// Projects-only seed.  Run with:  npm run seed:projects  (from back/)
//
// This is a DESTRUCTIVE, projects-scoped reseed: it drops the entire Project
// collection and re-inserts the new structure (now including the isPublished /
// isFeatured visibility flags). Nothing else in the database is touched — use
// the full config/seed.js when you need to reseed every section.
//
// Every project is published (visible on the public site). The three wide/hero
// layout blocks the homepage grid expects — destello, dibeh, veon — are also
// featured so the "Selected Works" section populates on a fresh database.
//
// Image URLs mirror what the frontend renders today (data/projects.ts). The
// card/hero thumbnail is stored in `coverImage`; the detail-page gallery is
// stored in `images`. Slugs are lowercased to satisfy the schema's lowercase +
// unique constraint.
// -----------------------------------------------------------------------------

const FEATURED_SLUGS = new Set(['destello', 'dibeh', 'veon']);

const projectSource = [
  {
    slug: 'destello',
    title: 'DESTELLO',
    category: 'Creative Digital Studio',
    tags: ['UI/UX DESIGN', 'BRANDING', 'NEXT.JS DEV', 'AI AUTOMATION'],
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop',
    role: 'Lead Frontend Engineer & UI Designer',
    year: '2024',
    stack: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Stripe API', 'Framer Motion'],
    challenge:
      'A boutique creative studio needed a digital presence that matched the calibre of its client roster without sacrificing load performance. The brief demanded heavy motion and full-bleed imagery, which typically comes at the cost of speed and Core Web Vitals.',
    solution:
      'I built a Next.js App Router architecture with route-level code splitting and streamed server components, keeping the initial payload lean. Motion is orchestrated with Framer Motion and gated behind reduced-motion preferences, so the site feels alive without punishing performance or accessibility.',
    gallery: [
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?q=80&w=2069&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop',
    ],
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
  },
  {
    slug: 'libro',
    title: 'LIBRO',
    category: 'Management System',
    tags: ['WEB DESIGN', 'BRANDING', 'MERN STACK'],
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop',
    role: 'Full-Stack Engineer',
    year: '2024',
    stack: ['React', 'Redux Toolkit', 'Node.js', 'Express', 'MongoDB', 'JWT Auth'],
    challenge:
      'Managing a growing physical and digital library manually had become error-prone: overlapping loans, no audit trail, and no way to search inventory quickly. The system needed role-based access and had to stay usable by non-technical staff.',
    solution:
      'A MERN-stack application with normalised Redux state, JWT-based authentication, and granular role permissions. Inventory search is debounced and indexed on the server, and every loan transaction writes an immutable audit record, giving administrators a reliable history.',
    gallery: [
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=2070&auto=format&fit=crop',
    ],
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
  },
  {
    slug: 'dibeh',
    title: 'DIBEH',
    category: 'Platform / Web App',
    tags: ['E-COMMERCE', 'UI/UX DESIGN', 'SANITY CMS', 'FRAMER MOTION'],
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=2069&auto=format&fit=crop',
    role: 'Frontend Engineer',
    year: '2023',
    stack: ['React', 'Sanity CMS', 'Framer Motion', 'Tailwind CSS', 'Vercel'],
    challenge:
      'An architecture practice wanted an immersive portfolio that let editors publish new projects without touching code, while preserving a gallery experience precise enough to do the architecture justice.',
    solution:
      'I modelled the content in Sanity so the studio can compose case studies with a structured editor, then rendered them through a React front end tuned for large imagery. Technical SEO was engineered in from the start — semantic markup, generated sitemaps, and optimised responsive images.',
    gallery: [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=2069&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?q=80&w=2070&auto=format&fit=crop',
    ],
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
  },
  {
    slug: 'glidex',
    title: 'GLIDEX',
    category: 'Film Production',
    tags: ['WEB DESIGN', 'BRANDING', 'SEO'],
    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2070&auto=format&fit=crop',
    role: 'Frontend Engineer & Designer',
    year: '2023',
    stack: ['React', 'GSAP', 'Tailwind CSS', 'Cloudinary'],
    challenge:
      'A film production house needed a showreel-first site where video is the hero, but autoplaying heavy media risked slow loads and jarring layout shifts on mobile.',
    solution:
      'Video is served adaptively through Cloudinary with poster frames and lazy hydration, so the reel loads only when in view. GSAP timelines drive scroll-linked transitions that stay smooth on mid-range devices, and structured metadata improved discoverability for their brand searches.',
    gallery: [
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2059&auto=format&fit=crop',
    ],
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
  },
  {
    slug: 'veon',
    title: 'VEON',
    category: 'E-Commerce',
    tags: ['E-COMMERCE', 'UI/UX DESIGN', 'SHOPIFY', 'FRAMER DEV'],
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2070&auto=format&fit=crop',
    role: 'Frontend Engineer',
    year: '2024',
    stack: ['Shopify Hydrogen', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    challenge:
      'A fashion label migrating off a slow template store wanted a bespoke storefront that felt editorial rather than templated, without losing Shopify’s checkout and inventory backbone.',
    solution:
      'Built on Shopify Hydrogen so the storefront stays fully headless while checkout remains native. Product galleries use motion-driven transitions, and the cart is optimistic — updates render instantly and reconcile with the server, so the shopping experience never feels like it is waiting.',
    gallery: [
      'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop',
    ],
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
  },
];

// Map the frontend project shape onto the Project schema, adding the new
// visibility flags. Layout hints (span/aspect/index) stay in the frontend.
//
// coverImage is the dedicated card/hero thumbnail (the former images[0]); the
// gallery images live in `images`. Every project's gallery already leads with
// its cover frame, so seeding coverImage = p.image keeps the public site pixel-
// identical until real projects are uploaded.
const projectData = projectSource.map((p) => ({
  title: p.title,
  slug: p.slug.toLowerCase(),
  category: p.category,
  tags: p.tags,
  role: p.role,
  year: Number(p.year),
  challenge: p.challenge,
  solution: p.solution,
  stack: p.stack,
  liveUrl: p.liveUrl,
  githubUrl: p.githubUrl,
  coverImage: p.image,
  images: p.gallery,
  isPublished: true,
  isFeatured: FEATURED_SLUGS.has(p.slug.toLowerCase()),
}));

/**
 * Drop the Project collection and re-insert the new structure. Only Projects
 * are touched — every other collection is left exactly as it is.
 */
const seedProjects = async () => {
  await connectDB();

  try {
    console.log('🧹 Deleting old projects...');
    const { deletedCount } = await Project.deleteMany({});
    console.log(`   Removed ${deletedCount} project(s).`);

    console.log('🌱 Inserting new project structure...');
    const projects = await Project.insertMany(projectData);
    const featured = projects.filter((p) => p.isFeatured).length;

    console.log('✅ Projects reseeded:');
    console.log(`   Project:   ${projects.length}`);
    console.log(`   Published: ${projects.filter((p) => p.isPublished).length}`);
    console.log(`   Featured:  ${featured}`);
  } catch (err) {
    console.error('❌ Project seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    process.exit(process.exitCode ?? 0);
  }
};

seedProjects();
