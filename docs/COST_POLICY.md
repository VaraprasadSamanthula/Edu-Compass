# Edu Compass — Zero-Cost Policy and Free-Tier Strategy

## 1. Mandatory Zero-Cost Requirement

**Core Constraint:** INR 0 development budget. The entire application, including development and operation, must remain free.

**Permitted Actions:**
- Use free tiers of commercial services
- Contribute open-source projects
- Develop original code
- Use MIT/Apache-licensed libraries
- Self-host development tools locally

**Prohibited Actions:**
- Create paid cloud resources
- Upgrade any service plan to premium
- Add payment methods to any service
- Enable automatic billable upgrades
- Purchase subscriptions or licenses
- Purchase custom domains
- Depend on temporary trial periods
- Use paid APIs or services
- Create multiple paid services to avoid limits

---

## 2. Approved Free Services

### Supabase Free Plan

**URL:** https://supabase.com

**What's Included:**
- PostgreSQL database (500 MB limit)
- 1 GB file storage
- 50,000 Monthly Active Users (MAU) for auth
- Supabase Realtime (WebSocket connections)
- API rate limit: Reasonable free tier
- SSL certificate (included)

**Known Limitations:**
- May pause after 7 days of insufficient activity
- No automatic backups (manual export required)
- Read replicas not available
- Limited connection count
- Database resumes on next request (cold start ~30 sec)
- Default email provider restricted to project team members only
- Public email delivery not supported by default
- Real student data must never be used without proper safeguarding setup

**Management Strategy:**
- Monitor active user count
- Keep database usage under 500 MB via pagination and cleanup
- Keep file storage under 1 GB via storage policies
- Regular manual backups before critical milestones
- Expect inactivity pauses in development; not production-ready

**Fallback:** Railway.app or Fly.io free tier if Supabase becomes unavailable

### Render Free Web Service

**URL:** https://render.com

**What's Included:**
- 1 free web service per account
- 750 instance-hours per month per workspace
- 100 GB/month bandwidth
- Automatic HTTPS with Let's Encrypt
- GitHub integration for auto-deploy
- Free .onrender.com subdomain

**Known Limitations:**
- Services sleep after 15 minutes of inactivity
- Cold starts: ~30 seconds on first request after sleep
- Shared CPU (not guaranteed resources)
- Local filesystem is ephemeral (data not persistent)
- Build timeout: 30 minutes
- No automatic backups

**Management Strategy:**
- Use cold starts as acceptable (expected UX on free tier)
- Store all persistent data in Supabase, not local files
- Implement graceful database unavailability handling
- Keep application size under build limits
- Plan for service sleep/wake cycles

**Fallback:** Fly.io free tier ($3/month minimum commitment) or Railway.app

### GitHub Free Plan

**What's Included:**
- Unlimited public and private repositories
- GitHub Actions: 2,000 free minutes/month per account
- Branch protection and code review
- Issue tracking and project boards
- Wiki documentation

**Management Strategy:**
- Keep CI/CD workflows efficient (lint + unit tests only on Phase 0-1)
- Full test suite runs on PR, not every commit
- Monthly CI/CD budget: 2,000 minutes ÷ 30 days ≈ 66 minutes/day

### Git and Version Control

**Tools:**
- Git (free, open-source)
- GitHub Desktop or command-line Git
- GitHub web interface

**Cost:** Free

---

## 3. Technology Choices for Zero Cost

### No Paid APIs

**Prohibited:**
- Google Maps (paid)
- Stripe (payment processing)
- Twilio SMS (paid)
- SendGrid (email, some tiers paid)
- Firebase paid tier
- AWS beyond free tier
- Azure beyond free tier

**Approved Alternatives:**
- PostgreSQL full-text search (instead of Elasticsearch)
- Local Ollama for ML experimentation (instead of OpenAI API)
- Supabase Realtime (instead of paid real-time backends)
- Institution data management (curated, not API-driven)

### Local Development Tools

**Free Tools:**
- VS Code (free, open-source)
- Node.js (free, open-source)
- PostgreSQL local instance (free, for testing only)
- npm (free package manager)
- Postman free (API testing)
- Figma free tier (design mockups)
- Mermaid (free diagrams)

**Cost:** Free

### Email Service

**Development/Testing:**
- Mock email (logs to console, no sending)
- Supabase Auth email restricted to project team members (testing only)
- Local SMTP simulator or school-provided email

**Production Requirements (Phase 9+):**
- School-managed email system (coordinate with school partner)
- Verified free SMTP provider (requires evaluation for reliability)
- Alternative: Defer public email functionality until confirmed

**Current Status:** Public email not confirmed for free tier; plan alternative before Phase 9

### File Storage

**Solution:** Supabase Storage (included in free plan)

**Limits:**
- 1 GB total storage
- Managed via storage policies
- Signed URLs for secure access
- File size limits: 10 MB per file

**Management:**
- Delete old test uploads
- Compress images
- Remove old mentorship attachments (2-year retention)
- Monitor usage dashboard

### Real-Time Messaging

**Solution:** Supabase Realtime (included in free plan)

**Included:**
- WebSocket connections
- Channel subscriptions
- Presence tracking (optional)
- Realtime filters (via RLS)

**Cost:** Free (within reasonable usage limits)

---

## 4. Free-Tier Usage and Optimization

### Database Size Management

**Current Plan:** 500 MB

**Optimization Strategies:**
1. **Pagination:** All queries limit to 20-50 items
2. **Indexes:** Strategic indexing on common filters
3. **Archival:** Move old user data to export (not delete, preserve)
4. **Compression:** Store compressed resources and decompress on retrieval

**Monitoring:**
```sql
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
FROM pg_tables
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

**Growth Projections:**
- 100 students × 50 KB per profile ≈ 5 MB
- 1,000 careers × 20 KB per profile ≈ 20 MB
- 500 scholarships × 5 KB ≈ 2.5 MB
- 1,000 messages × 2 KB ≈ 2 MB
- **Conservative estimate:** 50 MB for initial launch
- **Remaining buffer:** 450 MB for growth through Phase 9

### File Storage Management

**Current Plan:** 1 GB

**Usage Estimates:**
- 100 mentor profile pictures × 500 KB ≈ 50 MB
- 500 career guides (PDF) × 2 MB ≈ 1 GB
- **Challenge:** PDFs consume significant space

**Strategy:**
- Link to external free resources (not host)
- Store only small assets (images, icons)
- Compress PDFs via tools before upload
- Implement file size validation

### Monthly Active Users (MAU)

**Current Plan:** 50,000 MAU for Supabase Auth

**Growth:**
- Phase 1-3: Testing (50-100 test accounts)
- Phase 4-6: Beta pilot (1 school, ~500 students)
- Phase 7-9: Expanded pilot (3-5 schools, ~5,000 students)

**50,000 MAU Cushion:** Easily accommodates growth through Phase 9 without upgrade

### Bandwidth Management

**Render:** 100 GB/month

**Estimates:**
- Frontend build: 2 MB (gzipped)
- Average API response: 50 KB per request
- 1,000 requests/day × 50 KB ≈ 50 MB/day
- Monthly: 50 MB/day × 30 ≈ 1.5 GB/month

**100 GB Buffer:** Comfortable for Phase 0-9

### CI/CD Pipeline Efficiency

**GitHub Actions:** 2,000 minutes/month

**Workflow Optimization:**
1. Skip full test suite on non-PR commits
2. Run only linting and type-checking on push
3. Full test suite on PR only
4. Parallel job execution
5. Cache dependencies

**Estimated Usage:**
- Lint: 2 minutes per run
- Build: 5 minutes per run
- Tests: 10 minutes per run
- Average CI run: ~15 minutes
- Assume 4 CI runs per day during active development

**Monthly:** 4 runs/day × 15 min × 20 development days ≈ 1,200 minutes/month

**Buffer:** 800 minutes remaining for increased activity

---

## 5. Prohibited Paid Resources

### Services NOT to Use

| Service | Why Not | Approved Free Alternative |
|---------|---------|---------------------------|
| Google Maps API | Paid after quota | Manual institution locations, Leaflet.js |
| Stripe | Payment fees | No payments required (free education) |
| SendGrid | Paid tier | Supabase Auth email or school SMTP |
| Twilio SMS | Expensive | In-app notifications only |
| Firebase Hosting | Free tier small | Render (larger free tier) |
| AWS RDS | Paid after trial | Supabase PostgreSQL |
| New Relic | Paid monitoring | Simple logging to console/database |
| DataDog | Paid APM | Custom metrics in backend |
| Auth0 | Paid tier | Supabase Auth (included) |
| Vercel Pro | Premium | Render free tier |

---

## 6. Fallback Strategies

### If Supabase Becomes Unavailable

1. **Immediate:** Pause new feature development
2. **Short-term:** Migrate to Railway.app or Fly.io
3. **Process:** Export data via Supabase CLI before migration
4. **Redeployment:** Update connection strings, re-deploy on new service
5. **Impact:** ~2-4 hours downtime, significant Kiro credit cost

**Prevention:** Keep regular manual backups

### If Render Service Availability Decreases

1. **Fallback:** Railway.app ($5/month) or Fly.io
2. **Cost Impact:** No longer zero-cost (but acceptable if necessary)
3. **Prevention:** Keep application deployable on other platforms
4. **Build Verification:** Ensure local dev setup works for quick redeploy

### If Free Tier Quotas Are Exceeded

1. **Action:** Do NOT upgrade to paid tier automatically
2. **Options:**
   - Implement stricter usage controls
   - Defer features to Phase 10+
   - Seek open-source self-hosted alternatives
   - Pause new user registrations temporarily
   - Optimize existing queries and storage

---

## 7. No Deceptive Cost Workarounds

**Prohibited:**
- Creating multiple free accounts to avoid limits
- Using trial periods repeatedly
- Keeping "dummy" services alive to bypass inactivity pauses
- Falsely claiming unlimited free operation
- Hiding costs by routing through unofficial channels

**Permitted:**
- Using free tiers honestly within their limits
- Explaining limitations transparently to users
- Deferring features that exceed free-tier capacity
- Seeking grant funding for legitimate expansion (future)

---

## 8. Cost Transparency

### What is Actually Free

- Application development (Kiro credit cost separate from operational cost)
- Hosting (Render free tier)
- Database (Supabase free tier)
- File storage (Supabase Storage free)
- Authentication (Supabase Auth free)
- Version control (GitHub free)
- CI/CD pipelines (GitHub Actions free tier)
- Real-time messaging (Supabase Realtime free)
- Code editor and tools (free and open-source)

### What is NOT Free

- Initial Kiro development time (separate account budget)
- Developer time (donated/academic)
- School engagement and pilot coordination (time cost)
- Future custom domain (if purchased, not required)
- Email delivery at scale (future phase, may require paid provider or grant)

---

## 9. Scaling Strategy Beyond Free Tier

### If Project Grows Beyond Free-Tier Capacity

**Trigger Points:**
- Database exceeds 400 MB (of 500 MB limit)
- Storage exceeds 900 MB (of 1 GB limit)
- Monthly active users exceed 40,000 (of 50,000 limit)
- CI/CD usage exceeds 1,500 minutes/month (of 2,000)

**Response Options:**

1. **Optimize Current Usage** (preferred)
   - Better indexing
   - Query optimization
   - Remove unused data
   - Compress resources

2. **Defer Features**
   - Move lower-priority features to Phase 10+
   - Focus on core student journey
   - Remove optional content

3. **Seek Sponsorship**
   - Apply for educational grants
   - Approach NGOs supporting education
   - Government education department partnership
   - Corporate CSR funding

4. **Sustainable Low-Cost Model**
   - Supabase paid: $25/month (100 GB database)
   - Render paid: $12/month (dedicated instance)
   - Total: ~$37/month (₹3,000)
   - Seek small sponsorship to cover

5. **Self-Hosting** (Phase 10+)
   - Community server infrastructure
   - University/NGO hosting
   - Requires devops expertise

---

## 10. Cost Monitoring and Reporting

### Monthly Cost Review

Create a tracking document:

```markdown
## Cost Tracking - [Month/Year]

### Services Used
- Supabase: Free tier
- Render: Free tier
- GitHub: Free tier
- Developer tools: Free/open-source

### Resource Usage
- Database: XX MB / 500 MB
- Storage: XX MB / 1 GB
- Bandwidth: XX GB / 100 GB
- CI/CD: XX min / 2000 min
- MAU: XX / 50,000

### Status
✅ Within free tier limits
⚠️ Approaching limit on [service]
❌ Would exceed limits if [scenario]

### Optimizations Made
- [Optimization 1]
- [Optimization 2]

### Next Month Forecast
- Projected database size
- Expected user growth
- Potential upgrades needed
```

---

## 11. Communication about Limitations

### For Students and Mentors

Be transparent:

> "Edu Compass is built on 100% free educational infrastructure. This means:
> - The platform may pause during inactive periods (resumes on next use)
> - New features may take time to develop
> - Your data is securely stored and never sold
>
> No ads, no paid tiers, no upsells. We're committed to free education."

### For School Partners

Confirm:

> "Edu Compass operates entirely on free-tier services. There are no licensing fees, subscription costs, or hidden charges for schools or students. We use industry-standard free services (Supabase, Render, GitHub) that are subject to free-tier limitations. We monitor resource usage carefully to ensure the platform remains reliable for your students."

---

## 12. Phase-Wise Cost Tracking

| Phase | Estimated Monthly Cost | Storage Used | Active Users | Status |
|-------|------------------------|--------------|--------------|--------|
| 0 | ₹0 | 0 MB | 0 | Planning |
| 1 | ₹0 | 10 MB | 10 | Dev setup |
| 2 | ₹0 | 20 MB | 50 | Auth testing |
| 3 | ₹0 | 50 MB | 100 | Career data |
| 4 | ₹0 | 80 MB | 200 | Scholarships |
| 5 | ₹0 | 100 MB | 500 | Mentorship |
| 6 | ₹0 | 150 MB | 1,000 | Messaging |
| 7 | ₹0 | 200 MB | 2,000 | Analytics |
| 8 | ₹0 | 250 MB | 3,000 | AI features |
| 9 | ₹0 | 300 MB | 5,000 | Production ready |

**Note:** If growth exceeds projections, evaluate optimization or modest paid tier (not planned).

---

**Last Updated:** Phase 0  
**Next Review:** Phase 1 (after scaffolding)
