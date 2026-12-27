import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bookmark, BookmarkCheck, Share2, FileText } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import { useTranslation } from 'react-i18next'

interface Career {
  id: string
  title: string
  slug: string
  short_description: string
  description?: string
  category: { id: string; name: string; slug: string }
  pathways?: Array<{ id: string; title: string; duration: string; description: string }>
  exams?: Array<{ id: string; name: string; description: string }>
  skills?: Array<{ id: string; name: string; proficiency_level: string }>
  is_published: boolean
}

interface ComparisonCareer {
  id: string
  title: string
  category: { name: string }
}

export default function CareerDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const [career, setCareer] = useState<Career | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSaved, setIsSaved] = useState(false)
  const [comparisonCareers, setComparisonCareers] = useState<ComparisonCareer[]>([])
  const [showComparisonModal, setShowComparisonModal] = useState(false)

  const isLoggedIn = !!localStorage.getItem('accessToken')

  useEffect(() => {
    const fetchCareer = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/careers/${slug}`)

        if (!response.ok) {
          throw new Error('Career not found')
        }

        const data = await response.json()
        setCareer(data)

        // Check if saved
        if (isLoggedIn) {
          const savedRes = await fetch('/api/careers/user/saved', {
            headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
          })
          if (savedRes.ok) {
            const savedData = await savedRes.json()
            setIsSaved(
              (savedData.saved || []).some((item: any) => item.career_id === data.id)
            )
          }
        }

        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load career')
        setCareer(null)
      } finally {
        setLoading(false)
      }
    }

    if (slug) {
      fetchCareer()
    }
  }, [slug, isLoggedIn])

  const handleSaveCareer = async () => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    if (!career) return

    try {
      const method = isSaved ? 'DELETE' : 'POST'
      const endpoint = isSaved ? `/api/careers/saved/${career.id}` : '/api/careers/saved'

      const response = await fetch(endpoint, {
        method,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          ...(method === 'POST' && { 'Content-Type': 'application/json' }),
        },
        ...(method === 'POST' && { body: JSON.stringify({ careerId: career.id }) }),
      })

      if (response.ok) {
        setIsSaved(!isSaved)
      }
    } catch (error) {
      console.error('Error saving career:', error)
    }
  }

  const handleAddToComparison = async () => {
    if (!career) return

    // Get list of other careers to add
    const response = await fetch('/api/careers?limit=100')
    if (response.ok) {
      const data = await response.json()
      setComparisonCareers(
        data.careers
          .filter((c: any) => c.id !== career.id)
          .map((c: any) => ({ id: c.id, title: c.title, category: c.category }))
      )
      setShowComparisonModal(true)
    }
  }

  const handleCompareWith = (careerId: string) => {
    // Store current and selected career IDs in state/url for comparison page
    navigate(`/careers/compare?with=${career?.id},${careerId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container">
          <button
            onClick={() => navigate('/careers')}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Careers
          </button>
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading career details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !career) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container">
          <button
            onClick={() => navigate('/careers')}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Careers
          </button>
          <Card className="p-8 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Career Not Found</h2>
            <p className="text-gray-600 mb-4">{error || 'The career you are looking for does not exist.'}</p>
            <Button onClick={() => navigate('/careers')}>Explore All Careers</Button>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container">
        {/* Back Button */}
        <button
          onClick={() => navigate('/careers')}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Careers
        </button>

        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold mb-3">
                {career.category.name}
              </span>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{career.title}</h1>
              <p className="text-lg text-gray-600">{career.short_description}</p>
            </div>
            <div className="flex gap-2">
              {isLoggedIn && (
                <button
                  onClick={handleSaveCareer}
                  className="p-3 rounded-lg border border-gray-200 hover:border-teal-600 transition-colors"
                  title={isSaved ? 'Remove from bookmarks' : 'Add to bookmarks'}
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-6 h-6 text-teal-600" />
                  ) : (
                    <Bookmark className="w-6 h-6 text-gray-400" />
                  )}
                </button>
              )}
              <button
                onClick={() => {
                  const url = window.location.href
                  navigator.clipboard.writeText(url)
                  alert('Career link copied to clipboard!')
                }}
                className="p-3 rounded-lg border border-gray-200 hover:border-blue-600 transition-colors"
                title="Share this career"
              >
                <Share2 className="w-6 h-6 text-gray-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Overview */}
            <Card className="p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
              <p className="text-gray-700 leading-relaxed">
                {career.description || career.short_description}
              </p>
            </Card>

            {/* Educational Pathways */}
            {career.pathways && career.pathways.length > 0 && (
              <Card className="p-6 mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Educational Pathways</h2>
                <div className="space-y-4">
                  {career.pathways.map((pathway) => (
                    <div key={pathway.id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <h3 className="font-semibold text-gray-900 mb-1">{pathway.title}</h3>
                      <p className="text-sm text-gray-500 mb-2">Duration: {pathway.duration}</p>
                      <p className="text-gray-700">{pathway.description}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Required Skills */}
            {career.skills && career.skills.length > 0 && (
              <Card className="p-6 mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Required Skills</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {career.skills.map((skill) => (
                    <div key={skill.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-900">{skill.name}</span>
                      <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded">
                        {skill.proficiency_level}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Entrance Exams */}
            {career.exams && career.exams.length > 0 && (
              <Card className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Relevant Entrance Exams</h2>
                <div className="space-y-3">
                  {career.exams.map((exam) => (
                    <div key={exam.id} className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <h3 className="font-semibold text-gray-900 mb-1">{exam.name}</h3>
                      <p className="text-gray-700 text-sm">{exam.description}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* CTA Buttons */}
            <Card className="p-6 mb-6 sticky top-6">
              <h3 className="font-bold text-gray-900 mb-4">Actions</h3>
              <div className="space-y-3">
                {isLoggedIn && (
                  <>
                    <Button onClick={handleSaveCareer} variant={isSaved ? 'primary' : 'outline'} className="w-full">
                      {isSaved ? 'Saved' : 'Save Career'}
                    </Button>
                    <Button
                      onClick={handleAddToComparison}
                      variant="outline"
                      className="w-full"
                    >
                      Compare Careers
                    </Button>
                  </>
                )}
                {!isLoggedIn && (
                  <Button
                    onClick={() => navigate('/login')}
                    className="w-full"
                  >
                    Log In to Save
                  </Button>
                )}
              </div>
            </Card>

            {/* Quick Info */}
            <Card className="p-6">
              <h3 className="font-bold text-gray-900 mb-4">Quick Info</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Category</p>
                  <p className="font-semibold text-gray-900">{career.category.name}</p>
                </div>
                {career.pathways && career.pathways.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Pathways Available</p>
                    <p className="font-semibold text-gray-900">{career.pathways.length}</p>
                  </div>
                )}
                {career.skills && career.skills.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Required Skills</p>
                    <p className="font-semibold text-gray-900">{career.skills.length}</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Comparison Modal */}
        {showComparisonModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl p-6 max-h-96 overflow-y-auto">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Select a career to compare</h3>
              <div className="space-y-2 mb-6">
                {comparisonCareers.slice(0, 10).map((comp) => (
                  <div
                    key={comp.id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-all"
                    onClick={() => handleCompareWith(comp.id)}
                  >
                    <p className="font-semibold text-gray-900">{comp.title}</p>
                    <p className="text-sm text-gray-600">{comp.category.name}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowComparisonModal(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
