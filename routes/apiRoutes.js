import express from 'express';
import {
  getHero,
  getProjectBySlug,
  getPortfolio,
} from '../controllers/portfolioController.js';
import { getContactInfo } from '../controllers/contactController.js';

const router = express.Router();

// -----------------------------------------------------------------------------
// Public read-only aggregator, mounted at /api (see server.js).
//
// ⚠️ COLLISION NOTE: server.js already mounts dedicated CRUD routers at
//   /api/projects, /api/services, /api/testimonials, /api/about,
//   /api/approaches, /api/tech-stacks, /api/social-links, /api/driven-results
// Two routers matching the same base path is order-dependent and fragile, so
// this router deliberately AVOIDS re-declaring those bases. It only adds paths
// that don't already exist:
//   - /api/hero              (no hero router exists at all)
//   - /api/portfolio         (new aggregate endpoint)
//   - /api/projects/slug/:s  (slug lookup the existing :id route can't serve)
//
// The commented block at the bottom shows the "one router to rule them all"
// layout IF you later retire the per-resource routers. Don't enable both.
// -----------------------------------------------------------------------------

// New, non-colliding endpoints — safe to mount alongside the existing routers.
router.get('/hero', getHero);
router.get('/portfolio', getPortfolio);

// Contact info singleton — PUBLIC read only. The private upsert moved to
// PUT /api/admin/contact (routes/admin/contactRoutes.js), gated by
// protect + requireAdmin. No write is reachable from this public aggregator.
router.get('/contact', getContactInfo);

// Slug lookup for /works/[slug]. Registered here because the existing
// /api/projects/:id router matches by _id only. This lives under a distinct
// /portfolio-projects base to stay clear of the mounted /api/projects router.
router.get('/portfolio-projects/slug/:slug', getProjectBySlug);

// ---------------------------------------------------------------------------
// OPTIONAL unified read-layer. If you later retire the per-resource routers in
// server.js, the remaining portfolioController read handlers (getAbout,
// getApproach, getServices, getTestimonials, getDrivenResults, getTechStacks,
// getSocialLinks, getProjects) can be mounted here instead. Import them at that
// point — they are deliberately NOT imported now so the linter stays clean and
// nothing looks wired up that isn't.
// ---------------------------------------------------------------------------

export default router;
