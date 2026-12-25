# Edu Compass — System Architecture

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND LAYER                         │
│  React 18 + TypeScript + Vite                              │
│  - Pages, Components, Features                             │
│  - Client-side routing (React Router)                      │
│  - State management (TanStack Query, React hooks)          │
│  - Responsive, PWA-ready                                   │
│  - Multilingual (i18next)                                  │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST
                       │ (CORS, JWT auth)
                       ↓
┌─────────────────────────────────────────────────────────────┐
│                      API LAYER                              │
│  Express.js + TypeScript                                   │
│  - REST endpoints (/api/*)                                 │
│  - Request validation (Zod)                                │
│  - Authentication middleware                              │
│  - Authorization (RLS, RBAC)                               │
│  - Business logic services                                 │
│  - Error handling and logging                              │
│  - Rate limiting                                           │
│  - Security headers (Helmet)                               │
└──────────────────────┬──────────────────────────────────────┘
                       │ SDK calls
                       │ (Supabase JS SDK)
                       ↓
┌─────────────────────────────────────────────────────────────┐
│                 SUPABASE MANAGED SERVICES                   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database with Row Level Security        │   │
│  │  - Career data, users, institutions, etc.           │   │
│  │  - RLS policies per user, school, role              │   │
│  │  - Full-text search indexes                         │   │
│  │  - Realtime subscriptions support                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Supabase Auth                                       │   │
│  │  - Email/password authentication                    │   │
│  │  - JWT token generation                             │   │
│  │  - Session management                               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Supabase Storage                                    │   │
│  │  - File uploads (mentee materials, resources)        │   │
│  │  - Public/private storage policies                   │   │
│  │  - Signed URLs for access control                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Supabase Realtime                                   │   │
│  │  - WebSocket connections                            │   │
│  │  - Channel subscriptions                             │   │
│  │  - Presence tracking (optional)                      │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 2. Deployment Architecture

### Development
```
Local Machine
├── Frontend: Vite dev server (localhost:3000)
├── Backend: Express dev server (localhost:3001)
├── Database: Supabase free tier remote
├── Storage: Supabase Storage
└── Testing: Local test suites
```

### Production (Phase 9)
```
GitHub Repository
    ↓ (Push to main)
GitHub Actions
    ├── Lint & build
    ├── Run tests
    └── Deploy to Render
        ↓
Render Web Service
├── Frontend build (dist/)
├── Express backend
└── Served on render.com subdomain

Supabase Project
├── Production PostgreSQL
├── Production Auth
├── Production Storage
└── Realtime enabled
```

## 3. Repository Structure

```
Edu-Compass/
│
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   ├── favicon.ico
│   │   └── manifest.json (PWA)
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   ├── images/
│   │   │   ├── icons/
│   │   │   └── styles/
│   │   │
│   │   ├── components/
│   │   │   ├── common/           # Reusable UI components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   └── ...
│   │   │   │
│   │   │   └── layout/           # Layout components
│   │   │       ├── Header.tsx
│   │   │       ├── Sidebar.tsx
│   │   │       └── Footer.tsx
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── components/
│   │   │   │   ├── pages/
│   │   │   │   ├── hooks/
│   │   │   │   └── types.ts
│   │   │   │
│   │   │   ├── careers/
│   │   │   │   ├── components/
│   │   │   │   ├── pages/
│   │   │   │   ├── services/
│   │   │   │   └── types.ts
│   │   │   │
│   │   │   ├── mentorship/
│   │   │   │   ├── components/
│   │   │   │   ├── pages/
│   │   │   │   └── types.ts
│   │   │   │
│   │   │   └── [other features...]
│   │   │
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   └── NotFoundPage.tsx
│   │   │
│   │   ├── layouts/
│   │   │   ├── AuthLayout.tsx
│   │   │   ├── DashboardLayout.tsx
│   │   │   └── PublicLayout.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useCareers.ts
│   │   │   └── [custom hooks...]
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts           # Axios/fetch client
│   │   │   ├── supabase.ts      # Supabase client
│   │   │   └── storage.ts       # LocalStorage service
│   │   │
│   │   ├── locales/
│   │   │   ├── en.json
│   │   │   └── te.json
│   │   │
│   │   ├── lib/
│   │   │   ├── constants.ts
│   │   │   ├── utils.ts
│   │   │   └── validators.ts
│   │   │
│   │   ├── styles/
│   │   │   ├── index.css
│   │   │   ├── tailwind.css
│   │   │   └── animations.css
│   │   │
│   │   ├── types/
│   │   │   ├── auth.ts
│   │   │   ├── career.ts
│   │   │   └── [domain types...]
│   │   │
│   │   ├── utils/
│   │   │   ├── date.ts
│   │   │   ├── format.ts
│   │   │   └── [utilities...]
│   │   │
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── README.md
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.ts           # Environment validation
│   │   │   ├── database.ts
│   │   │   └── constants.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── corsHandler.ts
│   │   │   ├── requestLogger.ts
│   │   │   ├── rateLimiter.ts
│   │   │   └── requestValidator.ts
│   │   │
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.repository.ts
│   │   │   │   ├── auth.validation.ts
│   │   │   │   ├── auth.types.ts
│   │   │   │   └── auth.routes.ts
│   │   │   │
│   │   │   ├── users/
│   │   │   │   └── [similar structure]
│   │   │   │
│   │   │   ├── students/
│   │   │   │   └── [similar structure]
│   │   │   │
│   │   │   ├── careers/
│   │   │   │   ├── career.controller.ts
│   │   │   │   ├── career.service.ts
│   │   │   │   ├── career.repository.ts
│   │   │   │   ├── career.validation.ts
│   │   │   │   ├── career.types.ts
│   │   │   │   └── career.routes.ts
│   │   │   │
│   │   │   ├── assessments/
│   │   │   │   └── [similar structure]
│   │   │   │
│   │   │   ├── mentors/
│   │   │   │   └── [similar structure]
│   │   │   │
│   │   │   ├── messaging/
│   │   │   │   └── [similar structure]
│   │   │   │
│   │   │   └── [other modules...]
│   │   │
│   │   ├── integrations/
│   │   │   ├── supabase.ts       # Supabase client setup
│   │   │   ├── email.ts          # Email service adapter
│   │   │   ├── storage.ts        # File storage adapter
│   │   │   └── realtime.ts       # Realtime integration
│   │   │
│   │   ├── services/
│   │   │   ├── authService.ts    # Cross-module auth
│   │   │   ├── emailService.ts
│   │   │   ├── fileService.ts
│   │   │   └── [shared services...]
│   │   │
│   │   ├── types/
│   │   │   ├── auth.ts
│   │   │   ├── database.ts
│   │   │   ├── errors.ts
│   │   │   └── [domain types...]
│   │   │
│   │   ├── utils/
│   │   │   ├── errors.ts
│   │   │   ├── logger.ts
│   │   │   ├── validators.ts
│   │   │   └── [utilities...]
│   │   │
│   │   ├── app.ts               # Express app setup
│   │   └── server.ts            # Entry point
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── README.md
│
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_auth_tables.sql
│   │   ├── 003_career_data.sql
│   │   ├── 004_mentorship.sql
│   │   ├── 005_rls_policies.sql
│   │   └── [incremental migrations...]
│   │
│   ├── seeds/
│   │   ├── careers.sql
│   │   ├── institutions.sql
│   │   ├── scholarships.sql
│   │   ├── resources.sql
│   │   └── test_users.sql        # Synthetic test data only
│   │
│   ├── tests/
│   │   ├── rls.test.sql
│   │   ├── auth.test.sql
│   │   └── [security tests...]
│   │
│   ├── config.toml              # Supabase CLI config
│   └── README.md
│
├── shared/
│   ├── types/
│   │   ├── auth.ts
│   │   ├── career.ts
│   │   ├── mentorship.ts
│   │   └── [common types...]
│   │
│   ├── schemas/
│   │   ├── auth.ts              # Zod schemas
│   │   ├── career.ts
│   │   └── [validation schemas...]
│   │
│   ├── constants/
│   │   ├── errors.ts
│   │   ├── messages.ts
│   │   └── config.ts
│   │
│   ├── package.json
│   └── README.md
│
├── tests/
│   ├── integration/
│   │   ├── auth.integration.test.ts
│   │   ├── careers.integration.test.ts
│   │   └── [feature tests...]
│   │
│   ├── e2e/
│   │   ├── student-flow.e2e.test.ts
│   │   ├── mentor-flow.e2e.test.ts
│   │   └── [user journey tests...]
│   │
│   ├── security/
│   │   ├── rls.security.test.ts
│   │   ├── auth.security.test.ts
│   │   └── [security tests...]
│   │
│   └── README.md
│
├── docs/
│   ├── PROJECT_CONTEXT.md        # This file reference
│   ├── REQUIREMENTS.md           # Functional specs
│   ├── ARCHITECTURE.md           # System design (this file)
│   ├── SECURITY.md               # Threats and mitigations
│   ├── COST_POLICY.md            # Free tier strategy
│   ├── DECISIONS.md              # Technical decisions
│   ├── TASKS.md                  # Phase checklists
│   ├── PROJECT_STATUS.md         # Current progress
│   ├── CHECKPOINT.md             # Last completed action
│   │
│   ├── diagrams/
│   │   ├── system-architecture.md        # Mermaid diagram
│   │   ├── database-schema.md            # DB relationships
│   │   ├── auth-flow.md                  # Auth sequence
│   │   ├── career-recommendation.md      # Algorithm flow
│   │   └── mentorship-workflow.md        # Mentorship lifecycle
│   │
│   └── guides/
│       ├── LOCAL_SETUP.md
│       ├── DEPLOYMENT.md
│       └── CONTRIBUTING.md
│
├── scripts/
│   ├── setup-dev.sh              # Local dev environment setup
│   ├── seed-database.sh
│   ├── run-tests.sh
│   └── [utility scripts...]
│
├── .kiro/
│   ├── steering/
│   │   └── project.md            # Persistent Kiro instructions
│   └── settings/
│       └── [Kiro configuration]
│
├── .github/
│   ├── workflows/
│   │   ├── ci.yml               # Lint, test, build
│   │   ├── security.yml         # Dependency scanning
│   │   └── deploy.yml           # Deploy to Render
│   │
│   └── CONTRIBUTING.md
│
├── .gitignore
├── .env.example
├── .editorconfig
├── package.json                  # Root workspace config
├── package-lock.json
├── render.yaml                   # Render deployment config
│
└── README.md
```

## 4. Backend Module Structure

### Auth Module (`backend/src/modules/auth/`)
```
auth/
├── auth.controller.ts       # HTTP request handling
├── auth.service.ts          # Business logic (login, register, verify)
├── auth.repository.ts       # Database queries for auth
├── auth.validation.ts       # Zod schemas for input
├── auth.types.ts            # TypeScript interfaces
├── auth.routes.ts           # Express routes
└── auth.test.ts             # Unit tests
```

**Responsibilities:**
- User registration (email, password, role)
- Email verification
- Login and session management
- Password recovery
- Token generation and validation
- Supabase Auth integration

### Careers Module (`backend/src/modules/careers/`)
```
careers/
├── career.controller.ts     # GET /api/careers, POST, etc.
├── career.service.ts        # Career search, filtering, recommendations
├── career.repository.ts     # Database queries
├── career.validation.ts     # Input validation
├── career.types.ts
├── career.routes.ts
└── career.test.ts
```

**Responsibilities:**
- Career database management
- Search and filtering
- Career profile retrieval
- Content verification tracking
- Admin content updates

### Mentorship Module (`backend/src/modules/mentorship/`)
```
mentorship/
├── mentorship.controller.ts
├── mentorship.service.ts    # Matching algorithm, request workflow
├── mentorship.repository.ts
├── mentorship.validation.ts
├── mentorship.types.ts
├── mentorship.routes.ts
└── mentorship.test.ts
```

**Responsibilities:**
- Mentor verification and profiles
- Mentorship request workflow
- Matching algorithm
- Session scheduling
- Feedback tracking

### Messaging Module (`backend/src/modules/messaging/`)
```
messaging/
├── messaging.controller.ts
├── messaging.service.ts     # Message creation, retrieval, moderation
├── messaging.repository.ts
├── messaging.validation.ts
├── messaging.types.ts
├── messaging.routes.ts
└── messaging.test.ts
```

**Responsibilities:**
- Authorized conversation management
- Message storage and retrieval
- Real-time message notifications (via Supabase)
- Message moderation queue
- File attachment handling

**Similar structure for:** `students/`, `assessments/`, `scholarships/`, `institutions/`, `resources/`, `admin/`, `notifications/`, `analytics/`

## 5. Data Model (Conceptual)

### Authentication & Users
```
profiles (Supabase Auth user data)
├── id (UUID, PK)
├── email (unique)
├── role (student | mentor | coordinator | admin | guardian)
├── created_at
└── updated_at

role_assignments
├── id
├── user_id (FK → profiles.id)
├── role (enum)
├── assigned_at
└── assigned_by (admin user_id)

student_profiles
├── id (FK → profiles.id)
├── user_id
├── school_id (FK → schools.id)
├── class (8-12)
├── language_preference (en | te)
├── age_verified_at
├── onboarding_completed_at
└── [profile data]

mentor_profiles
├── id (FK → profiles.id)
├── user_id
├── verification_status (pending | verified | rejected)
├── verified_by (admin_id)
├── verified_at
├── specializations (array of career IDs)
├── availability_hours (json)
├── [experience, qualifications, bio]
└── annual_renewal_due

schools
├── id
├── name
├── district
├── verified (boolean)
└── [contact info, type]
```

### Career Data
```
career_categories
├── id
├── name
└── [metadata]

careers
├── id
├── category_id (FK)
├── name
├── description
├── [eligibility, duration, cost, earning info]
├── verified_at
└── verification_source

career_pathways
├── id
├── career_id (FK)
├── pathway_name
├── education_stage (Class 10, Intermediate, Degree, etc.)
├── [details]
└── order

career_skills
├── id
├── career_id (FK)
├── skill_name
└── proficiency_level
```

### Student Progress
```
assessments
├── id
├── student_id (FK)
├── assessment_type (interest, subjects, etc.)
├── responses (json)
├── results (json)
├── taken_at
└── version

career_roadmaps
├── id
├── student_id (FK)
├── career_id (FK)
├── created_at
├── [stages, milestones]
└── completion_percentage

saved_careers
├── id
├── student_id (FK)
├── career_id (FK)
└── saved_at

scholarship_checklist
├── id
├── student_id (FK)
├── scholarship_id (FK)
├── [status, documents, submission_date]
└── updated_at
```

### Mentorship
```
mentorship_requests
├── id
├── student_id (FK)
├── mentor_id (FK)
├── status (pending | accepted | declined | closed)
├── requested_at
├── responded_at
└── reason_if_declined

mentorship_assignments
├── id
├── student_id (FK)
├── mentor_id (FK)
├── started_at
├── ended_at
└── end_reason

mentorship_sessions
├── id
├── assignment_id (FK)
├── scheduled_at
├── completed_at
├── [topics, notes, next_steps]
└── rating

conversations
├── id
├── mentorship_id (FK)
├── created_at
└── archived_at

messages
├── id
├── conversation_id (FK)
├── sender_id (FK)
├── content
├── [file_attachments]
├── sent_at
└── read_at
```

### Administrative
```
user_reports
├── id
├── reported_by (user_id)
├── reported_user (user_id)
├── category (inappropriate_contact | harassment | scam | false_info)
├── description
├── reported_at
├── status (pending | investigating | resolved)
└── resolution

audit_logs
├── id
├── user_id
├── action (login | role_change | sensitive_access | etc.)
├── resource (table_name)
├── [details]
└── timestamp
```

### Scholarships & Institutions
```
scholarships
├── id
├── name
├── [eligibility, awards, documents, deadline]
├── verified_at
├── official_link
└── verification_source

institutions
├── id
├── name
├── type (govt_college | private | polytechnic | iti)
├── location
├── [programs, fees, facilities, contact]
└── verified_at

institution_programs
├── id
├── institution_id (FK)
├── program_name
├── [eligibility, duration, fees]
└── verified_at
```

## 6. API Endpoints Structure

```
/api/
├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── POST /logout
│   ├── POST /verify-email
│   ├── POST /request-password-reset
│   ├── POST /reset-password
│   └── GET /current-user
│
├── /students
│   ├── GET /:id/profile
│   ├── PUT /:id/profile
│   ├── GET /:id/dashboard
│   ├── GET /:id/progress
│   └── POST /:id/consent
│
├── /careers
│   ├── GET /
│   ├── GET /:id
│   ├── POST / (admin only)
│   ├── PUT /:id (admin only)
│   ├── DELETE /:id (admin only)
│   └── POST /:id/save (student)
│
├── /assessments
│   ├── GET /:id
│   ├── POST / (student creates)
│   ├── POST /:id/submit
│   └── GET /recommendations
│
├── /roadmaps
│   ├── POST / (generate)
│   ├── GET /:id
│   ├── PUT /:id
│   ├── POST /:id/milestone
│   └── POST /:id/progress
│
├── /mentors
│   ├── GET / (search and filter)
│   ├── GET /:id (public profile)
│   ├── POST / (create profile, requires verification)
│   ├── POST /:id/verify (admin only)
│   └── GET /recommendations (matching)
│
├── /mentorship
│   ├── POST /requests (student request)
│   ├── POST /requests/:id/accept (mentor accept)
│   ├── POST /requests/:id/decline (mentor decline)
│   ├── GET /assignments/:id/sessions
│   ├── POST /sessions (schedule)
│   └── POST /sessions/:id/feedback
│
├── /messages
│   ├── GET /conversations/:id
│   ├── POST /conversations/:id/messages
│   ├── POST /messages/:id/mark-read
│   ├── POST /messages/:id/report
│   └── POST /conversations/:id/block-user
│
├── /scholarships
│   ├── GET /
│   ├── GET /:id
│   ├── POST / (admin)
│   └── POST /:id/apply (student)
│
├── /institutions
│   ├── GET /
│   ├── GET /:id
│   ├── POST / (admin)
│   └── GET /:id/programs
│
├── /resources
│   ├── GET /
│   ├── GET /:id
│   ├── POST /:id/bookmark (student)
│   └── POST /admin/resources (admin)
│
├── /admin
│   ├── GET /users
│   ├── POST /users/:id/role
│   ├── POST /mentors/:id/verify
│   ├── GET /reports
│   ├── POST /reports/:id/resolve
│   ├── DELETE /users/:id (suspend)
│   └── GET /audit-logs
│
└── /health
    └── GET / (service health)
```

## 7. Authentication and Authorization Flow

```
Client Request
  ↓
Express Middleware
  ├── Extract JWT from Authorization header
  ├── Verify token signature with Supabase public key
  ├── Validate token expiry
  └── Attach user info to request
  ↓
Route Handler
  ├── Check user role (RBAC)
  ├── Validate request input (Zod)
  └── Call service layer
  ↓
Service Layer
  ├── Fetch user data
  ├── Supabase query with RLS (applies automatically)
  ├── RLS policies evaluate: user_id, school_id, role
  └── Return filtered data
  ↓
Database (PostgreSQL)
  ├── Row Level Security policies active
  ├── Rows filtered by user scope
  └── Return authorized rows only
  ↓
Response
  └── Send JSON to client
```

## 8. Security Architecture

### Input Validation Layer
- Zod schemas on every endpoint
- Type-safe request/response
- Sanitization of special characters

### Authorization Layer
- JWT token validation
- Role-based access control (RBAC)
- Server-side authorization checks
- Object-level access verification

### Database Security
- PostgreSQL Row Level Security (RLS)
- School-level data isolation
- Student profile private by default
- Mentor access restricted to assigned mentees

### API Security
- CORS configured to same-origin
- Helmet for security headers
- Rate limiting on auth endpoints
- CSRF protection for state-changing requests

### Credential Management
- No hardcoded secrets
- Environment-based configuration
- Startup validation of all required vars
- Service-role key restricted to backend only

---

## 9. Frontend State Management

### Global State
- **Auth Context:** Current user, roles, tokens, login/logout
- **UI Context:** Theme, language, responsive layout state

### React Query
- Career data caching
- Infinite query for pagination
- Automatic background refetching
- Stale-while-revalidate strategy

### Local Component State
- Form inputs (React Hook Form)
- UI state (modals, dropdowns, tabs)
- Temporary filters and search

### Persistence
- SessionStorage for auth tokens (cleared on close)
- LocalStorage for language preference, saved filters
- No sensitive student data persisted locally

---

## 10. PWA and Offline Strategy

### Service Worker
- Workbox for offline caching
- Cache public educational content
- **Never** cache private messages or auth tokens

### Offline Content
- Career information (read-only)
- Institution data
- Scholarship database
- Educational resources

### Online-Required Features
- Authentication and login
- Mentor communication
- Real-time session updates
- Personal progress tracking

### Installation
- Web App Manifest
- Install prompt on eligible browsers
- Icon and splash screen
- Standalone display mode

---

## 11. Testing Strategy

### Unit Tests
- Zod validation schemas
- Service layer business logic
- Utility functions
- React components (React Testing Library)

### Integration Tests
- Auth flow (register, verify, login, password reset)
- Career search and recommendations
- Mentorship request workflow
- Messaging (authorized conversations)
- RLS policies enforcement

### E2E Tests
- Student registration through dashboard
- Mentor discovery and matching
- Session scheduling
- Message exchange
- Scholarship application

### Security Tests
- RLS policy enforcement
- School-level data isolation
- Mentor cannot access unauthorized mentees
- No IDOR vulnerabilities
- Credential exposure prevention

---

## 12. Error Handling

### Application Errors
```typescript
interface AppError {
  code: string              // e.g., "INVALID_EMAIL"
  message: string           // User-friendly message
  httpStatus: number        // 400, 401, 403, 500, etc.
  timestamp: Date
  requestId: string         // For debugging
}
```

### Error Categories
- **400 Bad Request:** Input validation failure
- **401 Unauthorized:** Missing or invalid auth token
- **403 Forbidden:** Insufficient permissions
- **404 Not Found:** Resource does not exist
- **409 Conflict:** Duplicate email, state conflict
- **429 Too Many Requests:** Rate limit exceeded
- **500 Internal Server Error:** Unexpected server failure

### Logging
- Structured JSON logging
- Sensitive data redacted (passwords, tokens)
- Error traces with request ID
- Audit trail for security-sensitive operations

---

## 13. Performance Optimization

### Frontend
- Lazy load routes (React Router code splitting)
- Image optimization and lazy loading
- Component memoization (React.memo, useMemo)
- Pagination for lists (default 20 items)

### Backend
- Database indexes on common queries and filters
- Connection pooling (Supabase manages)
- Query optimization (avoid N+1)
- Response pagination and limiting

### Assets
- Gzip compression
- CSS/JS minification
- Asset CDN delivery (Supabase Storage)
- Cache-control headers on static assets

### Monitoring
- Server response time metrics
- Error rate tracking
- Resource usage monitoring
- Uptime tracking (Phase 9)

---

**Last Updated:** Phase 0  
**Next Review:** Phase 1 implementation
