# Edu Compass — Technical Decisions

This document records significant architectural and technical decisions made during Edu Compass development.

---

## Decision 1: Modular Monolith Architecture

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use a modular monolith pattern with one Express backend and one React frontend, deployed together on a single Render service. Avoid microservices.

**Reason:**
- Simple initial deployment without orchestration complexity
- Single database connection pool (easy on free-tier limits)
- Shared authentication context (simpler than distributed auth)
- Easier to refactor later if needed
- Reduces deployment overhead for a volunteer/academic project

**Alternatives Considered:**
1. Full microservices (AWS, Kubernetes) → Excessive complexity for free tier
2. Separate frontend/backend deployments → Additional compute cost
3. Serverless (AWS Lambda, Google Cloud Functions) → Cold starts problematic for education platform

**Consequences:**
- Easier to reason about system behavior initially
- Can scale horizontally later if needed (multiple instances)
- Must maintain clear module boundaries despite same process
- Database becomes natural scaling bottleneck first

**Review Points:**
- Phase 5: Evaluate if module separation can remain clear
- Phase 9: Assess if monolith is limiting, plan microservices if necessary

---

## Decision 2: Supabase as Consolidated Data Platform

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use Supabase (PostgreSQL + Auth + Storage + Realtime) as the single managed service provider, not separate services for each function.

**Reason:**
- One free tier account covers data, auth, storage, and real-time
- Unified security model (RLS policies manage all data access)
- Familiar PostgreSQL ecosystem
- Row Level Security directly in database (not application middleware)
- Avoids vendor lock-in to any one service beyond database

**Alternatives Considered:**
1. Firebase (locked into Google ecosystem, different auth model) → Avoids
2. Cockroach DB + Auth0 + Firebase Storage → More services, more complexity
3. Self-hosted PostgreSQL + Keycloak → Requires operational overhead

**Consequences:**
- RLS policies become critical (must be rigorous and tested)
- Supabase unavailability means full platform down
- PostgreSQL expertise required (bonus: widely applicable knowledge)
- Database is the bottleneck on free tier

**Fallback:**
If Supabase becomes unavailable, migrate to Railway.app or Fly.io PostgreSQL offering.

---

## Decision 3: Row Level Security for Authorization

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use PostgreSQL Row Level Security (RLS) policies to enforce authorization at the database level, not just in application code.

**Reason:**
- Authorization enforced even if application code has bugs
- Multiple enforcement layers (application + database)
- Scales with complexity (school boundaries, student privacy, etc.)
- Prevents accidental data leakage across users

**Alternatives Considered:**
1. Application-layer authorization only → More fragile, easier to bypass
2. API gateway + authorization → Additional operational layer
3. No authorization checks (trusting user ID in JWT) → Unsafe

**Consequences:**
- RLS policies must be comprehensive and correct
- Testing RLS policies required (database security tests)
- Learning curve for RLS syntax and debugging
- Makes some queries more complex (filtering by RLS context)

**Example Policy:**
```sql
CREATE POLICY students_see_own_profile
  ON profiles
  FOR SELECT
  USING (auth.uid() = id);
```

---

## Decision 4: REST API, Not GraphQL

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use REST API with Express.js, not GraphQL (Apollo, etc.).

**Reason:**
- REST is simpler to implement and test for a small team
- Express.js has minimal overhead
- Pagination via query parameters (simpler than GraphQL offset/cursor)
- Clear endpoint structure aligns with module organization
- Easier to implement rate limiting per endpoint

**Alternatives Considered:**
1. GraphQL → More flexible queries, but complexity not justified yet
2. gRPC → Overkill for browser client
3. WebSockets primary transport → Unnecessary overhead for CRUD

**Consequences:**
- Over-fetching possible if client requests /api/careers/123
- Multiple endpoints needed for related data
- Can migrate to GraphQL later if justified

---

## Decision 5: React with TypeScript, Vite

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use React 18 + TypeScript + Vite for frontend, not Next.js or other frameworks.

**Reason:**
- React familiar to most developers
- TypeScript prevents runtime errors (critical in education platform)
- Vite offers faster development experience than Create React App
- Avoids Node.js SSR complexity (simple SPA)
- Easier client-side routing with React Router

**Alternatives Considered:**
1. Next.js → Adds SSR complexity not needed initially
2. Vue.js → Similar capabilities, less familiar to developer
3. Svelte → Interesting but smaller ecosystem

**Consequences:**
- SEO requires separate meta-tag handling (acceptable)
- Initial page load slightly larger (mitigated by lazy loading)
- Can migrate to Next.js later if SSR justified

---

## Decision 6: Database Migrations via SQL Files

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Manage database schema via versioned SQL migration files in `supabase/migrations/`, not ORM migrations.

**Reason:**
- Raw SQL gives full control over RLS policies
- RLS policies must be in SQL (not translatable to ORM)
- Familiar to PostgreSQL developers
- Supabase CLI manages migrations automatically
- Clear audit trail of schema changes

**Alternatives Considered:**
1. Prisma migrations → Doesn't support RLS policy definition
2. Sequelize migrations → Node.js specific, adds indirection
3. No migrations (adhoc SQL) → Unsafe, non-reproducible

**Consequences:**
- Developers must write SQL (not abstracted)
- Schema changes require understanding RLS implications
- Migration reversals must be manual (use `DOWN` function pattern)

---

## Decision 7: Zod for Input Validation

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use Zod (TypeScript-first schema validation) for all input validation, both frontend and backend.

**Reason:**
- Type-safe validation (TypeScript inference)
- Works in both browser and Node.js
- Clear error messages
- Composable schemas
- Prevents both SQL injection and data corruption

**Alternatives Considered:**
1. Joi → Requires separate type definitions
2. Yup → Similar but less TypeScript-friendly
3. Manual validation → Error-prone, repetitive

**Consequences:**
- Schema definition overhead (write once, validate anywhere)
- Large bundle size if not tree-shaken (use code splitting)

---

## Decision 8: i18next for Multilingual Support

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use i18next for English and Telugu translations, with human-reviewed localization.

**Reason:**
- Established library for multilingual React apps
- Namespace organization for large translation sets
- Fallback to English if translation missing
- No machine translation (quality, accuracy)

**Alternatives Considered:**
1. Format.js → More complex
2. Lingui → Similar, less documented
3. Manual translation objects → Not scalable

**Consequences:**
- Developers responsible for adding translation keys
- Translation review overhead (must be human)
- Build artifact size increases (translation files)

**Example Usage:**
```json
// en.json
{ "career.overview": "Career Overview" }

// te.json
{ "career.overview": "కెరీర్ నిర్వాహణ" }
```

---

## Decision 9: Tailwind CSS + shadcn/ui for Styling

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use Tailwind CSS for utility-first styling with shadcn/ui component library for consistent design.

**Reason:**
- Rapid UI development with utility classes
- shadcn/ui provides accessibility-first components
- Customizable design system (compass branding)
- Smaller build size than Material-UI or Bootstrap
- Mobile-first responsive design built-in

**Alternatives Considered:**
1. Material-UI (MUI) → Heavier, opinionated material design
2. Bootstrap → Legacy jQuery assumptions, larger
3. CSS Modules → More boilerplate, less reuse

**Consequences:**
- Learning curve for Tailwind (once learned, very productive)
- Responsive design requires discipline (@media queries)
- Customization in `tailwind.config.js`

---

## Decision 10: TanStack Query for Data Fetching

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use TanStack Query (React Query) for server-state management, not Redux.

**Reason:**
- Automatic caching and synchronization of server data
- Handles pagination and infinite queries
- Background refetching prevents stale data
- Smaller learning curve than Redux for this use case
- Less boilerplate than Redux

**Alternatives Considered:**
1. Redux → Overkill for server-state-driven app
2. SWR → Lightweight but less flexible
3. Manual useState → Leads to stale data bugs

**Consequences:**
- API responses must be stable (same query returns consistent shape)
- Caching TTLs must be tuned per endpoint

---

## Decision 11: Express.js Backend, No ORM

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use Express.js with Supabase JavaScript SDK for database access, not a heavy ORM like Sequelize or TypeORM.

**Reason:**
- Minimal boilerplate (Express is lightweight)
- Supabase SDK handles authentication and RLS automatically
- Raw SQL control when needed (for RLS policies)
- Smaller runtime footprint on free-tier server

**Alternatives Considered:**
1. NestJS → More structure, but heavier for simple CRUD
2. Fastify → Similar to Express, marginal benefit
3. Prisma ORM → Abstracts SQL, but can't express RLS policies in schema

**Consequences:**
- Less "magic" (explicit SQL queries)
- Developers responsible for query safety
- Requires discipline to maintain clean separation

---

## Decision 12: Realtime Messaging via Supabase Realtime

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use Supabase Realtime (WebSocket channels) for mentorship messaging, not a separate message queue.

**Reason:**
- Included in Supabase free tier
- Automatic RLS policy filtering
- Simpler than Redis + Socket.io
- Client SDK handles reconnection

**Alternatives Considered:**
1. Socket.io + Redis → Requires separate server and cost
2. AWS SQS/SNS → Paid service
3. Polling → Worse UX, higher database load

**Consequences:**
- Supabase Realtime limitations (message history limited)
- Must store messages in database for history
- Server doesn't need WebSocket management code

---

## Decision 13: Synthetic Test Data Only, No Real Student Data in Git

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Never commit real student, mentor, or sensitive data to Git. Use synthetic/fake data for development and testing.

**Reason:**
- Privacy and legal protection
- Prevents accidental credential exposure
- Reversible (can delete, restart with synthetic data)
- Safe for public repository

**Consequences:**
- Developers must use `supabase/seeds/test_users.sql` for local testing
- Cannot easily replicate production bugs related to real data
- Production data backups stored separately (not in Git)

---

## Decision 14: GitHub Actions for CI, Not Third-Party

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Use GitHub Actions for continuous integration (lint, test, build, deploy), not Travis CI or CircleCI.

**Reason:**
- Free tier includes 2,000 minutes/month
- Native GitHub integration (no additional account)
- Sufficient for a small development team
- YAML workflows are version-controlled

**Alternatives Considered:**
1. Travis CI → Requires separate account, free tier small
2. CircleCI → Requires separate account
3. GitLab CI → Requires GitLab hosting

**Consequences:**
- 2,000 CI minutes/month budget (must manage efficiently)
- Workflows only run on GitHub

---

## Decision 15: Render for Production Deployment

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Deploy to Render.com free web service for initial production, not AWS, Heroku, or self-hosted.

**Reason:**
- 750 instance-hours/month free tier
- GitHub integration for auto-deploy
- Free HTTPS with Let's Encrypt
- Simple PostgreSQL database integration

**Alternatives Considered:**
1. Heroku → Phasing out free tier (no longer option)
2. AWS → Complex setup, easy to exceed free tier
3. DigitalOcean → $5/month minimum
4. Self-hosted VPS → Operational overhead

**Consequences:**
- Expected cold starts (services sleep after 15 min)
- Render keeps data in US region (acceptable for MVP)
- No automatic backups (manual export to Git)

---

## Decision 16: NO Paid AI Integration in Phase 0-8

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Phase 0-8 development will NOT integrate OpenAI, ChatGPT, or other paid AI APIs. Phase 8 may experiment with optional local Ollama.

**Reason:**
- Ensures zero-cost operation
- Platform features valuable without AI
- Local models (Ollama) optional for future research
- Avoids AI quality and bias issues early on

**Consequences:**
- Initial "knowledge assistant" is rule-based, not generative AI
- Must maintain verified knowledge base
- Future phases can add AI if justified and budgeted

---

## Decision 17: Mentor Verification is Mandatory

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Mentors must pass admin verification before accessing students. No auto-approval or self-service mentor creation.

**Reason:**
- Student safety (prevent imposters, bad actors)
- Prevents platform abuse
- Sets professional tone

**Alternatives Considered:**
1. Self-service mentor creation → Safety risk
2. Social proof (reviews before verified) → Catch-22, first mentor can be anyone

**Consequences:**
- Slower mentor onboarding (admin bottleneck)
- Higher barrier to mentor participation
- Must have documented verification criteria
- Admin training required

---

## Decision 18: No Direct Mentor-Student Contact Exchange

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Mentors and students communicate only through in-platform messaging. No email, phone, social media, or external contact exchange.

**Reason:**
- Supervision and moderation possible
- Student safety (no unrestricted adult access)
- Audit trail for escalation
- Platform dependency (keeps engagement)

**Alternatives Considered:**
1. Allow external contact → Safety risk, lose oversight
2. Optional in-platform only → Inconsistent

**Consequences:**
- Mentor-student relationships less flexible
- Platform must have reliable messaging (uptime critical)
- Moderation overhead (all conversations potentially reviewable)

---

## Decision 19: Student Data Private by Default

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Student profiles and data are private by default. No public profile discovery, no opt-out for privacy.

**Reason:**
- Protects minors from internet stranger contact
- GDPR/privacy law alignment
- Prevents profiling and targeting

**Alternatives Considered:**
1. Public profiles opt-in → Students tempted, parents unclear
2. Anonymous profiles → Defeats mentorship personalization

**Consequences:**
- Mentors cannot directly search students
- Matching algorithm required (must exist for discovery)
- Alumni network privacy controls required

---

## Decision 20: School-Level Data Isolation

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Data is scoped to schools. Coordinators see only their school's data. RLS policies enforce at database layer.

**Reason:**
- Clear data boundaries
- Prevents coordination between competing schools
- Simplifies compliance (school is data controller)
- Naturally limits data blast radius

**Consequences:**
- Cross-school analytics limited (requires aggregation, not raw data)
- Cross-school mentorship complex (requires explicit bridging)
- School must be chosen at signup (cannot change)

---

## Decision 21: English and Telugu Primary Languages

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Phase 0-9 focuses on English and Telugu. Other Indian languages deferred to Phase 10+.

**Reason:**
- Andhra Pradesh focus (Telugu native)
- English widely understood for educated students
- Smaller translation scope
- Can expand to Hindi, Tamil, Kannada later

**Consequences:**
- Non-TE/EN speakers excluded from Phase 9 MVP
- Internationalization layer still supports future languages

---

## Decision 22: Mobile-First Design, Not App

**Date:** Phase 0  
**Status:** Approved

**Decision:**
Develop as Progressive Web App (PWA), not native iOS/Android apps.

**Reason:**
- One codebase (React)
- No app store dependency
- Installable on Android/iOS
- Offline capability
- Lower development cost

**Alternatives Considered:**
1. Native React Native → Different codebase, more complexity
2. Flutter → Different language, different team
3. Website only (no PWA) → No offline, no install

**Consequences:**
- Cannot access device camera/GPS easily (acceptable)
- iOS PWA support less mature (acceptable for now)
- Must optimize for cellular networks

---

**Last Updated:** Phase 0  
**Next Review:** Phase 2 (after auth implementation)
