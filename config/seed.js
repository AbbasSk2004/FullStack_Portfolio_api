import dotenv from 'dotenv';
import connectDB from './db.js';
import mongoose from 'mongoose';

import Hero from '../models/Hero.js';
import About from '../models/About.js';
import Approach from '../models/Approach.js';
import Service from '../models/Service.js';
import Project from '../models/Project.js';
import Testimonial from '../models/Testimonial.js';

// Load .env.local if present, otherwise fall back to .env (same order as
// server.js / config/seedAdmin.js).
dotenv.config({ path: '.env.local' });
dotenv.config();

// -----------------------------------------------------------------------------
// Static content mirror.
//
// Every value below is copied verbatim from the Next.js frontend so the seeded
// database reflects exactly what the site currently renders. The frontend in
// src/app is NOT modified — this is a one-way read. Source components:
//   Hero          <- components/HeroSection.tsx        ("Abbas" / "Skaiki", intro)
//   About         <- components/TextAboutSection.tsx   (ABOUT_TEXT)
//   Approach[]    <- components/ApproachSection.tsx     (phases[])
//   Service[]     <- components/ServicesSection.tsx     (services[], heroImage)
//   Testimonial[] <- components/TestimonialsSection.tsx (testimonials[])
//   Project[]     <- data/projects.ts                   (projects[])
//
// Image fields are seeded with the current LOCAL asset paths (e.g.
// '/assets/abbas.png') or the exact remote URLs the frontend uses today. These
// get swapped for Cloudinary URLs later once the upload system is live.
// -----------------------------------------------------------------------------

const heroData = {
  firstName: 'Abbas',
  lastName: 'Skaiki',
  roleLabel: 'Creative Developer\nBased in the Digital Realm',
  intro:
    'Crafting high-end, end-to-end production web applications with a focus on asymmetrical design, technical SEO, and modern architectures.',
  badge: 'EST. 2024 / Portfolio',
  headerImage: '/assets/abbas.png',
  // Mirrors the static InfoStrip.tsx content (location/field/approach/clients).
  location: 'Tyre, Lebanon',
  field: 'Full-Stack Web Development',
  approach: 'Automating Business Workflows',
  clients: 'B2B & Marketing Teams',
};

const aboutData = {
  bio:
    "I'M A FULL-STACK WEB DEVELOPER FROM TYRE, LEBANON, SPECIALIZING IN THE MERN STACK AND NEXT.JS ECOSYSTEM. I WORK TO ENGINEER END-TO-END PRODUCTION WEB APPLICATIONS AND OPTIMIZE TECHNICAL SEO. I ENJOY TRANSLATING COMPLEX REQUIREMENTS INTO HIGHLY SCALABLE DIGITAL PLATFORMS WITH SECURE CUSTOM APIS AND SEAMLESS USER EXPERIENCES.",
  aboutImage: '/assets/abbas.png',
};

// ApproachSection.tsx — ONE section document: a single section image plus an
// ordered array of text-only steps (index string -> numeric stepNumber).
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

// ServicesSection.tsx services[]. The section-level heroImage ('/assets/service.png')
// is used as the serviceImage; `order` mirrors the frontend index (01..04).
const serviceData = [
  {
    order: 1,
    title: 'FULL-STACK DEVELOPMENT',
    description:
      'Architecting responsive, high-performing websites and complex web applications built on secure, modular, and modern backend logic.',
    tags: ['NEXT.JS', 'REACT', 'NODE.JS', 'EXPRESS', 'MONGODB', 'POSTGRESQL', 'ANGULAR'],
    serviceImage: '/assets/service.png',
  },
  {
    order: 2,
    title: 'AI INTEGRATION',
    description:
      'Deploying custom AI models, agentic workflows, and LLM orchestration layers to automate complex business processes and scale organizational intelligence.',
    tags: ['AI AGENTS', 'AUTOMATION', 'LLMS', 'WORKFLOWS', 'API PIPELINES'],
    serviceImage: '/assets/service.png',
  },
  {
    order: 3,
    title: 'MOBILE DEVELOPMENT',
    description:
      'Engineering fluid, native-grade iOS and Android mobile applications powered by scalable architectures for uninterrupted cross-platform performance.',
    tags: ['REACT NATIVE', 'CROSS-PLATFORM', 'IOS', 'ANDROID', 'UX'],
    serviceImage: '/assets/service.png',
  },
  {
    order: 4,
    title: 'POS & SAAS PLATFORMS',
    description:
      'Designing complex multi-tenant Software-as-a-Service environments and enterprise-grade Point of Sale architectures optimized for high transaction throughput.',
    tags: ['SAAS', 'POS', 'ENTERPRISE', 'SECURITY', 'MULTI-TENANT'],
    serviceImage: '/assets/service.png',
  },
];

// TestimonialsSection.tsx testimonials[]. Frontend `author`->clientName,
// `title`->role, `quote`->feedback. avatar is empty in the frontend today.
const testimonialData = [
  {
    clientName: 'OLIVIA BENNETT',
    role: 'DIRECTOR, AESTHA STUDIO',
    feedback:
      'Elian understood the direction instantly. The final result felt refined, balanced, and aligned with exactly how we wanted to present ourselves.',
    avatar: '',
  },
  {
    clientName: 'MARCUS REID',
    role: 'FOUNDER, NORTHLINE',
    feedback:
      'Working together felt effortless. Every detail was considered, and the outcome elevated our brand far beyond what we imagined.',
    avatar: '',
  },
  {
    clientName: 'SOFIA HARTMANN',
    role: 'HEAD OF DESIGN, KADEN & CO',
    feedback:
      'Precision, taste, and a rare sense of restraint. The work speaks quietly but leaves a lasting impression on everyone who sees it.',
    avatar: '',
  },
];

// data/projects.ts projects[]. `year` is a string in the frontend; the model
// stores Number, so it's coerced. images[] = [cover image, ...gallery]. slug is
// lowercased to satisfy the schema's lowercase+unique constraint.
const projectSource = [
  {
    slug: 'destello',
    title: 'DESTELLO',
    category: 'Creative Digital Studio',
    tags: ['UI/UX DESIGN', 'BRANDING', 'NEXT.JS DEV', 'AI AUTOMATION'],
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop',
    role: 'Lead Frontend Engineer & UI Designer',
    year: '2024',
    client: 'Destello Studio',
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
    client: 'Internal Product',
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
    client: 'Dibeh Architecture',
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
    client: 'Glidex Films',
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
    client: 'Veon Apparel',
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

// Map the frontend project shape onto the Project schema. The frontend's
// listing-only layout hints (span/aspect/titleSize/index) are intentionally
// dropped — they're presentation concerns, not persisted data.
const projectData = projectSource.map((p) => ({
  title: p.title,
  slug: p.slug.toLowerCase(),
  category: p.category,
  tags: p.tags,
  client: p.client,
  role: p.role,
  year: Number(p.year),
  challenge: p.challenge,
  solution: p.solution,
  stack: p.stack,
  liveUrl: p.liveUrl,
  githubUrl: p.githubUrl,
  images: [p.image, ...p.gallery],
}));

/**
 * Wipe the seeded collections and re-insert the static frontend content.
 * Only the collections owned by this seed are cleared — Admin, Inquiry,
 * CallBooking, SocialLink, TechStack, and DrivenResult are left untouched.
 */
const seed = async () => {
  await connectDB();

  try {
    console.log('🧹 Clearing existing seed collections...');
    await Promise.all([
      Hero.deleteMany({}),
      About.deleteMany({}),
      Approach.deleteMany({}),
      Service.deleteMany({}),
      Project.deleteMany({}),
      Testimonial.deleteMany({}),
    ]);

    console.log('🌱 Inserting frontend content...');
    const [hero, about, approaches, services, projects, testimonials] = await Promise.all([
      Hero.create(heroData),
      About.create(aboutData),
      Approach.create(approachData),
      Service.insertMany(serviceData),
      Project.insertMany(projectData),
      Testimonial.insertMany(testimonialData),
    ]);

    console.log('✅ Seed complete:');
    console.log(`   Hero:         ${hero ? 1 : 0}`);
    console.log(`   About:        ${about ? 1 : 0}`);
    console.log(`   Approach:     ${approaches ? 1 : 0}`);
    console.log(`   Service:      ${services.length}`);
    console.log(`   Project:      ${projects.length}`);
    console.log(`   Testimonial:  ${testimonials.length}`);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    process.exit(process.exitCode ?? 0);
  }
};

seed();
