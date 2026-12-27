import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, ChevronLeft, AlertCircle, CheckCircle } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Question {
  id: string
  question_text: string
  question_type: 'single_choice' | 'multiple_choice' | 'rating_scale'
  options?: string[]
  scale_min?: number
  scale_max?: number
}

interface Questionnaire {
  stage: string
  title: string
  description: string
  questions: Question[]
  total_questions: number
}

export default function CareerAssessmentPage() {
  const navigate = useNavigate()
  const [stage, setStage] = useState<'class_8_9' | 'class_10' | 'class_11_12' | null>(null)
  const [questionnaire, setQuestionnaire] = useState<Questionnaire | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<any>(null)

  const isLoggedIn = !!localStorage.getItem('accessToken')

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login')
    }
  }, [isLoggedIn, navigate])

  const fetchQuestionnaire = async (selectedStage: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/assessments/questionnaire?stage=${selectedStage}`)
      if (res.ok) {
        const data = await res.json()
        setQuestionnaire(data)
        setStage(selectedStage as any)
        setCurrentQuestion(0)
        setAnswers({})
      }
    } catch (error) {
      console.error('Error fetching questionnaire:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (value: any) => {
    if (!questionnaire) return
    const question = questionnaire.questions[currentQuestion]
    setAnswers({
      ...answers,
      [question.id]: value,
    })
  }

  const handleNext = () => {
    if (questionnaire && currentQuestion < questionnaire.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmit = async () => {
    if (!stage || !questionnaire) return

    setSubmitting(true)
    try {
      const answerArray = questionnaire.questions.map((q) => ({
        question_id: q.id,
        answer_value: answers[q.id],
      }))

      const res = await fetch('/api/assessments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({
          education_stage: stage,
          answers: answerArray,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setResult(data)
      }
    } catch (error) {
      console.error('Error submitting assessment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Stage selection view
  if (!stage) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container max-w-2xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4 text-gray-900">Career Assessment</h1>
            <p className="text-xl text-gray-600">
              Discover careers that match your interests, skills, and educational goals.
            </p>
          </div>

          <div className="space-y-4">
            <div
              className="p-6 border rounded-lg cursor-pointer hover:shadow-lg transition-shadow bg-white"
              onClick={() => fetchQuestionnaire('class_8_9')}
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Classes 8-9</h3>
              <p className="text-gray-600">Explore your basic interests and preferences</p>
              <p className="text-sm text-gray-500 mt-2">~5 quick questions • 2-3 minutes</p>
            </div>

            <div
              className="p-6 border rounded-lg cursor-pointer hover:shadow-lg transition-shadow bg-white"
              onClick={() => fetchQuestionnaire('class_10')}
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Class 10</h3>
              <p className="text-gray-600">Assess your subjects and educational preferences</p>
              <p className="text-sm text-gray-500 mt-2">~5 questions • 3-5 minutes</p>
            </div>

            <div
              className="p-6 border rounded-lg cursor-pointer hover:shadow-lg transition-shadow bg-white"
              onClick={() => fetchQuestionnaire('class_11_12')}
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Classes 11-12</h3>
              <p className="text-gray-600">Get detailed career recommendations</p>
              <p className="text-sm text-gray-500 mt-2">~5 questions • 5-7 minutes</p>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-blue-900 text-sm">
                This assessment is for guidance only. Your results will help explore suitable careers,
                but you can always explore other options.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Results view
  if (result) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container max-w-3xl">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <h1 className="text-3xl font-bold text-gray-900">Assessment Complete</h1>
            </div>
            <p className="text-lg text-gray-600">Your Score: {result.score}/100</p>
          </div>

          <Card className="p-8 mb-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Top Career Matches</h2>
            <div className="space-y-6">
              {(result.recommendations || []).slice(0, 5).map((rec: any, idx: number) => (
                <div key={rec.career_id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm text-gray-500">#{idx + 1}</p>
                      <h3 className="text-lg font-semibold text-gray-900">{rec.career_title}</h3>
                    </div>
                    <span className="text-2xl font-bold text-blue-600">{rec.match_score}%</span>
                  </div>
                  <p className="text-gray-700">{rec.reasoning}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex gap-4">
            <Button
              onClick={() => navigate('/careers')}
              className="flex-1"
            >
              Explore These Careers
            </Button>
            <Button
              onClick={() => {
                setResult(null)
                setStage(null)
              }}
              variant="outline"
              className="flex-1"
            >
              Retake Assessment
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Assessment in progress view
  if (loading || !questionnaire) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading assessment...</p>
        </div>
      </div>
    )
  }

  const question = questionnaire.questions[currentQuestion]
  const answered = answers[question.id] !== undefined
  const progress = Math.round(((currentQuestion + 1) / questionnaire.total_questions) * 100)

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-gray-900">{questionnaire.title}</h1>
            <span className="text-sm text-gray-600">
              {currentQuestion + 1} of {questionnaire.total_questions}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <Card className="p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">{question.question_text}</h2>

          {question.question_type === 'single_choice' && question.options && (
            <div className="space-y-3">
              {question.options.map((option) => (
                <label key={option} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-blue-50 transition">
                  <input
                    type="radio"
                    name={question.id}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={(e) => handleAnswer(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="ml-3 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          )}

          {question.question_type === 'multiple_choice' && question.options && (
            <div className="space-y-3">
              {question.options.map((option) => (
                <label key={option} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-blue-50 transition">
                  <input
                    type="checkbox"
                    checked={(answers[question.id] || []).includes(option)}
                    onChange={(e) => {
                      const current = answers[question.id] || []
                      if (e.target.checked) {
                        handleAnswer([...current, option])
                      } else {
                        handleAnswer(current.filter((o: string) => o !== option))
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <span className="ml-3 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          )}

          {question.question_type === 'rating_scale' && question.scale_min && question.scale_max && (
            <div className="flex justify-between gap-2">
              {Array.from({ length: question.scale_max - question.scale_min + 1 }, (_, i) =>
                question.scale_min! + i
              ).map((value) => (
                <button
                  key={value}
                  onClick={() => handleAnswer(value)}
                  className={`flex-1 py-3 px-2 rounded-lg font-semibold transition ${
                    answers[question.id] === value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Navigation */}
        <div className="flex gap-4 justify-between">
          <Button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {currentQuestion === questionnaire.total_questions - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={!answered || submitting}
              className="flex items-center gap-2"
            >
              {submitting ? 'Submitting...' : 'Submit Assessment'}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!answered}
              className="flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
