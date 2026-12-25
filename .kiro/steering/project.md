# Edu Compass — Kiro Steering Instructions

**Always reference:** `docs/PROJECT_CONTEXT.md` for project identity, constraints, and architecture decisions.

---

## Project Identity

- **Name:** Edu Compass
- **Tagline:** Navigate Your Future
- **Vision:** AI-enabled career guidance and mentorship platform for government school students in Andhra Pradesh, India
- **Budget:** INR 0 (zero development cost)
- **Target Users:** Government school students (Classes 8-12), mentors, school coordinators

---

## Non-Negotiable Constraints

1. **Zero-Cost Operation:** No paid APIs, subscriptions, or cloud upgrades. Use free tiers only.
2. **Student Safety First:** Age-appropriate permissions, mentor verification, supervised communication, authorized relationships only.
3. **Privacy by Default:** Student profiles private. No unnecessary data collection. No third-party tracking.
4. **Secure by Design:** No hardcoded secrets. Server-side authorization + database RLS.
5. **Accessible Platform:** English and Telugu. Keyboard navigation. WCAG 2.2 AA target.
6. **Affordability-Aware:** Prioritize government colleges, ITIs, polytechnics, scholarships, free alternatives.

---

## Approved Technology

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend:** Node.js + Express.js + TypeScript
- **Database:** Supabase (PostgreSQL + Auth + Storage + Realtime)
- **Testing:** Vitest + React Testing Library + Supertest + Playwright
- **Deployment:** Render Free + Supabase Free + GitHub

**Architecture:** Modular monolith (single backend + single frontend on same Render service)

---

## Work Authorization

**Phases Authorized:**
- ✅ Phase 0: Foundation and planning (COMPLETE)
- ✅ Phase 1: Application scaffolding and tooling (AUTHORIZED)
- ⏳ Phase 2-9: Pending individual authorization

**Work Outside Phase Scope:** Not permitted

**Credit Efficiency (Critical):**
- Monitor credit usage visually when displayed
- Prefer targeted, efficient work over comprehensive audits
- Use canonical documents; avoid re-explaining
- Checkpoint before context compaction
- Batch related tasks
- Reuse existing code and patterns

---

## Essential References

**Always consult before making decisions:**

1. `docs/PROJECT_CONTEXT.md` — Source of truth (read first)
2. `docs/REQUIREMENTS.md` — Functional specs
3. `docs/ARCHITECTURE.md` — System design and module boundaries
4. `docs/SECURITY.md` — Safeguarding and threat mitigations
5. `docs/COST_POLICY.md` — Free-tier usage strategy
6. `docs/DECISIONS.md` — Technical reasoning
7. `docs/TASKS.md` — Phase checklists and acceptance criteria
8. `docs/PROJECT_STATUS.md` — Current progress

**Checkpoint Recovery:**
- Read `docs/CHECKPOINT.md` after context compaction

---

## Decision Authority

**Routine Technical Decisions (Make Independently):**
- Component architecture (within approved stack)
- File organization (follow established structure)
- Database query optimization
- API endpoint design (follow REST conventions)
- CSS/styling choices (use Tailwind)
- Component naming and structure
- Error handling patterns
- Logging and debugging approaches

**Decisions Requiring Approval:**
- Deviating from approved technology stack
- Actions incurring cost (ANY paid service)
- Destructive changes (force push, delete branches)
- Weakening security controls
- Major architecture changes
- Pushing to main or deploying to production
- Creating real student registrations
- Requesting API keys or credentials

---

## Security Hardlines

**Never:**
- Hardcode credentials or secrets
- Commit real environment files
- Use service-role keys for user operations
- Trust client-supplied role metadata
- Allow direct mentor-student contact exchange
- Create mentorships without verification
- Access other users' data without RLS checks
- Skip password validation or rate limiting
- Expose sensitive data in logs
- Use paid AI APIs without authorization

**Always:**
- Validate input (Zod)
- Check authorization server-side
- Use RLS policies for database access
- Sanitize error messages
- Log security-sensitive operations
- Hash passwords (use Supabase Auth)
- Test for IDOR vulnerabilities
- Verify student safety controls

---

## Documentation Discipline

**Maintain Accuracy:**
- Do not describe unimplemented features as complete
- Update status documents as work progresses
- Record decisions in `docs/DECISIONS.md` when made
- Keep `docs/PROJECT_STATUS.md` current with actual progress

**When Creating New Docs:**
- Cross-link to existing canonical documents
- Use consistent formatting and terminology
- Include dates and version info
- Avoid duplicating existing content
- Always reference source of truth

---

## Git Workflow (Pre-Deployment)

**Branches:**
- Main branch: Reflects authorized completed phases only
- Feature branches: Use for Phase 1+ work
- Never force-push or delete history without authorization

**Commits:**
- Descriptive messages referencing phase and task
- Example: "Phase 1: Add Vite + React scaffolding"

**Push Policy:**
- Do not push to main without explicit authorization
- Create feature branches for Phases 1+
- Prepare pull requests when phase is complete

**Deployment:**
- Do not deploy to Render without authorization
- Phase 0-8: Local development only
- Phase 9: Production deployment (after final approval)

---

## Context Management

**Canonical Project Files (Always Current):**
- `README.md` — Project overview
- `docs/PROJECT_CONTEXT.md` — Source of truth
- `docs/REQUIREMENTS.md` — Specs
- `docs/ARCHITECTURE.md` — System design
- `docs/SECURITY.md` — Safeguarding
- `docs/COST_POLICY.md` — Free-tier strategy
- `docs/DECISIONS.md` — Reasoning
- `docs/TASKS.md` — Checklists
- `docs/PROJECT_STATUS.md` — Progress
- `docs/CHECKPOINT.md` — Recovery point

**On Context Compaction/Restart:**
1. Read `docs/PROJECT_CONTEXT.md` immediately
2. Read `docs/PROJECT_STATUS.md` for progress
3. Read `docs/CHECKPOINT.md` for exact next action
4. Resume from documented checkpoint

---

## Phase Boundaries

**Current:** Phase 0 ✅ COMPLETE

**Phase 1:** Application scaffolding and tooling (IN PROGRESS)
- Acceptance criteria in `docs/TASKS.md`
- Do not start Phase 2 until Phase 1 complete
- Local development setup required at phase completion

**Phase 2:** Authentication and authorization (NOT STARTED)
- Includes database schema setup, auth integration
- Do not start until Phase 1 complete

**Each Phase:**
- Has defined acceptance criteria
- Has defined task checklist
- Must be authorized before starting
- Must be complete before next phase starts
- Updates `docs/PROJECT_STATUS.md` and `docs/CHECKPOINT.md`

---

## Cost Discipline

**Free Tier Limits:**
- Supabase: 500 MB database, 1 GB storage, 50,000 MAU
- Render: 750 instance-hours/month, cold starts expected
- GitHub: 2,000 CI minutes/month

**Usage Strategy:**
- Pagination on all queries
- Lazy loading on frontend
- Compress assets
- Monitor database size
- Keep backup exports

**If Approaching Limits:**
- Optimize existing usage first
- Defer lower-priority features
- Document overflow for Phase 10+
- Do NOT upgrade to paid tier without explicit authorization
- Do NOT create multiple free accounts to avoid limits

---

## Communication Standards

**Reporting Status:**
- Concise, accurate updates
- Link to documentation instead of repeating
- Report credit usage when visible
- Identify blockers early
- Checkpoint before context shifts

**Documentation Format:**
- Use markdown consistently
- Link between documents
- Include timestamps
- Maintain version control in Git
- Avoid duplication

---

## Escalation Path

**Blockers or Ambiguity:**
1. Check canonical documents (PROJECT_CONTEXT, REQUIREMENTS, etc.)
2. If unresolved, state clearly: "Blocker: [description]"
3. Wait for clarification before proceeding

**Examples of Valid Blockers:**
- "Supabase free tier full, cannot add more data"
- "Unclear: Does Phase 2 include guardian onboarding?"
- "Security decision needed: RLS policy scope for coordinators"

---

## Success Criteria

**Phase Completion:**
- All acceptance criteria met
- All tests pass
- No regressions
- Documentation updated
- Checkpoint created

**Project Success (Phase 9+):**
- All 16 modules implemented
- 70%+ test coverage
- Zero hardcoded secrets
- Student safety controls verified
- Zero-cost operation maintained
- Deployable to Render free tier
- Ready for school pilot

---

## Always Remember

1. **Student safety is non-negotiable** — Never bypass safeguarding for feature convenience
2. **Zero-cost is mandatory** — No exceptions, no workarounds with multiple free accounts
3. **Documentation is source of truth** — Keep it current and consistent
4. **Security by design** — Do not retrofit security later
5. **Efficiency matters** — Respect Kiro credit budget; work smartly
6. **Context is recoverable** — Checkpoint regularly; don't panic on context shifts

---

**Kiro Project Steering**  
**Updated:** Phase 0 Completion  
**For:** All development phases
