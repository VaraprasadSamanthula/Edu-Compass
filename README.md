# Edu Compass

**Navigate Your Future.**

An AI-enabled career guidance and mentorship platform designed to help government school students explore educational pathways, discover career opportunities, and make informed decisions about their future.

## Project Overview

Edu Compass addresses critical gaps in career guidance access for government school students in India, particularly in Andhra Pradesh. Many students lack exposure to diverse career opportunities, affordable educational alternatives, and mentorship from professionals. This platform provides accessible, multilingual, affordability-aware career guidance and verified mentor connections.

## Problem Statement

Government school students often face:
- Limited access to professional career counselling
- Restricted knowledge of diverse career pathways
- Unclear connections between interests and viable options
- Insufficient information about affordable alternatives
- Lack of mentorship from experienced professionals
- Language barriers in English-only resources
- Financial uncertainty about educational investments

## Project Objectives

1. Help students discover and explore diverse career opportunities aligned with their interests
2. Provide affordability-aware guidance emphasizing government colleges, ITIs, and scholarships
3. Connect students with verified mentors and successful alumni
4. Create personalized career roadmaps from Class 8 through higher education
5. Build an accessible, multilingual platform requiring zero development cost
6. Establish a secure, trustworthy platform that prioritizes student privacy and safety
7. Generate a sustainable model for expansion across Indian states

## Implemented Features

**Phase 1 (Complete):**
- ✅ Frontend scaffolding (React 18, TypeScript, Vite)
- ✅ Backend scaffolding (Express.js, TypeScript)
- ✅ Shared types package (TypeScript, Zod)
- ✅ Design system (Tailwind CSS, compass branding, responsive)
- ✅ Landing page (hero, features, responsive layout)
- ✅ Language infrastructure (English/Telugu via i18next)
- ✅ Header and footer components
- ✅ Button and Card design system components
- ✅ `/api/health` endpoint (JSON response)
- ✅ Environment validation (strict configuration)
- ✅ Structured logging (Pino)
- ✅ Security middleware (Helmet, rate limiting, error handling)
- ✅ GitHub Actions CI workflow
- ✅ Development tooling (ESLint, Prettier, TypeScript)
- ✅ Testing framework (Vitest, React Testing Library, Supertest)
- ✅ npm workspaces (frontend, backend, shared)

## Technology Stack

### Frontend
- React 18 with TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- React Router
- TanStack Query
- React Hook Form + Zod validation
- i18next (English/Telugu)
- Workbox PWA

### Backend
- Node.js (LTS) + Express.js
- TypeScript
- Supabase (PostgreSQL, Auth, Storage, Realtime)
- Helmet, rate limiting
- Structured logging

### Database & Services
- Supabase Free Plan
- PostgreSQL with Row Level Security
- Supabase Auth
- Full-text search + optional pgvector

### Development & Testing
- npm with workspaces
- ESLint, Prettier
- Vitest, React Testing Library
- Supertest, Playwright

### Deployment
- Render (Free Web Service)
- GitHub integration
- Supabase Free tier

## Architecture Overview

**Modular Monolith Pattern:**

```
React Frontend → Express REST API → Business Logic → Supabase Services
                     ↓
         PostgreSQL (Row Level Security)
```

**Key Principles:**
- Clear separation of concerns
- Feature-based backend modules
- Server-side authorization
- Database-level access control
- Student-centric data isolation
- Zero-cost resource management

## Repository Structure

```
Edu-Compass/
  frontend/              # React application
  backend/               # Express API
  supabase/              # Database migrations & RLS policies
  shared/                # Shared types and schemas
  tests/                 # Integration and E2E tests
  docs/                  # Architecture and planning documents
  scripts/               # Development utilities
  .kiro/                 # Kiro steering configuration
  .github/workflows/     # CI/CD automation
```

## Local Setup Instructions

**Prerequisites:**
- Node.js v18+ (installed: v24.16.0 ✓)
- npm v9+ (installed: v11.13.0 ✓)
- Git (installed: v2.50.1 ✓)

**Installation:**

```bash
# Install dependencies
npm install

# Start development servers (frontend on 3000, backend on 3001)
npm run dev

# In separate terminals, or use:
npm run lint      # Run linting
npm run type-check # Check TypeScript
npm run test      # Run tests
npm run build     # Production build
```

**Access:**
- Frontend: http://localhost:3000
- Backend health: http://localhost:3001/api/health
- Backend API: http://localhost:3001/api/

**Configuration:**
- Copy `.env.example` to `.env.local` for local overrides
- Phase 1 uses only NODE_ENV, PORT, LOG_LEVEL
- Database and authentication deferred to Phase 2

## Environment Configuration

See `.env.example` for required configuration variables.

**Important:** Never commit real `.env` files. The example template is for reference only.

## Database Setup

Database initialization will be managed through Supabase migrations in Phase 1.

```
supabase/
  migrations/    # SQL migration files
  seeds/         # Synthetic test data
  tests/         # Database and RLS policy tests
```

## Testing Instructions

> To be implemented in Phase 1.

- **Unit tests:** `npm run test:unit`
- **Integration tests:** `npm run test:integration`
- **E2E tests:** `npm run test:e2e`
- **Security tests:** `npm run test:security`

## Deployment Instructions

Deployment requires Render account and Supabase project setup.

> Detailed deployment guide in Phase 2.

**Current Status:** Not deployed. Local development ready in Phase 1.

## Security and Privacy Overview

### Core Commitments

**Student Safety:**
- Age-appropriate permissions and consent workflows
- Private student profiles by default
- Mentor verification and authorization
- Authorized mentorship relationships only
- Supervised communication channels
- Reporting, blocking, and safety escalation

**Data Protection:**
- No hardcoded credentials
- Server-side authorization
- Database Row Level Security
- Secure file upload validation
- Input validation and parameterized queries
- Encrypted session management
- Audit logging of sensitive operations

**Zero-Cost Policy:**
- No paid cloud services
- No paid APIs or integrations
- Supabase Free tier (500 MB database, 1 GB storage)
- Render Free tier (750 instance hours/month)
- Free email through verified SMTP or school integration
- No credit card required

### Known Limitations

- Supabase Free projects may pause after inactivity
- Render services sleep after 15 minutes of inactivity (cold starts expected)
- Email delivery rate-limited by free SMTP providers
- Storage and bandwidth constraints require pagination and optimization
- Real-time message history limited by database size

## Current Development Status

**Phase 0 (In Progress):**
- ✅ Workspace initialization
- ✅ Git setup and remote configuration
- ✅ Core documentation framework
- ✅ Architecture and security planning
- ⏳ Phase 1 task definition

**Upcoming Phases:**

| Phase | Focus | Status |
|-------|-------|--------|
| 1 | Application scaffolding, tooling, design system | Planned |
| 2 | Authentication, authorization, dashboard | Planned |
| 3 | Career explorer, assessments, roadmaps | Planned |
| 4 | Affordability guidance, scholarships, institutions | Planned |
| 5 | Mentor verification, alumni, matching | Planned |
| 6 | Communication, moderation, notifications | Planned |
| 7 | School coordinator, guardian, admin workflows | Planned |
| 8 | Knowledge assistant, multilingual, local AI | Planned |
| 9 | PWA, accessibility, hardening, deployment | Planned |

## Development Roadmap

**Primary Student Journey (Phases 1–3):**
1. Register and complete onboarding
2. Explore careers and assess interests
3. Receive personalized recommendations
4. View affordable educational pathways
5. Connect with verified mentors

**Secondary Features (Phases 4–9):**
- School coordinator tools
- Guardian dashboards
- Administrator workflows
- Scholarship management
- Knowledge assistant
- Mobile-first PWA

## Project Owner

**Samanthula Lakshmi Varaprasad**

Rebuilding career guidance infrastructure with a focus on accessibility, affordability, and student safety.

## Development Budget

**INR 0** — Entirely free tier services. No payment methods, subscriptions, or paid integrations.

## Collaboration and Contributions

This is an individual development project managed in phases with Kiro. Structural feedback and security review are valuable.

For detailed technical documentation:
- See `docs/REQUIREMENTS.md` for functional specifications
- See `docs/ARCHITECTURE.md` for system design
- See `docs/SECURITY.md` for safeguarding policies
- See `docs/COST_POLICY.md` for free-tier usage strategy

---

**Last Updated:** Phase 0 Initialization  
**Repository:** https://github.com/VaraprasadSamanthula/Edu-Compass
