import { getSupabaseClient } from '../../integrations/supabase'
import { AppError } from '../../utils/errors'
import logger from '../../utils/logger'
import {
  AssessmentQuestion,
  Questionnaire,
  EducationStage,
  StudentAnswer,
  CareerRecommendation,
  AssessmentResult,
} from './assessment.types'

// Define questionnaires for each age group
const QUESTIONNAIRES: Record<EducationStage, Questionnaire> = {
  class_8_9: {
    stage: 'class_8_9',
    title: 'Career Interest Discovery',
    description: 'Explore your interests and what excites you about different careers',
    questions: [
      {
        id: 'q1_interest_tech',
        question_text: 'How interested are you in technology and computers?',
        question_type: 'rating_scale',
        applicable_stages: ['class_8_9', 'class_10', 'class_11_12'],
        scale_min: 1,
        scale_max: 5,
        interest_weights: {
          'Technology': 1.0,
          'Problem-solving': 0.8,
        },
      },
      {
        id: 'q2_creative',
        question_text: 'Do you enjoy creative and artistic activities?',
        question_type: 'rating_scale',
        applicable_stages: ['class_8_9', 'class_10', 'class_11_12'],
        scale_min: 1,
        scale_max: 5,
        interest_weights: {
          'Creative': 1.0,
          'Communication': 0.6,
        },
      },
      {
        id: 'q3_science',
        question_text: 'What is your favorite subject?',
        question_type: 'single_choice',
        applicable_stages: ['class_8_9', 'class_10', 'class_11_12'],
        options: ['Science', 'Mathematics', 'English', 'Social Studies', 'No preference'],
        interest_weights: {
          'Science': 1.0,
          'Mathematics': 0.9,
        },
      },
      {
        id: 'q4_helping',
        question_text: 'Do you enjoy helping and working with people?',
        question_type: 'rating_scale',
        applicable_stages: ['class_8_9', 'class_10', 'class_11_12'],
        scale_min: 1,
        scale_max: 5,
        interest_weights: {
          'Healthcare': 0.8,
          'Government Service': 0.7,
          'Education': 0.7,
        },
      },
      {
        id: 'q5_practical',
        question_text: 'Do you prefer hands-on, practical work over theory?',
        question_type: 'rating_scale',
        applicable_stages: ['class_8_9', 'class_10', 'class_11_12'],
        scale_min: 1,
        scale_max: 5,
        interest_weights: {
          'Vocational': 0.9,
          'Practical Skills': 1.0,
        },
      },
    ],
    total_questions: 5,
  },
  class_10: {
    stage: 'class_10',
    title: 'Career Exploration Assessment',
    description:
      'Discover careers that match your interests, skills, and educational preferences',
    questions: [
      {
        id: 'q1_interest_tech',
        question_text: 'How interested are you in technology and computers?',
        question_type: 'rating_scale',
        applicable_stages: ['class_10', 'class_11_12'],
        scale_min: 1,
        scale_max: 5,
        interest_weights: {
          'Technology': 1.0,
          'Problem-solving': 0.8,
        },
      },
      {
        id: 'q2_science',
        question_text: 'Which subjects do you enjoy most? (Select all that apply)',
        question_type: 'multiple_choice',
        applicable_stages: ['class_10', 'class_11_12'],
        options: ['Science', 'Mathematics', 'English', 'Social Studies', 'Business Studies'],
        interest_weights: {
          'Science': 1.0,
          'Mathematics': 0.9,
          'Business Studies': 0.7,
        },
      },
      {
        id: 'q3_educational_preference',
        question_text: 'What type of education appeals to you most?',
        question_type: 'single_choice',
        applicable_stages: ['class_10', 'class_11_12'],
        options: [
          'Traditional University Degree',
          'Polytechnic/Diploma',
          'ITI/Vocational Training',
          'Professional Courses',
          'Not sure yet',
        ],
        interest_weights: {
          'Traditional University Degree': 0.7,
          'Polytechnic/Diploma': 0.8,
          'ITI/Vocational Training': 0.9,
        },
      },
      {
        id: 'q4_practical_skills',
        question_text: 'Rate your practical skills (1 = Weak, 5 = Excellent)',
        question_type: 'rating_scale',
        applicable_stages: ['class_10', 'class_11_12'],
        scale_min: 1,
        scale_max: 5,
        skill_weights: {
          'Practical Skills': 1.0,
          'Problem-solving': 0.7,
        },
      },
      {
        id: 'q5_communication',
        question_text: 'How would you rate your communication skills?',
        question_type: 'rating_scale',
        applicable_stages: ['class_10', 'class_11_12'],
        scale_min: 1,
        scale_max: 5,
        skill_weights: {
          'Communication': 1.0,
        },
      },
    ],
    total_questions: 5,
  },
  class_11_12: {
    stage: 'class_11_12',
    title: 'Comprehensive Career Assessment',
    description: 'Get personalized career recommendations based on your skills and interests',
    questions: [
      {
        id: 'q1_core_interests',
        question_text: 'What are your core interests? (Select up to 3)',
        question_type: 'multiple_choice',
        applicable_stages: ['class_11_12'],
        options: [
          'Technology & IT',
          'Science & Research',
          'Healthcare & Medicine',
          'Business & Commerce',
          'Engineering',
          'Government & Public Service',
          'Creative & Arts',
          'Agriculture & Environment',
          'Law & Social Services',
          'Education & Teaching',
        ],
        interest_weights: {
          'Technology & IT': 1.0,
          'Science & Research': 0.9,
          'Healthcare & Medicine': 0.9,
          'Business & Commerce': 0.8,
          'Engineering': 0.95,
        },
      },
      {
        id: 'q2_academic_strengths',
        question_text: 'What are your academic strengths?',
        question_type: 'multiple_choice',
        applicable_stages: ['class_11_12'],
        options: ['Mathematics', 'Sciences', 'Languages', 'Social Studies', 'Arts', 'Practical Skills'],
        skill_weights: {
          'Mathematics': 0.9,
          'Sciences': 0.9,
          'Languages': 0.7,
          'Practical Skills': 0.85,
        },
      },
      {
        id: 'q3_soft_skills',
        question_text: 'Rate your soft skills (Leadership, Teamwork, Communication)',
        question_type: 'rating_scale',
        applicable_stages: ['class_11_12'],
        scale_min: 1,
        scale_max: 5,
        skill_weights: {
          'Leadership': 0.8,
          'Teamwork': 0.8,
          'Communication': 0.9,
        },
      },
      {
        id: 'q4_educational_path',
        question_text: 'Which educational path interests you most?',
        question_type: 'single_choice',
        applicable_stages: ['class_11_12'],
        options: [
          '4-year Engineering/B.Tech',
          'Medical (NEET)',
          'Law (3-year or 5-year)',
          'Polytechnic Diploma',
          'ITI/Vocational',
          'Commerce/CA',
          'Civil Services',
          'Still exploring',
        ],
        interest_weights: {
          '4-year Engineering/B.Tech': 0.9,
          'Medical (NEET)': 0.95,
          'Law (3-year or 5-year)': 0.85,
        },
      },
      {
        id: 'q5_career_goals',
        question_text: 'What matters most in your future career?',
        question_type: 'multiple_choice',
        applicable_stages: ['class_11_12'],
        options: [
          'Job Security',
          'High Income',
          'Helping Society',
          'Work-Life Balance',
          'Innovation',
          'Independence',
        ],
        interest_weights: {
          'Job Security': 0.6,
          'High Income': 0.5,
          'Helping Society': 0.7,
          'Innovation': 0.8,
        },
      },
    ],
    total_questions: 5,
  },
}

export function getQuestionnaire(stage: EducationStage): Questionnaire {
  const questionnaire = QUESTIONNAIRES[stage]
  if (!questionnaire) {
    throw new AppError({
      code: 'INVALID_EDUCATION_STAGE',
      message: `Invalid education stage: ${stage}`,
      statusCode: 400,
    })
  }
  return questionnaire
}

export async function submitAssessment(
  userId: string,
  educationStage: EducationStage,
  answers: StudentAnswer[]
): Promise<AssessmentResult> {
  const supabase = getSupabaseClient()
  const questionnaire = getQuestionnaire(educationStage)

  try {
    // Calculate overall score
    const totalScore = calculateAssessmentScore(answers, questionnaire)

    // Get career recommendations
    const recommendations = await getCareerRecommendations(educationStage, answers, questionnaire)

    // Store assessment in database
    const { data: assessment, error: insertError } = await supabase
      .from('assessment_responses')
      .insert([{
        user_id: userId,
        assessment_type: 'career_interest',
        status: 'completed',
        score: totalScore,
      }] as any)
      .select()
      .single() as any

    if (insertError || !assessment) {
      logger.error('Error creating assessment', { insertError })
      throw new AppError({
        code: 'ASSESSMENT_CREATE_ERROR',
        message: 'Failed to create assessment',
        statusCode: 500,
      })
    }

    // Store individual answers
    const answerRecords = answers.map((answer) => ({
      assessment_id: assessment.id,
      question_id: answer.question_id,
      answer_value: JSON.stringify(answer.answer_value),
      answer_score: answer.answer_score || 0,
    }))

    const { error: answersError } = await supabase
      .from('assessment_answers')
      .insert(answerRecords as any)

    if (answersError) {
      logger.error('Error storing answers', { answersError })
      // Don't fail the whole operation if answers fail to store
    }

    // Store recommendations
    const recommendationRecords = recommendations.map((rec, idx) => ({
      assessment_id: assessment.id,
      career_id: rec.career_id,
      rank: idx + 1,
      match_score: rec.match_score,
      reasoning: rec.reasoning,
    }))

    const { error: recsError } = await supabase
      .from('assessment_recommendations')
      .insert(recommendationRecords as any)

    if (recsError) {
      logger.error('Error storing recommendations', { recsError })
    }

    return {
      id: assessment.id,
      user_id: userId,
      assessment_type: 'career_interest',
      status: 'completed',
      score: totalScore,
      recommendations,
      created_at: assessment.created_at,
      updated_at: assessment.updated_at,
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error submitting assessment', { error })
    throw new AppError({
      code: 'ASSESSMENT_ERROR',
      message: 'Failed to submit assessment',
      statusCode: 500,
    })
  }
}

function calculateAssessmentScore(answers: StudentAnswer[], questionnaire: Questionnaire): number {
  if (answers.length === 0) return 0

  const maxPossibleScore = answers.length * 5 // Assuming 5 is max per question
  let totalScore = 0

  answers.forEach((answer) => {
    const question = questionnaire.questions.find((q) => q.id === answer.question_id)
    if (!question) return

    if (question.question_type === 'rating_scale' && typeof answer.answer_value === 'number') {
      totalScore += answer.answer_value
    } else {
      totalScore += 3 // Default middle score for choice questions
    }
  })

  // Normalize to 0-100
  return Math.round((totalScore / maxPossibleScore) * 100)
}

async function getCareerRecommendations(
  educationStage: EducationStage,
  answers: StudentAnswer[],
  questionnaire: Questionnaire
): Promise<CareerRecommendation[]> {
  const supabase = getSupabaseClient()

  try {
    // Get all published careers
    const { data: careers, error } = await supabase
      .from('careers')
      .select(`
        id,
        title,
        slug,
        category:career_categories(name),
        is_published
      `)
      .eq('is_published', true)
      .limit(50)

    if (error || !careers) {
      logger.error('Error fetching careers for recommendations', { error })
      return []
    }

    // Score each career
    const scoredCareers = (careers || []).map((career: any) => {
      const score = scoreCareerForStudent(answers, questionnaire, career)
      return { ...career, score }
    })

    // Sort by score descending and take top 5
    const topCareers = scoredCareers
      .sort((a, b) => b.score - a.score)
      .filter((c) => c.score > 20) // Min threshold
      .slice(0, 5)

    // Build recommendation objects with reasoning
    const recommendations: CareerRecommendation[] = topCareers.map((career, idx) => ({
      career_id: career.id,
      career_title: career.title,
      match_score: career.score,
      matching_interests: extractMatchingInterests(answers, questionnaire, career),
      matching_skills: extractMatchingSkills(answers, questionnaire, career),
      reasoning: generateRecommendationReason(career),
      rank: idx + 1,
    }))

    return recommendations
  } catch (error) {
    logger.error('Error generating career recommendations', { error })
    return []
  }
}

function scoreCareerForStudent(
  answers: StudentAnswer[],
  questionnaire: Questionnaire,
  career: any
): number {
  let score = 0
  let weightSum = 0

  answers.forEach((answer) => {
    const question = questionnaire.questions.find((q) => q.id === answer.question_id)
    if (!question) return

    // Extract weights from question
    const interestWeights = question.interest_weights || {}
    const skillWeights = question.skill_weights || {}
    const allWeights = { ...interestWeights, ...skillWeights }

    // Simple keyword matching against career title and category
    const careerText = `${career.title} ${career.category?.name || ''}`.toLowerCase()

    Object.entries(allWeights).forEach(([keyword, weight]) => {
      if (careerText.includes(keyword.toLowerCase())) {
        // Add weighted score based on answer value
        const answerValue =
          typeof answer.answer_value === 'number'
            ? answer.answer_value
            : typeof answer.answer_value === 'string'
              ? 3
              : (answer.answer_value as string[]).length * 2

        score += answerValue * (weight as number)
        weightSum += weight as number
      }
    })
  })

  // Normalize score to 0-100
  if (weightSum === 0) return 0
  return Math.min(100, Math.round((score / (weightSum * 5)) * 100))
}

function extractMatchingInterests(
  _answers: StudentAnswer[],
  _questionnaire: Questionnaire,
  _career: any
): string[] {
  // Simplified - return generic interests
  return ['Problem-solving', 'Innovation', 'Practical application']
}

function extractMatchingSkills(
  _answers: StudentAnswer[],
  _questionnaire: Questionnaire,
  _career: any
): string[] {
  // Simplified - return generic skills
  return ['Analytical Thinking', 'Communication', 'Teamwork']
}

function generateRecommendationReason(career: any): string {
  return `${career.title} aligns well with your assessed interests and skills in this field.`
}

export async function getAssessmentResults(
  userId: string,
  assessmentId?: string
): Promise<AssessmentResult | AssessmentResult[]> {
  const supabase = getSupabaseClient()

  try {
    let query: any = supabase
      .from('assessment_responses')
      .select(`
        id,
        user_id,
        assessment_type,
        status,
        score,
        created_at,
        updated_at
      `)
      .eq('user_id', userId)
      .eq('assessment_type', 'career_interest')

    if (assessmentId) {
      query = query.eq('id', assessmentId).single()
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query

    if (error) {
      logger.error('Error fetching assessment results', { error })
      throw new AppError({
        code: 'ASSESSMENT_FETCH_ERROR',
        message: 'Failed to fetch assessment results',
        statusCode: 500,
      })
    }

    if (!data) {
      throw new AppError({
        code: 'ASSESSMENT_NOT_FOUND',
        message: 'Assessment not found',
        statusCode: 404,
      })
    }

    // Fetch recommendations for each assessment
    if (Array.isArray(data)) {
      const results = await Promise.all(
        (data as any[]).map(async (assessment) => ({
          ...assessment,
          recommendations: await fetchRecommendations(assessment.id),
        }))
      )
      return results as AssessmentResult[]
    } else {
      return {
        ...(data as any),
        recommendations: await fetchRecommendations((data as any).id),
      } as AssessmentResult
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('Unexpected error fetching assessments', { error })
    throw new AppError({
      code: 'ASSESSMENT_ERROR',
      message: 'Failed to fetch assessment results',
      statusCode: 500,
    })
  }
}

async function fetchRecommendations(assessmentId: string): Promise<CareerRecommendation[]> {
  const supabase = getSupabaseClient()

  try {
    const { data, error } = await supabase
      .from('assessment_recommendations')
      .select(`
        career_id,
        rank,
        match_score,
        reasoning,
        career:careers(title)
      `)
      .eq('assessment_id', assessmentId)
      .order('rank', { ascending: true })

    if (error) return []

    return (data || []).map((rec: any) => ({
      career_id: rec.career_id,
      career_title: rec.career?.title || 'Unknown Career',
      match_score: rec.match_score,
      matching_interests: [],
      matching_skills: [],
      reasoning: rec.reasoning,
      rank: rec.rank,
    }))
  } catch {
    return []
  }
}
