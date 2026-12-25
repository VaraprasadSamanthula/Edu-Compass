# Edu Compass — Functional and Non-Functional Requirements

## 1. User Roles and Authorization Matrix

### 1.1 Guest
**Access:** Public, unauthenticated

**Permissions:**
- Browse landing page
- View public career information and categories
- Access educational resources library (selected free materials)
- Register as student, mentor, or coordinator
- View FAQ and help
- Access privacy and safety information

**Restrictions:**
- Cannot access personalized features
- Cannot create or join conversations
- Cannot access any private student data

### 1.2 Student (Class 8–12)
**Access:** Personal profile + school-scoped mentorship

**Permissions:**
- Create and manage personal profile (name, class, interests, school)
- Set language preferences (English/Telugu)
- Explore complete career database
- Take career assessment questionnaires (age-appropriate)
- Receive personalized career recommendations
- Create and track personalized career roadmaps
- Save and compare careers and institutions
- Discover and filter scholarships
- Browse educational institutions (government colleges, polytechnics, ITIs)
- Access learning resources
- Request mentorship from verified mentors
- Participate in approved mentorship relationships
- View mentor profiles and experience
- Access in-platform messaging with matched mentors (supervised)
- Schedule and attend mentorship sessions
- Provide feedback on mentorship
- Report inappropriate mentor behavior
- Block and report users
- Access dashboard with progress tracking
- Receive notifications (in-app)

**Restrictions:**
- Cannot directly message unmapped mentors
- Cannot discover or invite mentors not approved by platform
- Cannot change school or class after setup (requires school coordinator)
- Cannot access other students' private information
- Cannot participate in mentorship without verification

### 1.3 Mentor (Verified Professional)
**Access:** Verification required before full access

**Permissions (Post-Verification):**
- Create professional profile with qualifications, experience, specialization
- Set availability windows (day, time, duration)
- Receive mentorship requests from students
- Accept or decline mentorship requests
- Manage active mentee relationships
- Communicate with mentees through in-platform messaging
- Schedule sessions with mentees
- Document session outcomes and recommendations
- Share approved educational resources
- Provide career guidance and skill recommendations
- Report concerning student behavior or safeguarding issues
- Access mentee feedback and ratings

**Restrictions:**
- Must complete verification before accepting mentees
- Cannot access student email or contact information by default
- Cannot initiate contact; must be requested by student
- Cannot participate in mentorship without platform-generated request
- Cannot access other mentors' mentee lists
- Cannot modify or access other mentors' profiles

### 1.4 School Coordinator / Teacher
**Access:** School-level enrollment and monitoring

**Permissions:**
- Create and manage school profile (verified by admin)
- Enroll students from their school
- Monitor school-level student engagement and progress
- View aggregate (anonymized) student interest trends
- Coordinate career workshops and sessions
- Create school-specific announcements
- Track mentorship participation rates
- Escalate safety concerns to administrators
- Manage school coordinator team

**Restrictions:**
- Cannot access other schools' data
- Cannot view private student communications
- Cannot directly modify student profiles
- Cannot access sensitive assessment responses
- Cannot override guardian consent

### 1.5 Guardian / Parent
**Access:** Linked student + consent management

**Permissions:**
- Link to guardian-student relationship (verified by platform)
- View age-appropriate student career progress
- Receive notifications about mentorship requests and sessions
- Provide explicit consent for mentorship participation
- Access educational pathway information
- View affordability-aware guidance summaries
- Receive alerts about safety escalations

**Restrictions:**
- Cannot access student's private messages by default
- Cannot modify student profile
- Cannot approve/reject mentor matches without explicit student involvement
- Cannot access detailed assessment responses

### 1.6 Platform Administrator
**Access:** Full system (no technical limits, but explicit authorization required)

**Permissions:**
- Manage user roles and permissions
- Verify and approve mentors
- Manage school accounts
- Create and edit career content
- Manage scholarship and institution data
- Create and edit educational resources
- Review user reports and complaints
- Suspend or restrict user accounts
- Moderate or escalate safety concerns
- View system-level analytics (anonymized)
- Access audit logs
- Update content verification dates
- Manage system configuration

**Restrictions:**
- Must follow least-privilege principle
- Cannot directly modify student profiles without documented reason
- Cannot access guardian consent records for other purposes
- Cannot create service-role API access for general use

---

## 2. Functional Requirements by Module

### MODULE 1: Authentication and Onboarding

**AUTH-1:** Secure Registration
- Accept email, password, role selection (student/mentor/coordinator)
- Validate password strength (minimum 12 characters, complexity)
- Send verification email (with fallback for non-email users)
- Hash passwords using bcrypt (Supabase Auth handles)
- Prevent account enumeration in responses

**AUTH-2:** Role-Specific Onboarding
- **Student:** School selection → Class selection → Language preference → Profile completion
- **Mentor:** Professional details → Qualification upload → Specialization → Availability setup → Admin verification queue
- **Coordinator:** School verification → Coordinator role confirmation → Team setup

**AUTH-3:** Session Management
- Supabase JWT tokens with 1-hour expiry
- Refresh token rotation
- Secure cookie storage (HTTP-only, Secure flag)
- Logout invalidates session

**AUTH-4:** Password Recovery
- Email-based recovery link (30-minute expiry)
- Prevent token reuse
- Redirect to secure password reset form

**AUTH-5:** School-Linked Onboarding
- Plan: School-managed registration for students without personal emails
- Phase 2+: Coordinator provides enrollment codes
- Status: Deferred to Phase 2

---

### MODULE 2: Career Explorer

**CAREERS-1:** Career Database
- Minimum 50 verified career profiles covering:
  - Engineering & Technology
  - Medicine & Healthcare
  - Agriculture
  - Commerce & Finance
  - Government Services
  - Teaching & Research
  - Law & Judiciary
  - Arts & Humanities
  - Skilled Trades
  - ITI Pathways
  - Polytechnic Education
  - Defence Services
  - Entrepreneurship

**CAREERS-2:** Career Profile Contents
Each career must include:
- Overview and job description
- Educational qualifications (Class 10, Intermediate, Degree required)
- Eligibility criteria (age, subjects, medical requirements)
- Relevant subjects and core skills
- Multiple educational pathways (traditional, technical, alternate)
- Entrance examinations (if required)
- Approximate study duration
- Approximate total educational expenditure (with affordability note)
- Related institutions in Andhra Pradesh
- Career progression and opportunities
- Realistic earning information (sourced, dated, labeled as estimate)
- Official government sources
- Last verification date

**CAREERS-3:** No Content Fabrication
- Never invent eligibility, fees, examination dates, or opportunities
- Label all estimates and approximations clearly
- Include verification date for all sourced information
- Link to official sources

**CAREERS-4:** Career Search and Filters
- Full-text search by career name, keywords, field
- Filter by education level (Class 10 onwards, Intermediate, Degree)
- Filter by affordability (government, private, mixed)
- Filter by salary range (estimated)
- Filter by stream (Technical, Non-Technical, Both)
- Filter by location (Andhra Pradesh focus, expandable)

**CAREERS-5:** Career Comparison
- Compare up to 4 careers side-by-side
- Display key differences in eligibility, duration, cost, earning
- Highlight unique opportunities and challenges

**CAREERS-6:** Save and Track
- Save careers to personal favorites
- Track when careers were viewed or saved
- Create personal notes on careers

---

### MODULE 3: Career Assessment

**ASSESS-1:** Age-Appropriate Questionnaires
- Class 8-9: Interest discovery (10-15 questions)
- Class 10: Interest + subjects + practical constraints (20-25 questions)
- Class 11-12: Refined interests + skills + goals (25-30 questions)
- Personalized wording based on age and class

**ASSESS-2:** Assessment Dimensions
- Personal interests (STEM, creativity, helping others, business, etc.)
- Subject preferences (Math, Science, History, Languages, etc.)
- Practical skills (practical hands-on, digital, communication, etc.)
- Personal constraints (financial, location, family circumstances)
- Goals (income, job security, creativity, social impact, etc.)

**ASSESS-3:** Scoring and Recommendations
- Transparent, weighted scoring (show calculation logic)
- Multiple career recommendations (minimum 3, maximum 7)
- Explanation of why each career matches interests
- Identify skill gaps and improvement suggestions
- Never label students as incapable of careers

**ASSESS-4:** Assessment History
- Store past assessments
- Compare how interests evolve over time
- Allow retaking assessments (track changes)
- Show progression in preference clarity

**ASSESS-5:** Mandatory Disclaimer
- Recommendations are advisory, not prescriptive
- Never use "unfit" or limiting language
- Encourage exploration beyond top recommendations

---

### MODULE 4: Personalized Career Roadmap

**ROADMAP-1:** Roadmap Generation
- Based on: current class, interests, educational eligibility, financial constraints, location
- Create stage-by-stage pathway from current class to career

**ROADMAP-2:** Typical Roadmap Stages (Example)
- Current Status & Decision Points
- Class 10 Board Exam → Intermediate or Polytechnic or ITI choice
- Intermediate / Polytechnic / ITI completion → Entrance examinations
- Degree program selection → Entrance exam preparation
- Degree completion → Skill certification or employment
- Career Opportunities & Progression

**ROADMAP-3:** Roadmap Contents
- Prescribed stages with dates/timelines
- Alternative pathways at each stage
- Required subject and skill preparation
- Relevant entrance examinations with prep resources
- Scholarship opportunities at each stage
- Estimated costs and affordability strategies
- Milestones and progress checkpoints
- Student action items (enrollments, exams, applications)
- Resource recommendations

**ROADMAP-4:** Progress Tracking
- Mark stages as "planned," "in-progress," "completed"
- Automatic milestone reminders
- Student-updated completion status
- Track divergence from original roadmap

**ROADMAP-5:** Affordability Integration
- Highlight government college options at each stage
- Identify scholarship opportunities
- Compare cost of different pathways
- Suggest lower-cost alternatives without dismissing preferred routes

---

### MODULE 5: Affordability-Aware Guidance

**AFFORD-1:** Cost Information
- Approximate tuition fees for different program types
- Government vs. private institution cost comparison
- Hostel and travel expense estimates
- Total "cost of education" for different pathways
- Scholarship coverage possibilities

**AFFORD-2:** Affordability Guidance
- Identify low-cost pathways to same career
- Recommend government colleges and ITIs when available
- Prioritize scholarships and fee-waiver opportunities
- Explain credit and education loans where applicable
- Avoid excluding careers solely based on cost

**AFFORD-3:** Data Sources
- Verified government college fee structures (AP state data)
- ITI fee information (government and recognized)
- Scholarship eligibility and award amounts
- Realistic market salary data

**AFFORD-4:** Transparency
- Clearly label estimates vs. verified fees
- Show data source and last update date
- Acknowledge regional and program variation
- Recommend students verify current fees directly

**AFFORD-5:** No Unnecessary Financial Profiling
- Do not collect detailed family income
- Do not categorize students by socioeconomic status
- Use general "affordability preferences" (no cost, low cost, any cost)

---

### MODULE 6: Scholarship and Opportunity Finder

**SCHOLAR-1:** Scholarship Database
- Minimum 100 government scholarships (central and state-level)
- Ministry of Education schemes
- State government scholarships (Andhra Pradesh)
- Institution-specific scholarships
- Merit-based and need-based schemes

**SCHOLAR-2:** Scholarship Profile
- Eligibility criteria (class, caste, income, marks, etc.)
- Application requirements and documents
- Award amount and benefits
- Application deadline (dynamic, updated annually)
- Application process and official link
- Contact information and helpline
- Last verification date

**SCHOLAR-3:** Search and Filters
- Filter by eligibility (class, caste, gender, merit/need-based)
- Filter by award amount
- Filter by education level
- Filter by institution type
- Full-text search

**SCHOLAR-4:** Application Tracking
- Save interesting scholarships
- Create personal application checklist per scholarship
- Track application status (not started, in progress, submitted)
- Deadline reminders (1 month, 2 weeks, 1 week before)
- Document uploaded date and verification status

**SCHOLAR-5:** Verified Sources
- Use only official government sources and verified portals
- Never link to fraudulent scholarship scams
- Include cautionary information about scam prevention

---

### MODULE 7: Institution Explorer

**INST-1:** Institution Database
Focus on Andhra Pradesh; expandable to India:
- Government colleges (Intermediate and Degree)
- Private colleges (verified)
- Central universities
- State universities
- Polytechnics (government and private)
- ITIs (government and recognized)
- Vocational education centers

**INST-2:** Institution Profile
- Name, location, type (government/private)
- Courses offered with eligibility
- Faculty information
- Infrastructure and facilities
- Admission process and cutoff information
- Fee structure (government and private)
- Scholarship information
- Hostel facilities
- Placement information
- Official website and contact

**INST-3:** Filters and Search
- Filter by institution type
- Filter by district/location
- Filter by courses offered
- Filter by affiliation (university, board)
- Filter by fee range
- Comparison tool (up to 4 institutions)

**INST-4:** Admission Information
- Entrance examination requirements
- Eligibility criteria
- Cutoff marks (previous years)
- Application schedule
- Counselling process (if applicable)
- Document requirements

**INST-5:** No Paid APIs Required
- Begin with admin-managed, curated data
- Plan web scraping (with permission) if needed later
- Do not depend on paid institution directory APIs

---

### MODULE 8: Mentor Discovery and Matching

**MENTOR-1:** Mentor Approval Workflow
- Professional background and credentials required
- Admin verification of experience claims
- Approval before mentee assignment
- Annual renewal process

**MENTOR-2:** Mentor Profile
- Professional experience and years in field
- Specializations (1-3 career fields)
- Qualifications and certifications
- Language preferences (English, Telugu, both)
- Availability (time zones, hours per week, session duration)
- Previous mentorship background
- Photo (optional, verified)
- Bio and mentoring philosophy

**MENTOR-3:** Government School Alumni Priority
- Flag and highlight government school alumni mentors
- Special onboarding for alumni creating profiles
- Alumni success story sharing

**MENTOR-4:** Matching Algorithm
- Transparent, explainable scoring:
  - Career interest alignment (40%)
  - Availability match (30%)
  - Language preference (20%)
  - Mentor experience level (10%)
- Multiple recommendations (minimum 3)
- Show why each mentor was matched

**MENTOR-5:** Mentorship Lifecycle
- Student initiates request to matched mentor
- Mentor reviews and accepts/declines
- Explicit assignment upon acceptance
- Student can track active mentorships
- Mentor can close mentorship with reason

**MENTOR-6:** Contact Information Protection
- Never expose mentor personal email or phone by default
- In-platform messaging only unless explicitly authorized
- Students cannot add mentors' personal contacts without mentor consent

---

### MODULE 9: Mentorship Communication

**MSG-1:** In-Platform Messaging
- Authorized conversation channels (student ↔ matched mentor only)
- Read status indicators
- Conversation history visible to both parties
- Block and report functionality
- Message moderation queue (automated + manual if needed)

**MSG-2:** Session Management
- Student and mentor jointly schedule sessions
- Sessions have defined start/end times
- Reminder notifications 24 hours before
- Session outcome recording (topics discussed, resources shared, next steps)
- Post-session feedback (1-5 stars, comment, specific feedback areas)

**MSG-3:** Authorized Resource Sharing
- Permitted file types: PDF, images (jpg, png)
- Maximum file size: 10 MB per file, 50 MB per conversation
- Mentor can share educational articles and resource links
- Students can share work samples or questions (within limits)
- File retention: until mentorship ends or 2 years, whichever is shorter

**MSG-4:** Appropriate Communication Supervision
- Messages between adults and minors subject to flagging (automated review for concerning patterns)
- Report workflow for inappropriate contact
- Mentor conduct standards documented in terms
- Students can block mentor; termination and admin escalation

**MSG-5:** Realtime Notifications
- In-app notifications for new messages (default)
- Optional browser push notifications (standards-based, free)
- No SMS or WhatsApp required

**MSG-6:** Moderation
- Automated keyword filtering for concerning phrases
- Manual review workflow for flagged conversations
- Clear escalation path to administrators
- Mentor suspension capability for violations

---

### MODULE 10: Educational Resource Library

**RES-1:** Resource Categories
- Career guides and explorations
- Entrance examination guides and study materials
- Free online courses (Coursera, edX, etc.)
- Skill development resources
- Government education resources
- YouTube educational channels (curated)
- Textbook repositories and study materials
- Language learning resources (English, Telugu)

**RES-2:** Resource Content
- Title and description
- Subject and category tags
- Target age/class
- Language (English, Telugu, or both)
- Format (article, video, course, PDF, etc.)
- Official source link or attribution
- Brief accessibility notes (captions, etc.)
- Verification date

**RES-3:** Search and Filters
- Full-text search
- Filter by subject/career area
- Filter by age/class
- Filter by format
- Filter by language

**RES-4:** Bookmarking and Progress
- Students can save resources
- Track completion status (not started, in progress, completed)
- Personal notes on resources
- Share resources with mentors

**RES-5:** Legal and Attributed
- Link to legal, free resources (no piracy)
- Include proper attribution and source
- Respect copyright; never unnecessarily copy full content
- Document official sources only

---

### MODULE 11: Career Knowledge Assistant

**KNOW-1:** Phase 1 Implementation (Rule-Based)
- Verified career knowledge base (FAQ database)
- PostgreSQL full-text search
- Frequently asked questions by category (eligibility, fees, careers, etc.)
- Rule-based recommendations: "If career interest in Engineering, suggest Math-heavy subjects"
- Source-grounded answers with citations

**KNOW-2:** Future Implementation (Optional Local AI)
- Local Ollama model experimentation (not cloud AI)
- pgvector for semantic retrieval if warranted
- Retrieval-augmented generation with verified knowledge base
- Multilingual assistance (English/Telugu)

**KNOW-3:** Mandatory Constraints**
- Never transmit student records to external AI providers
- Do not invent educational facts
- Label all AI-generated suggestions as "suggestions" not authoritative guidance
- Do not claim rule-based outputs are generative AI

**KNOW-4:** Assistant Interface
- Chat-like interface for student questions
- Sample questions provided
- Clear "ask mentor" escalation if answer insufficient
- Feedback on answer usefulness

---

### MODULE 12: School Alumni Network

**ALUMNI-1:** Alumni Identification
- Students can mark themselves as "willing to mentor after graduation"
- Graduated students maintain alumni status after confirmed period (2+ years post-completion)
- School affiliation verified for alumni

**ALUMNI-2:** Alumni Mentor Profiles
- Special "alumni mentor" badge
- Display school and graduation year
- Educational journey narrative (brief)
- Current career and progression
- Lessons learned during Class 10/12 decisions

**ALUMNI-3:** Alumni Success Stories
- Collect short narratives (100-500 words)
- Student wrote up own pathway
- Challenges faced and solutions
- Current outcome
- Advice for current students

**ALUMNI-4:** Alumni Engagement
- School-organized alumni workshops (optional)
- Networking between alumni and current students
- Mentorship preference for alumni interested in their school's students

---

### MODULE 13: Progress and Analytics

**PROG-1:** Student Progress Dashboard
- Careers explored (count, saved)
- Assessments completed and results
- Roadmap stages and completion percentage
- Scholarships tracked and applications submitted
- Mentorship sessions attended
- Resources completed
- Overall engagement score (optional gamification)

**PROG-2:** Mentor Progress Dashboard
- Active mentees (count)
- Sessions completed and scheduled
- Feedback average rating
- Hours mentored
- Specialized areas covered

**PROG-3:** School and Administrator Analytics
- Total students registered
- Student class distribution
- Career interest distribution (top 10)
- Mentorship participation rate
- Average mentor matches per student
- Scholarship applications submitted
- Resource usage analytics
- Engagement trend (month-over-month)

**PROG-4:** Data Minimization
- No unnecessary tracking or surveillance
- Aggregate analytics only for dashboards
- Personal tracking limited to student's own progress
- No session recording by default

---

### MODULE 14: Notifications and Reminders

**NOTIF-1:** In-App Notifications (Primary)
- Mentorship requests and acceptances
- Upcoming scheduled sessions (24 hours, 1 hour)
- Scholarship application deadlines (30 days, 7 days, 1 day before)
- Roadmap milestones (on completion)
- New resource recommendations
- School announcements
- Safety escalations (if applicable)

**NOTIF-2:** Optional Browser Push Notifications
- Using standards-based Web Push API (free, no SMS)
- Opt-in per student
- Same categories as in-app
- Do not require paid Firebase Cloud Messaging or similar

**NOTIF-3:** Guardian Notifications
- Mentorship request received (action needed)
- Upcoming session scheduled
- Safety escalations
- Student consent status changes

**NOTIF-4:** Mentor Notifications
- Mentorship request from student
- Session reminders
- Student feedback received

---

### MODULE 15: Administration and Moderation

**ADMIN-1:** Role and Approval Management
- Create and assign roles (student, mentor, coordinator, admin)
- Revoke roles with clear reason
- Mentor approval/rejection workflow
- Appeal process for rejected mentors

**ADMIN-2:** Mentor Verification
- Document upload: qualifications, experience proof
- Background verification checks (manual review)
- Annual renewal process
- Suspension for misconduct

**ADMIN-3:** Career Content Management
- Create, edit, delete careers
- Track content author and modification date
- Verification date updates
- Publish/unpublish careers
- Bulk import from CSV (future)

**ADMIN-4:** Scholarship Management
- Add, update, delete scholarships
- Deadline management and automation
- Verification history
- Link management to official sources

**ADMIN-5:** Institution Management
- Add institutions with full profile
- Link programs and courses
- Update fee structures and admission info
- Verification and audit trail

**ADMIN-6:** Resource Management
- Add, categorize, and remove resources
- Verify links and content appropriateness
- Flag problematic resources for review

**ADMIN-7:** User Report Review
- Dashboard of user-submitted reports
- Categorization: inappropriate contact, harassment, scam, false info
- Investigation workflow
- Action: warning, suspension, permanent ban
- Documented reasoning

**ADMIN-8:** Moderation
- Review flagged conversations
- Escalation and decision logging
- Communication to affected parties

**ADMIN-9:** Audit Logs
- Login attempts (failed and successful)
- Role changes
- Sensitive data access
- Content modifications
- Administrative actions
- Moderation decisions
- 1-year retention minimum

---

## 3. Non-Functional Requirements

### SECURITY
- Secure credential storage (Supabase Auth, bcrypt)
- Server-side authorization
- Database Row Level Security
- Input validation and sanitization
- SQL injection prevention
- XSS prevention
- CSRF protection
- Secure headers (Helmet)
- Rate limiting on auth endpoints
- Encrypted communications (HTTPS)
- No sensitive data in logs
- Annual security review

### PERFORMANCE
- Page load < 3 seconds (on 3G network)
- API response < 1 second (p95)
- Pagination on all large datasets (default 20 items)
- Lazy loading for images and routes
- Database indexing on common queries
- Optimized bundle size < 200 KB (gzipped)
- Minimal external requests
- Graceful degradation if integrations fail

### ACCESSIBILITY
- WCAG 2.2 AA target (not guaranteed compliance without expert review)
- Semantic HTML
- Keyboard navigation throughout
- Visible focus states
- Screen-reader compatibility
- Readable text (16px minimum, 1.5x line height)
- 4.5:1 color contrast for normal text
- Touch-friendly controls (48px minimum)
- Reduced motion support
- Form validation feedback

### RELIABILITY
- 99.5% uptime target (monitored)
- Graceful failure of optional features
- Safe caching of public educational content only
- No caching of user data or conversations
- Automatic retry on transient API failures
- Clear error messages to users
- Fallback UI for integration failures

### SCALABILITY
- Pagination to prevent N+1 queries
- Database indexes on filters and foreign keys
- Connection pooling on backend
- Asset CDN delivery (Supabase storage)
- Horizontal scaling via multiple Render instances (future)
- Load testing at 1000 concurrent users (Phase 9)

### PRIVACY AND DATA PROTECTION
- Minimal data collection (principle of necessity)
- Data retention policy: Student data deleted 3 years post-account-closure
- No third-party user tracking (Google Analytics optional, anonymized)
- GDPR-aware privacy policy
- Student consent for data processing
- Parent/guardian consent for minors
- Right to request data export
- Right to request deletion

### MULTILINGUAL
- English and Telugu language options
- Human-reviewed translations (not machine translation)
- Right-to-left readiness for future language expansion
- Currency and date format localization
- Translated errors and notifications

### MOBILE-FIRST
- Responsive design for 320px to 2560px screens
- Touch-optimized interface
- Minimal data download
- Offline-suitable public resources
- Private data always requires authentication and connection
- Fast load on 3G networks

### OFFLINE CAPABILITY
- Offline public content (careers, resources, institution info)
- Using Workbox PWA caching strategy
- Manifest for installable PWA
- Service worker for background sync (future)
- Local student data only cached with explicit opt-in and encryption

---

## 4. Acceptance Criteria Template

Each phase defines specific acceptance criteria.

**Example (Phase 2 Authentication):**
- ✅ Email/password registration works with validation
- ✅ Email verification required before login
- ✅ Secure password reset flow tested
- ✅ Student onboarding collects school and class
- ✅ Mentor verification workflow prevents unverified access
- ✅ Role-based access tested and enforced
- ✅ Database RLS policies validate school-level isolation
- ✅ No sensitive data in logs or responses
- ✅ Rate limiting on auth endpoints prevents brute force
- ✅ All changes tested and no regressions

---

**Last Updated:** Phase 0  
**Next Review:** Phase 1 implementation
