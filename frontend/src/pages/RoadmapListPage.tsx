import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, AlertCircle, Calendar, Target } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Roadmap {
  id: string
  career_title: string
  title: string
  description?: string
  status: 'planning' | 'active' | 'paused' | 'completed'
  start_date?: string
  target_completion_date?: string
  created_at: string
  updated_at: string
}

export default function RoadmapListPage() {
  const navigate = useNavigate()
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([])
  const [loading, setLoading] = useState(true)

  const isLoggedIn = !!localStorage.getItem('accessToken')

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    const fetchRoadmaps = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/roadmaps', {
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        })
        if (res.ok) {
          const data = await res.json()
          setRoadmaps(data.roadmaps || [])
        }
      } catch (error) {
        console.error('Error fetching roadmaps:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchRoadmaps()
  }, [isLoggedIn, navigate])

  const statusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'planning':
        return 'bg-blue-100 text-blue-800'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading roadmaps...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-gray-900">My Roadmaps</h1>
            <p className="text-gray-600">Plan your educational journey to your chosen career</p>
          </div>
          <Button
            onClick={() => navigate('/careers')}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Roadmap
          </Button>
        </div>

        {/* Roadmaps Grid */}
        {roadmaps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {roadmaps.map((roadmap) => (
              <button
                key={roadmap.id}
                onClick={() => navigate(`/roadmaps/${roadmap.id}`)}
                className="text-left hover:shadow-lg transition-shadow"
              >
                <Card className="p-6">
                  {/* Status Badge */}
                  <div className="flex justify-between items-start mb-3">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColor(
                        roadmap.status
                      )}`}
                    >
                      {roadmap.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(roadmap.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Title and Career */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">{roadmap.title}</h3>
                  <p className="text-sm text-blue-600 mb-3">Career: {roadmap.career_title}</p>

                  {/* Description */}
                  {roadmap.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{roadmap.description}</p>
                )}

                {/* Dates */}
                <div className="space-y-2 mb-4 text-sm">
                  {roadmap.start_date && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>Started: {new Date(roadmap.start_date).toLocaleDateString()}</span>
                    </div>
                  )}
                  {roadmap.target_completion_date && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Target className="w-4 h-4 text-gray-400" />
                      <span>Target: {new Date(roadmap.target_completion_date).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                  {/* CTA */}
                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/roadmaps/${roadmap.id}`)
                    }}
                    size="sm"
                    className="w-full"
                  >
                    View Roadmap
                  </Button>
                </Card>
              </button>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center mb-12">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Roadmaps Yet</h2>
            <p className="text-gray-600 mb-6">
              Create a personalized roadmap for a career you're interested in
            </p>
            <Button onClick={() => navigate('/careers')} className="inline-flex gap-2">
              <Plus className="w-4 h-4" />
              Create Your First Roadmap
            </Button>
          </Card>
        )}

        {/* Info Box */}
        <Card className="p-6 bg-blue-50 border border-blue-200">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-blue-900 mb-1">What's a Roadmap?</p>
              <p className="text-blue-800 text-sm">
                A personalized roadmap breaks down your career goal into educational milestones,
                entrance exams, and skills to develop. Update progress as you complete each step.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
