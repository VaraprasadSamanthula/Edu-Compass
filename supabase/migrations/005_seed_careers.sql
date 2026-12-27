-- Edu Compass Phase 3: initial development career catalog.
-- Run after reviewed 004 schema. No student data.
-- Published = visible in development, not certified admissions advice.
-- Affordability and full verification dates are intentionally NULL.
-- Sources: official references included per record.
-- Safe to rerun without duplicating starter records.
BEGIN;

-- Insert Career Categories
INSERT INTO public.career_categories (name, slug, description, icon_name, display_order)
VALUES
  ('Engineering & Technology', 'engineering-technology', 'Careers in software, hardware, AI, and infrastructure', 'Code', 1),
  ('Healthcare & Medicine', 'healthcare-medicine', 'Medical, nursing, pharmacy and health-related careers', 'Heart', 2),
  ('Government & Public Service', 'government-public', 'Civil services, defense, teaching, public administration', 'Building', 3),
  ('Commerce & Business', 'commerce-business', 'Accounting, banking, entrepreneurship, management', 'TrendingUp', 4),
  ('Agriculture & Environment', 'agriculture-environment', 'Farming, environmental science, agricultural technology', 'Leaf', 5),
  ('Vocational & Skills', 'vocational-skills', 'ITI, polytechnic, skilled trades and technical roles', 'Wrench', 6),
  ('Science & Research', 'science-research', 'Scientific research, laboratory work, academia', 'Microscope', 7),
  ('Law & Social Services', 'law-social', 'Legal profession, social work, human rights', 'Scale', 8),
  ('Arts & Creative', 'arts-creative', 'Design, journalism, media, creative writing', 'Palette', 9)
ON CONFLICT (slug) DO NOTHING;


INSERT INTO public.careers (category_id, title, slug, short_description, full_description, who_is_suitable, relevant_interests, relevant_skills, educational_qualifications, preferred_subjects, duration_text, affordability_level, job_opportunities, government_opportunities, higher_education_options, reference_links, english_title, telugu_title, is_published)
SELECT id,
  'Software Developer',
  'software-developer',
  'Build and maintain software applications and systems.',
  'Software developers design, test and maintain applications. A degree, diploma or demonstrated skills may support different entry routes; individual employers set their own requirements. Check current official eligibility, recognition, fees and admission notices before applying.',
  'Programming, logical thinking and problem-solving',
  ARRAY['Programming', 'Problem-solving', 'Logical thinking']::text[],
  ARRAY['Python', 'Java', 'C++', 'JavaScript', 'Problem analysis']::text[],
  ARRAY['B.Tech/B.E. in Computer Science or related discipline', 'Recognized computing diploma', 'Skills and portfolio for roles accepting alternative qualifications']::text[],
  ARRAY['Mathematics', 'Physics', 'Computer Science']::text[],
  'Typically 4 years for engineering degree or 3 years for diploma',
  NULL,
  'Software development, testing, web and mobile applications',
  'Technical posts in public organizations where eligibility is met',
  'M.Tech or related postgraduate study',
  ARRAY['https://www.aicte-india.org/', 'https://cets.apsche.ap.gov.in/', 'https://jeeadv.ac.in/eligibility.html', 'https://www.ncs.gov.in/']::text[],
  'Software Developer',
  'సాఫ్ట్‌వేర్ డెవలపర్',
  true
FROM public.career_categories WHERE slug = 'engineering-technology'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.careers (category_id, title, slug, short_description, full_description, who_is_suitable, relevant_interests, relevant_skills, educational_qualifications, preferred_subjects, duration_text, affordability_level, job_opportunities, government_opportunities, higher_education_options, reference_links, english_title, telugu_title, is_published)
SELECT id,
  'Civil Engineer',
  'civil-engineer',
  'Plan, design and maintain physical infrastructure.',
  'Civil engineers work on construction, transport, water and infrastructure projects. Recognized engineering qualifications and role-specific skills are important. Check current official eligibility, recognition, fees and admission notices before applying.',
  'Design, mathematics, physics and construction',
  ARRAY['Design', 'Problem-solving', 'Physics']::text[],
  ARRAY['Technical drawing', 'Project management', 'Engineering mathematics']::text[],
  ARRAY['B.Tech/B.E. in Civil Engineering', 'Recognized diploma in Civil Engineering']::text[],
  ARRAY['Mathematics', 'Physics', 'Chemistry']::text[],
  'Typically 4 years for engineering degree or 3 years for diploma',
  NULL,
  'Construction, design, infrastructure and project management',
  'Public works and infrastructure posts subject to recruitment criteria',
  'M.Tech or structural engineering specialization',
  ARRAY['https://www.aicte-india.org/', 'https://cets.apsche.ap.gov.in/', 'https://www.ncs.gov.in/']::text[],
  'Civil Engineer',
  'సివిల్ ఇంజనీర్',
  true
FROM public.career_categories WHERE slug = 'engineering-technology'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.careers (category_id, title, slug, short_description, full_description, who_is_suitable, relevant_interests, relevant_skills, educational_qualifications, preferred_subjects, duration_text, affordability_level, job_opportunities, government_opportunities, higher_education_options, reference_links, english_title, telugu_title, is_published)
SELECT id,
  'Doctor (MBBS)',
  'doctor-mbbs',
  'Train to diagnose and treat medical conditions.',
  'MBBS combines 4.5 years of academic study and a compulsory one-year internship. NEET-UG is the entry examination for undergraduate medical education. Medical practice requires the applicable registration; postgraduate specialization is optional. Check current official eligibility, recognition, fees and admission notices before applying.',
  'Biology, scientific reasoning and helping people',
  ARRAY['Biology', 'Chemistry', 'Human welfare']::text[],
  ARRAY['Medical knowledge', 'Communication', 'Patient care', 'Empathy']::text[],
  ARRAY['Recognized MBBS degree and required internship', 'Applicable medical registration']::text[],
  ARRAY['Physics', 'Chemistry', 'Biology']::text[],
  '5.5 years including internship',
  NULL,
  'Medical practice, hospitals, clinical and public health work subject to qualifications',
  'Public hospitals and health services under applicable recruitment rules',
  'MD/MS or other recognized postgraduate pathways',
  ARRAY['https://neet.nta.nic.in/', 'https://www.nmc.org.in/wp-content/uploads/2026/02/12bCompetencyBasedMedicalEducationCBMECurriculum12092024.pdf', 'https://mcc.nic.in/']::text[],
  'Doctor (MBBS)',
  'వైద్యుడు (MBBS)',
  true
FROM public.career_categories WHERE slug = 'healthcare-medicine'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.careers (category_id, title, slug, short_description, full_description, who_is_suitable, relevant_interests, relevant_skills, educational_qualifications, preferred_subjects, duration_text, affordability_level, job_opportunities, government_opportunities, higher_education_options, reference_links, english_title, telugu_title, is_published)
SELECT id,
  'Nurse',
  'nurse',
  'Provide nursing care and support to patients.',
  'Nursing has recognized GNM and B.Sc Nursing routes. Eligibility, approved institutions and registration requirements depend on the program and competent nursing authority. Check current official eligibility, recognition, fees and admission notices before applying.',
  'Patient care, science and communication',
  ARRAY['Healthcare', 'Patient care', 'Science']::text[],
  ARRAY['Patient care', 'Communication', 'Technical skills', 'Responsibility']::text[],
  ARRAY['Recognized GNM or B.Sc Nursing program', 'Applicable nursing registration']::text[],
  ARRAY['Biology', 'Chemistry', 'English']::text[],
  'GNM typically 3 years; B.Sc Nursing typically 4 years',
  NULL,
  'Nursing services in hospitals, clinics and community health',
  'Public health and government hospital posts subject to recruitment rules',
  'M.Sc Nursing or other recognized further training',
  ARRAY['https://www.indiannursingcouncil.org/eligibility-criteria', 'https://indiannursingcouncil.org/nursingprograms']::text[],
  'Nurse',
  'నర్సు',
  true
FROM public.career_categories WHERE slug = 'healthcare-medicine'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.careers (category_id, title, slug, short_description, full_description, who_is_suitable, relevant_interests, relevant_skills, educational_qualifications, preferred_subjects, duration_text, affordability_level, job_opportunities, government_opportunities, higher_education_options, reference_links, english_title, telugu_title, is_published)
SELECT id,
  'Government School Teacher',
  'government-teacher',
  'Teach and support students in government schools.',
  'The appropriate teacher education qualification depends on the class level, subject and current recruitment rules. D.El.Ed, integrated teacher education and degree plus B.Ed are different possible routes; B.Ed alone is not a universal qualification for primary teaching. Check current official eligibility, recognition, fees and admission notices before applying.',
  'Teaching, communication and subject knowledge',
  ARRAY['Education', 'Communication', 'Subject knowledge']::text[],
  ARRAY['Teaching', 'Patience', 'Subject expertise', 'Leadership']::text[],
  ARRAY['Recognized teacher education qualification appropriate to the post', 'Applicable eligibility tests and recruitment requirements']::text[],
  ARRAY['Subjects relevant to the intended teaching level']::text[],
  'Varies by qualification; integrated ITEP is 4 years',
  NULL,
  'Teaching and education roles',
  'Government school posts subject to current state or central recruitment rules',
  'Further recognized education qualifications',
  ARRAY['https://ncte.gov.in/', 'https://par.ncte.gov.in/website/ITEP/ITEPOverview.aspx', 'https://cse.ap.gov.in/']::text[],
  'Government School Teacher',
  'ప్రభుత్వ పాఠశాల ఉపాధ్యాయుడు',
  true
FROM public.career_categories WHERE slug = 'government-public'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.careers (category_id, title, slug, short_description, full_description, who_is_suitable, relevant_interests, relevant_skills, educational_qualifications, preferred_subjects, duration_text, affordability_level, job_opportunities, government_opportunities, higher_education_options, reference_links, english_title, telugu_title, is_published)
SELECT id,
  'Chartered Accountant (CA)',
  'chartered-accountant',
  'Work with accounting, audit and taxation.',
  'The ICAI qualification involves examinations, training and other prescribed requirements. The new scheme introduced two years of practical training. Total completion time depends on examination progress and applicable rules. Check current official eligibility, recognition, fees and admission notices before applying.',
  'Accounting, numbers and analytical thinking',
  ARRAY['Accounting', 'Finance', 'Problem-solving']::text[],
  ARRAY['Financial analysis', 'Attention to detail', 'Mathematics', 'Integrity']::text[],
  ARRAY['ICAI Foundation route or eligible direct entry', 'Intermediate, Final and required training under applicable ICAI rules']::text[],
  ARRAY['Mathematics', 'Commerce']::text[],
  'Varies; practical training is 2 years under the new scheme',
  NULL,
  'Accounting, audit, taxation and financial reporting roles',
  'Audit and finance posts subject to applicable qualifications',
  'Other accounting and finance qualifications',
  ARRAY['https://www.icai.org/', 'https://www.icai.org/post/19126']::text[],
  'Chartered Accountant (CA)',
  'చార్టర్డ్ అకౌంటెంట్ (CA)',
  true
FROM public.career_categories WHERE slug = 'commerce-business'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.careers (category_id, title, slug, short_description, full_description, who_is_suitable, relevant_interests, relevant_skills, educational_qualifications, preferred_subjects, duration_text, affordability_level, job_opportunities, government_opportunities, higher_education_options, reference_links, english_title, telugu_title, is_published)
SELECT id,
  'ITI Electrician / Technician',
  'iti-electrician',
  'Train in practical electrical installation and maintenance skills.',
  'The DGT CTS Electrician course is two years. Entry is Class 10 with science and mathematics, or an accepted vocational equivalent as specified by DGT. Other ITI trades have different eligibility and duration. Check current official eligibility, recognition, fees and admission notices before applying.',
  'Practical work, electrical systems and troubleshooting',
  ARRAY['Electrical work', 'Mechanical work', 'Problem-solving']::text[],
  ARRAY['Technical proficiency', 'Safety awareness', 'Hand-eye coordination']::text[],
  ARRAY['Recognized CTS Electrician training', 'Applicable trade certification and role-specific safety requirements']::text[],
  ARRAY['Science', 'Mathematics']::text[],
  '2 years for DGT CTS Electrician',
  NULL,
  'Electrical maintenance, apprenticeship and technician roles subject to qualifications',
  'Technician posts subject to recruitment criteria',
  'Further vocational training or eligible diploma pathways',
  ARRAY['https://dgt.gov.in/en/node/4877', 'https://www.ncs.gov.in/']::text[],
  'ITI Electrician / Technician',
  'ఐటీఐ ఎలక్ట్రీషియన్ / టెక్నీషియన్',
  true
FROM public.career_categories WHERE slug = 'vocational-skills'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.careers (category_id, title, slug, short_description, full_description, who_is_suitable, relevant_interests, relevant_skills, educational_qualifications, preferred_subjects, duration_text, affordability_level, job_opportunities, government_opportunities, higher_education_options, reference_links, english_title, telugu_title, is_published)
SELECT id,
  'Agricultural Officer',
  'agricultural-officer',
  'Support agriculture, farmer services and rural development.',
  'Agriculture-related degrees can lead to work in extension, crop production and rural services. Government Agricultural Officer posts have recruitment-specific degree and eligibility requirements; not every agricultural diploma qualifies. Check current official eligibility, recognition, fees and admission notices before applying.',
  'Agriculture, science and rural development',
  ARRAY['Agriculture', 'Science', 'Rural development']::text[],
  ARRAY['Technical knowledge', 'Farmer engagement', 'Problem-solving']::text[],
  ARRAY['Relevant recognized agriculture degree, subject to the desired post', 'Check the individual recruitment notice for eligibility']::text[],
  ARRAY['Biology', 'Chemistry', 'Physics']::text[],
  'Degree commonly 4 years; other routes vary',
  NULL,
  'Agricultural extension, agribusiness and rural services',
  'Agriculture department posts subject to recruitment criteria',
  'M.Sc Agriculture or related postgraduate study',
  ARRAY['https://cets.apsche.ap.gov.in/EAPCET/EapcetHomePages/Courses.aspx', 'https://icar.gov.in/', 'https://www.ncs.gov.in/']::text[],
  'Agricultural Officer',
  'వ్యవసాయ అధికారి',
  true
FROM public.career_categories WHERE slug = 'agriculture-environment'
ON CONFLICT (slug) DO NOTHING;

-- Insert educational pathways for Software Developer
INSERT INTO public.educational_pathways (career_id, education_stage, pathway_title, description, options, duration_text, affordability_level)
SELECT 
  id,
  'after_12',
  'B.Tech/B.E. in Computer Science',
  'Standard 4-year engineering degree',
  ARRAY['IITs (separate JEE Advanced requirements)', 'NITs', 'Government engineering colleges', 'Private engineering colleges'],
  '4 years',
  NULL
FROM public.careers WHERE slug = 'software-developer'
ON CONFLICT DO NOTHING;

INSERT INTO public.educational_pathways (career_id, education_stage, pathway_title, description, options, duration_text, affordability_level)
SELECT 
  id,
  'after_10',
  'Diploma in Computer Science',
  'Polytechnic diploma leading to entry-level IT jobs',
  ARRAY['Government polytechnic colleges', 'Recognized private polytechnics'],
  '3 years',
  NULL
FROM public.careers WHERE slug = 'software-developer'
ON CONFLICT DO NOTHING;

-- Insert entrance exams for Software Developer
INSERT INTO public.entrance_exams (career_id, exam_name, exam_code, conducting_authority, when_applicable, reference_link)
SELECT 
  id,
  'JEE Main',
  'JEE-MAIN',
  'National Testing Agency (NTA)',
  'Relevant engineering admissions; IIT admission requires JEE Advanced eligibility and results',
  'https://jeemain.nta.nic.in/'
FROM public.careers WHERE slug = 'software-developer'
ON CONFLICT DO NOTHING;

-- Insert skills for Software Developer
INSERT INTO public.career_skills (career_id, skill_name, skill_category, proficiency_level)
SELECT 
  id,
  'Python',
  'technical',
  NULL
FROM public.careers WHERE slug = 'software-developer'
ON CONFLICT (career_id, skill_name) DO NOTHING;

INSERT INTO public.career_skills (career_id, skill_name, skill_category, proficiency_level)
SELECT 
  id,
  'JavaScript',
  'technical',
  NULL
FROM public.careers WHERE slug = 'software-developer'
ON CONFLICT (career_id, skill_name) DO NOTHING;

INSERT INTO public.career_skills (career_id, skill_name, skill_category, proficiency_level)
SELECT 
  id,
  'Problem-solving',
  'soft',
  NULL
FROM public.careers WHERE slug = 'software-developer'
ON CONFLICT (career_id, skill_name) DO NOTHING;


INSERT INTO public.entrance_exams (career_id, exam_name, exam_code, conducting_authority, when_applicable, reference_link)
SELECT id, 'NEET-UG', 'NEET-UG', 'National Testing Agency (NTA)',
 'Undergraduate medical admission; consult current eligibility bulletin', 'https://neet.nta.nic.in/'
FROM public.careers WHERE slug = 'doctor-mbbs'
ON CONFLICT (career_id, exam_name) DO NOTHING;

INSERT INTO public.entrance_exams (career_id, exam_name, exam_code, conducting_authority, when_applicable, reference_link)
SELECT id, 'AP EAPCET', 'AP-EAPCET', 'APSCHE-designated conducting university',
 'Relevant Andhra Pradesh courses; consult current course and eligibility list',
 'https://cets.apsche.ap.gov.in/EAPCET/EapcetHomePages/Courses.aspx'
FROM public.careers WHERE slug IN ('software-developer', 'civil-engineer', 'agricultural-officer')
ON CONFLICT (career_id, exam_name) DO NOTHING;


DO $verify$
BEGIN
  IF (SELECT count(*) FROM public.careers WHERE slug IN ('software-developer', 'civil-engineer', 'doctor-mbbs', 'nurse', 'government-teacher', 'chartered-accountant', 'iti-electrician', 'agricultural-officer')) <> 8 THEN
     RAISE EXCEPTION 'Expected eight starter career records';
  END IF;
END;
$verify$;
COMMIT;

-- Result: 9 starter categories and 8 starter careers on a fresh Phase 3 schema.
SELECT 'career_categories' AS item, count(*) AS total FROM public.career_categories
UNION ALL SELECT 'careers', count(*) FROM public.careers
UNION ALL SELECT 'published_careers', count(*) FROM public.careers WHERE is_published
UNION ALL SELECT 'educational_pathways', count(*) FROM public.educational_pathways
UNION ALL SELECT 'entrance_exams', count(*) FROM public.entrance_exams
UNION ALL SELECT 'career_skills', count(*) FROM public.career_skills;
