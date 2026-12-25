# Edu Compass — Security and Safeguarding Policy

## 1. Security Principles

Edu Compass operates under these core security principles:

1. **Student Safety First:** Protecting minors is non-negotiable
2. **Defense in Depth:** Multiple layers of security controls
3. **Least Privilege:** Minimum necessary access per role
4. **Transparency:** Clear communication about data handling
5. **Secure by Default:** Security in architecture, not bolted on
6. **Privacy by Design:** Minimal data collection and retention
7. **Audit Everything:** Logging of sensitive operations

---

## 2. Threat Model and Mitigations

### Threat: Unauthorized Data Access (IDOR)

**Attack:** Student accesses another student's private data by modifying URL or request parameter.

**Mitigations:**
- Server-side authorization checks on every request
- PostgreSQL RLS enforces row-level filtering
- Never trust client-supplied user IDs
- Explicitly verify user_id matches authenticated user
- Test coverage for IDOR vulnerabilities

**Verification:**
```
GET /api/students/123/progress
  ↓ (Server checks: auth.user_id !== 123)
  → 403 Forbidden
```

### Threat: Brute Force Attack

**Attack:** Attacker repeatedly attempts login with different passwords.

**Mitigations:**
- Rate limiting on /auth/login (5 attempts per 15 minutes per IP)
- Exponential backoff after failed attempts
- Account lockout after 5 failed attempts (15-minute cooldown)
- Email notification on suspicious login activity
- Supabase Auth built-in protection

**Configuration:**
- `MAX_LOGIN_ATTEMPTS=5`
- `LOCKOUT_DURATION_MINUTES=15`

### Threat: SQL Injection

**Attack:** Malicious SQL in user input ("' OR '1'='1").

**Mitigations:**
- Parameterized queries via Supabase SDK
- Input validation with Zod (type safety)
- Never concatenate user input into SQL
- Database prepared statements enforced
- ORM and query builder usage (not raw SQL for user data)

### Threat: Cross-Site Scripting (XSS)

**Attack:** Injected JavaScript in comments, bios, messages.

**Mitigations:**
- React auto-escapes JSX by default
- Input validation and sanitization
- Content Security Policy headers
- DOMPurify for rich-text content (if used)
- No `dangerouslySetInnerHTML` without filtering

### Threat: Credential Exposure

**Attack:** Passwords, API keys, tokens hardcoded in source.

**Mitigations:**
- No credentials in code or `.git` history
- Environment-based configuration only
- `.gitignore` excludes `.env` files
- Pre-commit hooks scan for secrets (future)
- Service-role key stored on backend only
- Supabase anon key used for client operations

### Threat: Unauthorized Mentor Access

**Attack:** Unverified adult creates mentor account and accesses students.

**Mitigations:**
- Mentor verification required before accepting mentees
- Admin approval workflow with documentation review
- Annual renewal process
- Student and parent notification on new mentor match
- Student can decline mentor match
- Two-factor verification (email + document) during signup

### Threat: Inappropriate Mentor-Student Communication

**Attack:** Grooming, harassment, or inappropriate requests in messages.

**Mitigations:**
- Automated keyword filtering for concerning phrases
- In-platform messaging only (no direct contact exchange)
- Moderation queue for flagged conversations
- Student reporting and blocking features
- Admin review and suspension capability
- Explicit student consent for each mentorship
- Communication guidelines in platform terms

### Threat: Session Hijacking

**Attack:** Attacker steals JWT token and impersonates user.

**Mitigations:**
- JWT tokens stored in secure HTTP-only cookies
- Secure flag set (HTTPS only)
- SameSite cookie policy (strict)
- Short token expiry (1 hour)
- Refresh tokens for session extension
- Logout invalidates token server-side
- Token signing verified on every request

### Threat: Student Data Sold or Breached

**Attack:** Attacker gains database access or insider sells student records.

**Mitigations:**
- Minimal data collection (principle of necessity)
- Data retention: 3-year deletion after account closure
- Supabase encryption at rest
- Backups encrypted
- Access logs and audit trails
- GDPR/data-protection compliance planning
- Never share with third-party analytics by default
- Synthetic test data only in Git

### Threat: Privilege Escalation

**Attack:** Student or mentor gains admin privileges.

**Mitigations:**
- Role assignments managed only by administrators
- Server-side role validation on every protected endpoint
- No client-side role modification possible
- Explicit role verification in middleware
- Database constraints enforce role restrictions
- Audit log tracks all role changes
- API endpoints protected by RBAC check

### Threat: School-Level Data Leakage

**Attack:** Coordinator from School A accesses data from School B.

**Mitigations:**
- PostgreSQL RLS policies filter by school_id
- Coordinator role limited to their assigned school
- Administrator enforces school boundaries
- No query can retrieve cross-school student data
- School-scoped indexes for query performance
- Audit trails show cross-school access attempts

### Threat: File Upload Exploits

**Attack:** Attacker uploads malware, oversized file, or executable.

**Mitigations:**
- Explicit MIME type allowlist (PDF, images only)
- File extension validation (case-insensitive)
- File size limit: 10 MB per file, 50 MB per conversation
- Safe filenames (UUID-based, no user input)
- Virus scanning of uploads (future, if integrated)
- Supabase Storage access policies
- Signed URLs with expiry for download

### Threat: Denial of Service (DoS)

**Attack:** Attacker floods API with requests causing service unavailability.

**Mitigations:**
- Rate limiting on all endpoints
- Request size limits
- Connection timeouts
- Database query timeouts
- Render automatic scaling (future)
- Graceful error handling under load

---

## 3. Student Safeguarding Requirements

### Age-Appropriate Permissions

**Core Principle:** Different rules for different age groups.

**Class 8-9 (Age ~13-14):**
- Restricted to self-directed career exploration
- No direct mentor communication (only platform-mediated)
- Parent/guardian notification on mentorship request
- Parent/guardian consent required before mentorship
- Limited messaging features (no unrestricted chat)
- Moderation of all conversations

**Class 10-12 (Age ~15-18):**
- Self-directed career exploration and assessment
- Mentor discovery and request (with notification to parent)
- Authorized mentor communication via in-platform messages
- Session scheduling and participation
- Less moderation but still supervised

### Mentor Verification

**Requirements:**
1. Professional background documentation (resume, certificates)
2. Work experience verification (at least 2 years)
3. Identity verification (email and phone)
4. Background check consent
5. Code of conduct agreement
6. Annual renewal with updated verification

**Process:**
```
Mentor applies
  ↓ (Submit profile + documents)
Admin review
  ↓ (Background check, verify claims)
Approved / Rejected
  ↓ (Notification to mentor)
If approved: Mentor can accept mentorship requests
If rejected: Clear explanation provided
```

**Suspension:**
- Mentor can be immediately suspended for misconduct
- Student can report inappropriate behavior
- Admin investigates and takes action
- Suspended mentor loses access; mentees notified

### Authorized Mentorship Relationships

**Rules:**
- Mentorship begins with student request
- Mentor must accept request explicitly
- Parent/guardian consent required (automated for Class 8-9, recommended for 10-12)
- Both parties must acknowledge mentorship guidelines
- Relationship is explicit and documented

**Termination:**
- Either party can end mentorship
- 30-day notice recommended (immediate in emergency)
- Conversation history retained for 2 years
- Reason for termination recorded

### Communication Supervision

**What is monitored:**
- Keywords indicating grooming, harassment, or inappropriate requests
- Unusual patterns (frequency, timing, requests for personal contact)
- Requests for external communication (email, phone, social media)

**Automation:**
- Keyword filtering flags messages for review
- Manual moderation queue for flagged conversations
- Automated alerts to administrators

**Manual Intervention:**
- Administrator review of flagged conversations
- Contact with student, mentor, or parent if needed
- Escalation to local authorities if abuse suspected
- Immediate mentor suspension for confirmed misconduct

### Parental Involvement and Consent

**Notifications:**
- Parent receives email when child requests mentorship
- Parent can approve or decline (automated for Class 8-9)
- Parent can request to see mentorship session summaries

**Restrictions:**
- Parent cannot view private student messages without explicit consent
- Student privacy is respected; parent sees only relevant summaries
- Parent cannot override student's mentorship choices without escalation

### Blocking and Reporting

**Student Actions:**
- Block any mentor or user immediately
- Report inappropriate contact or behavior
- Provide context for report (screenshots, etc.)
- Request to delete conversation history

**Admin Response:**
- Review reported content within 24 hours
- Take action: warning, suspension, or permanent ban
- Notify both parties of outcome
- Preserve evidence for escalation

### Private Information Protection

**Never Shared by Default:**
- Student email address
- Student phone number
- Student home address
- Mentor personal contact information
- Student's other mentors or connections

**Shared Only When:**
- Explicitly authorized by student
- Necessary for mentorship session coordination
- Authorized by parent for Class 8-9 students

---

## 4. Data Protection and Privacy

### Data Minimization

**Collect only:**
- Email (for authentication)
- Name (for profile)
- Class and school (for educational context)
- Language preference (for localization)
- Career interests (for recommendations)
- Assessment responses (for roadmap generation)

**Never collect without explicit justification:**
- Precise home address
- Family income (use affordability preference instead)
- Religion, caste, or ethnicity (unless consent-driven for scholarships)
- Biometric data
- Video/photo without explicit consent

### Data Retention

**Temporary Data (deleted after use):**
- Password reset tokens (30-minute expiry)
- Email verification codes (24-hour expiry)
- Session tokens (1-hour expiry)

**Active Account Data (retained while active):**
- Profile information
- Assessment responses
- Career roadmaps
- Mentorship history
- Conversation history

**Deleted Account Data (retained 90 days, then purged):**
- All personal data marked as deleted
- 90-day recovery window for accidental deletion
- After 90 days: permanent deletion from all systems
- Backups purged according to Supabase policy

**Historical/Audit Data (retained 1 year):**
- Login attempts and failures
- Role changes
- Sensitive access logs
- Moderation decisions

### Data Export Rights

**Student can:**
- Export personal profile
- Export assessment history
- Export mentorship session summaries
- Export career roadmap
- Export all saved resources

**Format:** JSON or CSV for portability

**Timeline:** Within 30 days of request

### Data Deletion Rights

**Student can delete:**
- Personal account (irreversible after 90 days)
- Specific messages from conversations
- Assessment responses
- Saved careers and scholarships

**Timeline:** Immediate or within 30 days

---

## 5. Authentication Security

### Password Requirements

- Minimum 12 characters
- Must include: uppercase, lowercase, number, special character
- Not matching common patterns
- Not reusable (cannot reuse last 3 passwords)

### Email Verification

- Required before first login
- Verification link expires after 24 hours
- Resend verification email functionality
- Prevents email enumeration attacks

### Password Recovery

- Email-based recovery only (no SMS without payment)
- Recovery link expires after 30 minutes
- One-time use (cannot reuse link)
- Requires new password entry
- Email notification on password change

### Session Management

- JWT tokens: 1-hour expiry
- Refresh tokens: 7-day expiry
- Automatic refresh on activity
- Explicit logout invalidates tokens
- Concurrent sessions: One active session per user (future: multi-device)

### Multi-Factor Authentication (MFA)

- Planned for Phase 7+
- TOTP (Time-based One-Time Password) support
- Recovery codes for account access loss
- Not mandatory for students, optional for mentors/admins

---

## 6. API Security

### Request Validation

- Zod schema validation on all endpoints
- Type-safe request/response
- Exact shape matching (no extra fields)
- Explicit error messages for validation failures

### Response Headers

```
Helmet configuration:
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security: max-age=31536000
- Content-Security-Policy: default-src 'self'
- Referrer-Policy: strict-origin-when-cross-origin
```

### CORS Policy

```
Allowed origins (development):
- http://localhost:3000
- http://localhost:3001

Allowed origins (production):
- https://educompass.render.com
- https://www.educompass.in (future custom domain)
```

### Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/auth/login` | 5 attempts | 15 minutes |
| `/auth/register` | 3 registrations | 1 hour |
| `/api/*` | 100 requests | 1 hour (authenticated) |
| `/*` | 50 requests | 1 hour (unauthenticated) |

---

## 7. File Upload Security

### Allowed File Types

- **Documents:** PDF (application/pdf)
- **Images:** JPEG (image/jpeg), PNG (image/png)
- **Never:** Executable (.exe, .bat, .sh), Script (.js, .py), Archive (.zip, .rar)

### Validation

```
Checks:
1. MIME type matches allowlist
2. File extension matches MIME (case-insensitive)
3. File size ≤ 10 MB per file
4. Total conversation size ≤ 50 MB
5. File content scanned (future: antivirus integration)
6. Generated filename: UUID + original extension
```

### Storage

- Private storage in Supabase (not public)
- Access controlled by signed URLs (1-week expiry)
- Only authorized users can access
- Files deleted when mentorship ends

---

## 8. Realtime and WebSocket Security

### Connection Authentication

- WebSocket connection requires valid JWT token
- Token validated before subscribing to channels
- Revalidation on reconnection

### Channel Authorization

- Subscription to `conversations:CONV_ID` requires membership in conversation
- Realtime filters by user (Supabase RLS active)
- No cross-channel or unauthorized subscriptions

### Rate Limiting

- Message frequency limits (prevent spam)
- Connection limits per user (prevent connection exhaustion)
- Automatic disconnect on rate limit violation

---

## 9. Audit and Logging

### Sensitive Operations Logged

- User login/logout
- Failed login attempts
- Role assignment changes
- Mentor verification/rejection
- Account suspension
- Password reset
- Sensitive data access
- Moderation actions
- Configuration changes

### Log Contents

```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "action": "mentor_verified",
  "user_id": "mentor-123",
  "admin_id": "admin-456",
  "result": "approved",
  "request_id": "req-789"
}
```

### Log Security

- Stored in PostgreSQL audit_logs table
- Sensitive values redacted (passwords, tokens)
- Read access restricted to administrators
- Retention: 1 year minimum
- Queryable by action, user, timestamp

---

## 10. Supply Chain Security

### Dependency Management

- Package versions pinned in package-lock.json
- npm audit runs on every CI/CD
- Automated updates checked for compatibility
- Major version upgrades reviewed manually
- Minimal dependencies (prefer built-in features)

### Approved Dependencies

**Security-Critical:**
- Zod (input validation)
- Helmet (security headers)
- bcrypt (password hashing)
- jsonwebtoken (token verification)

**Core:**
- Express (web framework)
- Supabase (database, auth, storage)
- React (frontend framework)
- TanStack Query (state management)

**Experimental:**
- New dependencies introduced only if necessary
- Security review before addition
- Alternative evaluation

---

## 11. Deployment Security

### Environment Secrets

**On Render:**
- Database credentials in Render Environment
- Supabase keys in Render Environment
- Never in `render.yaml` or committed files
- Key rotation on major changes

**Local Development:**
- `.env.local` file (not committed)
- Uses `.env.example` as template
- Secrets never echoed in logs

### HTTPS and Transport

- HTTPS enforced (certificate via Let's Encrypt via Render)
- HTTP redirects to HTTPS
- Secure cookies (HttpOnly, Secure, SameSite)
- TLS 1.2+ minimum

### Database Access

- Supabase restricted to project access
- RLS policies enforced on all queries
- Service-role key access logged
- Read-only connections for analytics (future)

---

## 12. Incident Response

### Potential Incidents

1. **Suspected data breach:** Activate containment and notification procedures
2. **Mentor misconduct:** Immediate suspension, parent/student notification, escalation
3. **Student safety concern:** Escalate to authorities if needed
4. **DDoS attack:** Render auto-scaling activates
5. **Credential exposure:** Rotate keys, audit logs, notify users

### Response Process

```
Detection
  ↓ (Automated alert or report)
Triage
  ↓ (Assess severity, impact scope)
Containment
  ↓ (Suspend access, halt attack)
Investigation
  ↓ (Log analysis, root cause)
Resolution
  ↓ (Fix vulnerability, update systems)
Communication
  ↓ (Notify affected users)
Review
  ↓ (Post-incident analysis, process improvement)
```

---

## 13. School Pilot Requirements (Pre-Production)

Before launching a real school pilot:

1. **Legal Review:** Privacy policy and terms aligned with Indian law
2. **Data Protection:** Understand GDPR-like obligations under Information Technology Act
3. **Parental Consent:** Explicit consent mechanism for minors
4. **School Approval:** Principal and school board authorization
5. **Mentor Verification:** Enhanced background checks for first cohort
6. **Safety Training:** School coordinators trained on reporting and escalation
7. **Moderation Setup:** Dedicated person(s) for community moderation
8. **Incident Plan:** Procedures for handling safety concerns
9. **Data Audit:** Independent security review before pilot launch
10. **Insurance:** Consider liability coverage for educational mentorship platform

---

## 14. Security Checklist (Phase-wise)

### Phase 1-2 (Core)
- [ ] Secure password storage and hashing
- [ ] JWT token implementation
- [ ] Input validation on all endpoints
- [ ] CORS properly configured
- [ ] No secrets in code
- [ ] Rate limiting on auth endpoints
- [ ] Helmet security headers configured
- [ ] RLS policies on profiles table

### Phase 3-4 (Content)
- [ ] File upload validation and storage security
- [ ] Career content verification tracking
- [ ] No data fabrication audits
- [ ] Scholarship link verification

### Phase 5-6 (Mentorship)
- [ ] Mentor verification workflow
- [ ] In-platform messaging only (no direct contact)
- [ ] Message moderation queue
- [ ] Automated keyword filtering
- [ ] Student reporting and blocking
- [ ] Mentor suspension capability
- [ ] Parent notification on mentorship request

### Phase 7-8 (Advanced)
- [ ] School-level data isolation testing
- [ ] Guardian consent workflows
- [ ] Audit logs for all sensitive operations
- [ ] Data export and deletion functionality

### Phase 9 (Pre-Production)
- [ ] Full security review and penetration testing
- [ ] Privacy policy finalized
- [ ] Data retention procedures established
- [ ] Incident response plan documented
- [ ] School pilot legal requirements met
- [ ] Synthetic data only in Git
- [ ] All credentials rotated before production

---

**Last Updated:** Phase 0  
**Next Security Review:** Phase 2 completion (before mentorship features)
