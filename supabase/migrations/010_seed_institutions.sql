-- Phase 4: Seed sample institutions and scholarships
-- Minimal data for MVP; actual data would be much larger

-- First, ensure institution types exist
INSERT INTO institution_types (name, description, display_order) VALUES
  ('engineering_college', 'Government and private engineering colleges', 1),
  ('iti', 'Industrial Training Institutes (ITI)', 2),
  ('polytechnic', 'Government polytechnics and diploma institutes', 3),
  ('university', 'Universities and higher education institutions', 4)
ON CONFLICT (name) DO NOTHING;

-- Sample institutions (AP-focused)
INSERT INTO institutions (name, slug, institution_type_id, affiliation, city, district, address, phone, email, website_url, is_government, programs, average_fees, is_published) 
SELECT 
  'Jawaharlal Nehru Technological University (JNTU)',
  'jntu-hyderabad',
  (SELECT id FROM institution_types WHERE name = 'university'),
  'Autonomous',
  'Hyderabad',
  'Ranga Reddy',
  'JNTU Campus, Kukatpally, Hyderabad',
  '+91-40-2301 6000',
  'info@jntu.ac.in',
  'https://www.jntu.ac.in',
  TRUE,
  'B.Tech,M.Tech,B.Pharmacy,M.Pharmacy',
  0,
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM institutions WHERE slug = 'jntu-hyderabad');

INSERT INTO institutions (name, slug, institution_type_id, affiliation, city, district, address, phone, email, website_url, is_government, programs, average_fees, is_published)
SELECT
  'Andhra Pradesh National Law University',
  'apnlu-vijayawada',
  (SELECT id FROM institution_types WHERE name = 'university'),
  'State University',
  'Vijayawada',
  'Krishna',
  'Ramnathpuram, Vijayawada',
  '+91-866-2524000',
  'info@apnlu.ac.in',
  'https://apnlu.ac.in',
  TRUE,
  'B.A. LL.B,LL.M',
  0,
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM institutions WHERE slug = 'apnlu-vijayawada');

INSERT INTO institutions (name, slug, institution_type_id, affiliation, city, district, address, phone, email, website_url, is_government, programs, average_fees, is_published)
SELECT
  'Government Polytechnic for Women, Hyderabad',
  'poly-women-hyderabad',
  (SELECT id FROM institution_types WHERE name = 'polytechnic'),
  'SBTET AP',
  'Hyderabad',
  'Ranga Reddy',
  'Basheerbagh, Hyderabad',
  '+91-40-2321 5000',
  'info@gpwh.ac.in',
  'https://gpwh.ac.in',
  TRUE,
  'Diploma in EEE, ECE, CSE, Mechanical',
  0,
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM institutions WHERE slug = 'poly-women-hyderabad');

INSERT INTO institutions (name, slug, institution_type_id, affiliation, city, district, address, phone, email, website_url, is_government, programs, average_fees, is_published)
SELECT
  'Government ITI Hyderabad',
  'iti-hyderabad',
  (SELECT id FROM institution_types WHERE name = 'iti'),
  'DGE&T',
  'Hyderabad',
  'Ranga Reddy',
  'Jangaon Road, Hyderabad',
  '+91-40-2318 5000',
  'info@itihyderabad.ac.in',
  'https://itihyderabad.gov.in',
  TRUE,
  'Electrician, Fitter, Mechanic, Welder, Plumber',
  0,
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM institutions WHERE slug = 'iti-hyderabad');

-- Sample scholarship providers
INSERT INTO scholarship_providers (name, description, website_url, contact_email) VALUES
  ('Ministry of Education (Government of India)', 'National scholarships and fellowships', 'https://www.scholarships.gov.in', 'info@scholarships.gov.in'),
  ('Andhra Pradesh State Government', 'State-level scholarships for AP residents', 'https://apportal.ap.gov.in', 'scholarships@ap.gov.in'),
  ('INSPIRE (DST)', 'Innovation in Science Pursuit for Inspired Research', 'https://www.inspire.gov.in', 'inspire@dst.gov.in'),
  ('National Student Loan Fund', 'Educational loan assistance', 'https://www.nslm.gov.in', 'help@nslm.gov.in')
ON CONFLICT (name) DO NOTHING;

-- Sample scholarships
INSERT INTO scholarships (name, slug, provider_id, description, scholarship_type, applicable_education_levels, applicable_states, applicable_categories, applicable_gender, award_amount, award_type, is_active)
SELECT
  'Prime Minister Scholarship Scheme (PMSS)',
  'pmss-scholarship',
  (SELECT id FROM scholarship_providers WHERE name = 'Ministry of Education (Government of India)'),
  'National scholarship for wards of armed forces personnel',
  'merit',
  'ug,pg',
  'all_india',
  'general,obc,sc,st',
  'any',
  12000,
  'stipend',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM scholarships WHERE slug = 'pmss-scholarship');

INSERT INTO scholarships (name, slug, provider_id, description, scholarship_type, applicable_education_levels, applicable_states, applicable_categories, applicable_gender, award_amount, award_type, is_active)
SELECT
  'AP Merit Scholarships - Intermediate',
  'ap-merit-intermediate',
  (SELECT id FROM scholarship_providers WHERE name = 'Andhra Pradesh State Government'),
  'Merit-based scholarships for intermediate pass students in AP',
  'merit',
  'ug',
  'Andhra Pradesh',
  'general,obc,sc,st',
  'any',
  15000,
  'partial_tuition',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM scholarships WHERE slug = 'ap-merit-intermediate');

INSERT INTO scholarships (name, slug, provider_id, description, scholarship_type, applicable_education_levels, applicable_states, applicable_categories, applicable_gender, award_amount, award_type, is_active)
SELECT
  'INSPIRE Scholarship for Higher Education',
  'inspire-higher-ed',
  (SELECT id FROM scholarship_providers WHERE name = 'INSPIRE (DST)'),
  'For students pursuing research and science degrees',
  'subject',
  'ug,pg',
  'all_india',
  'general,obc,sc,st',
  'any',
  80000,
  'full_tuition',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM scholarships WHERE slug = 'inspire-higher-ed');

INSERT INTO scholarships (name, slug, provider_id, description, scholarship_type, applicable_education_levels, applicable_states, applicable_categories, applicable_gender, award_amount, award_type, is_active)
SELECT
  'Central Sector Scholarship for Girls',
  'csr-girls-scholarship',
  (SELECT id FROM scholarship_providers WHERE name = 'Ministry of Education (Government of India)'),
  'For girls pursuing UG and PG studies',
  'women',
  'ug,pg',
  'all_india',
  'general,obc,sc,st',
  'female',
  25000,
  'stipend',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM scholarships WHERE slug = 'csr-girls-scholarship');

-- Note: These are minimal seed records for MVP demonstration
-- Production data would include:
-- - 100+ scholarships with accurate eligibility criteria
-- - 50+ institutions with detailed program information
-- - Regularly updated deadlines and application URLs
-- - Integration with official government scholarship portals
-- - Verification of scholarship accuracy with official sources
