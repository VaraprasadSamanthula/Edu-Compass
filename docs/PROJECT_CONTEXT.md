# Edu Compass — Project Context

## Identity

**Project Name:** Edu Compass  
**Tagline:** Navigate Your Future  
**Full Title:** AI-Enabled Career Guidance and Mentorship Platform for Government School Students  
**Owner:** Samanthula Lakshmi Varaprasad  
**Repository:** https://github.com/VaraprasadSamanthula/Edu-Compass  
**Target Region:** Andhra Pradesh, India  
**Primary Languages:** English and Telugu  

## Objective

Help government school students (Classes 8–12, particularly post-Class 10) explore diverse career pathways, understand affordable educational options, and connect with verified mentors—with zero development cost and mandatory student safety.

## Non-Negotiable Constraints

1. **Zero Development Cost:** INR 0 budget. No paid APIs, subscriptions, credit cards, or premium tier upgrades.
2. **Student Safety:** Age-appropriate permissions, mentor verification, supervised communication, authorized relationships only.
3. **Accessibility:** English and Telugu support, keyboard navigation, screen-reader compatibility, low-bandwidth optimization.
4. **Affordability-Aware:** Emphasize government colleges, ITIs, polytechnics, scholarships, and free educational resources.
5. **Secure by Default:** No hardcoded credentials, server-side authorization, database RLS, secure file handling.

## Approved Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query |
| **Backend** | Node.js LTS, Express.js, TypeScript, Zod validation |
| **Database** | Supabase Free (PostgreSQL, Auth, Storage, Realtime) |
| **Search** | PostgreSQL full-text search, optional pgvector |
| **Testing** | Vitest, React Testing Library, Supertest, Playwright |
| **Deployment** | Render Free, GitHub integration, Supabase Free |
| **Multilingual** | i18next, human-reviewed translations |
| **PWA** | Workbox, offline-suitable public resources only |

## Architecture Pattern

**Modular Monolith:**
- Single Express backend serving REST API
- React frontend with client-side routing
- Supabase as consolidated data and auth service
- Feature-based backend modules
- Server-side authorization
- Database-level Row Level Security
- Same-origin deployment on Render

## Repository Organization

```
frontend/        → React application, components, pages, services
backend/         → Express API, routes, middleware, business logic
supabase/        → Migrations, RLS policies, storage policies
shared/          → Shared TypeScript types, Zod schemas, constants
tests/           → Integration, E2E, security tests
docs/            → Architecture, requirements, decisions, security
scripts/         → Development utilities
.kiro/           → Kiro steering configuration
.github/workflows/→ CI/CD automation
```

## User Roles (Authorization)

| Role | Access Level | Key Features |
|------|---|---|
| **Guest** | Public only | Career info, landing page, registration |
| **Student** | Personal + profile | Career exploration, assessments, roadmaps, mentor requests |
| **Mentor** | Verified only | Mentee management, session scheduling, resource sharing |
| **School Coordinator** | School-level | Student enrollment, progress monitoring, school announcements |
| **Guardian** | Linked student | Progress visibility, session notifications, consent mgmt |
| **Administrator** | Full system | Role management, mentor verification, content moderation |

**Critical Rule:** Mentors require verification before access. No public admin registration. Guardians cannot access private student messages without explicit consent.

## Security Framework

- **Authentication:** Supabase Auth (email/password, secure recovery)
- **Authorization:** Server-side checks + PostgreSQL RLS per user/school
- **API Security:** Input validation (Zod), rate limiting, CORS, security headers (Helmet)
- **File Upload:** Explicit MIME/extension allowlists, size limits, safe filenames
- **Communication:** Authorized channels only, mentor-student verification, supervised messaging
- **Credential Management:** No hardcoded secrets, environment-based, startup validation
- **Audit:** Sensitive operation logging, moderation trails

**Child Safety Mandate:** All features involving minors must implement permission controls, mentor verification, and supervised communication. Never bypass these for feature convenience.

## Cost Policy

**Supabase Free:**
- 500 MB database, 1 GB storage, 50,000 MAU auth
- May pause after 48 hours inactivity
- No automatic backups

**Render Free:**
- 750 instance hours/month per workspace
- 15-minute inactivity sleep (expect cold starts)
- No persistent filesystem

**Strategy:**
- Pagination and efficient queries
- Database indexes on common filters
- Optimized assets and lazy loading
- Controlled public-content caching
- Usage monitoring, no keep-alive artificial traffic

**If Free Tier Becomes Unavailable:**
- Safe fallback to alternative (e.g., Railway, Fly.io)
- Do NOT compromise security or student safety
- Do NOT falsely claim "unlimited free operation"

## Development Phases

| Phase | Focus | Status |
|-------|-------|--------|
| 0 | Foundation, documentation, planning | Current |
| 1 | Scaffolding, design system, tooling | Next |
| 2 | Auth, onboarding, dashboards | Planned |
| 3 | Career explorer, assessments, roadmaps | Planned |
| 4 | Affordability, scholarships, institutions | Planned |
| 5 | Mentors, alumni, matching | Planned |
| 6 | Communication, moderation, notifications | Planned |
| 7 | Coordinator, guardian, admin workflows | Planned |
| 8 | Knowledge assistant, multilingual, AI | Planned |
| 9 | PWA, accessibility, hardening, deploy | Planned |

**Rule:** Execute only the authorized phase. Do not auto-proceed.

## Key References

- `docs/REQUIREMENTS.md` — Functional and non-functional specs
- `docs/ARCHITECTURE.md` — System design and module boundaries
- `docs/SECURITY.md` — Threats, mitigations, safeguarding policies
- `docs/COST_POLICY.md` — Free-tier usage and fallback strategies
- `docs/DECISIONS.md` — Significant technical choices and reasoning
- `docs/TASKS.md` — Phase checklists and acceptance criteria
- `docs/PROJECT_STATUS.md` — Current progress and completed work
- `docs/CHECKPOINT.md` — Last completed action and next steps

## Development Autonomy

- Make routine technical decisions independently within approved architecture
- Ask for approval before: cost-incurring actions, destructive changes, security weakening, external account setup, deployments, real registrations
- Treat credits as a valuable resource; prefer targeted, efficient work over comprehensive audits

---

**Last Updated:** Phase 0  
**Next Review:** Phase 1 readiness check
