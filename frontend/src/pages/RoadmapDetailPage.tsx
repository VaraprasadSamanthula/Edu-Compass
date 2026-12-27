import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Trash2, CheckCircle, Circle, Plus, Edit2 } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Milestone {
  id: string
  title: string
  description?: string
  milestone_type: string
  status: 'pending' | 'in_progress' | 'completed' | 'skipped'
  progress_percentage: number
  planned_start_date?: string
  planned_completion_date?: string
  actual_completion_date?: string
  display_order: number
}

interface Roadmap {
  id: string
  career_title: string
  title: string
  description?: string
  status: string
  start_date?: string
  target_completion_date?: string
  milestones?: Milestone[]
}

export default function RoadmapDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [roadmap, setRoadmap] = useState<Roadmap | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingMilestone, setEditingMilestone] = useState<string | null>(null)

  useEffect(() => {
    const fetchRoadmap = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/roadmaps/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        })
        if (res.ok) {
          const data = await res.json()
          setRoadmap(data)
        }
      } catch (error) {
        console.error('Error fetching roadmap:', error)
      } finally {
        setLoading(false)
      }
    }

    if (id) fetchRoadmap()
  }, [id])

  const handleUpdateMilestone = async (milestoneId: string, updates: any) => {
    if (!roadmap) return

    try {
      const res = await fetch(
        `/api/roadmaps/${roadmap.id}/milestones/${milestoneId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
          body: JSON.stringify(updates),
        }
      )

      if (res.ok) {
        // Refresh roadmap
        const refreshRes = await fetch(`/api/roadmaps/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        })
        if (refreshRes.ok) {
          setRoadmap(await refreshRes.json())
        }
        setEditingMilestone(null)
      }
    } catch (error) {
      console.error('Error updating milestone:', error)
    }
  }

  const handleDeleteRoadmap = async () => {
    if (!roadmap || !window.confirm('Delete this roadmap? This cannot be undone.')) return

    try {
      const res = await fetch(`/api/roadmaps/${roadmap.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      })
      if (res.ok) {
        navigate('/roadmaps')
      }
    } catch (error) {
      console.error('Error deleting roadmap:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading roadmap...</p>
        </div>
      </div>
    )
  }

  if (!roadmap) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container">
          <button
            onClick={() => navigate('/roadmaps')}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Roadmaps
          </button>
          <Card className="p-8 text-center">
            <p className="text-gray-600">Roadmap not found</p>
          </Card>
        </div>
      </div>
    )
  }

  const milestones = roadmap.milestones || []
  const completedCount = milestones.filter((m) => m.status === 'completed').length
  const totalCount = milestones.length
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-4xl">
        {/* Header */}
        <button
          onClick={() => navigate('/roadmaps')}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Roadmaps
        </button>

        {/* Title Section */}
        <Card className="p-8 mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold mb-2">
                {roadmap.status}
              </span>
              <h1 className="text-4xl font-bold text-gray-900">{roadmap.title}</h1>
              <p className="text-lg text-blue-600 mt-2">Career: {roadmap.career_title}</p>
            </div>
            <button
              onClick={handleDeleteRoadmap}
              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          {roadmap.description && (
            <p className="text-gray-700 mb-4">{roadmap.description}</p>
          )}

          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-gray-700">Overall Progress</span>
              <span className="text-sm text-gray-600">
                {completedCount} of {totalCount} milestones
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Milestones Timeline */}
        <Card className="p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Milestones</h2>
            <Button size="sm" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Milestone
            </Button>
          </div>

          {milestones.length > 0 ? (
            <div className="space-y-6">
              {milestones.map((milestone, idx) => (
                <div key={milestone.id} className="relative">
                  {/* Timeline line */}
                  {idx < milestones.length - 1 && (
                    <div className="absolute left-6 top-16 w-1 h-16 bg-gray-200"></div>
                  )}

                  {/* Milestone card */}
                  <div className="flex gap-4">
                    {/* Timeline dot */}
                    <div className="flex flex-col items-center">
                      {milestone.status === 'completed' ? (
                        <CheckCircle className="w-12 h-12 text-green-600" />
                      ) : (
                        <Circle className="w-12 h-12 text-gray-300" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-900">{milestone.title}</h3>
                          <p className="text-xs text-gray-500 mt-1">
                            Type: {milestone.milestone_type}
                          </p>
                        </div>
                        <button
                          onClick={() => setEditingMilestone(
                            editingMilestone === milestone.id ? null : milestone.id
                          )}
                          className="p-1 text-gray-400 hover:text-blue-600"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>

                      {milestone.description && (
                        <p className="text-sm text-gray-600 mb-3">{milestone.description}</p>
                      )}

                      {/* Dates */}
                      {(milestone.planned_start_date || milestone.planned_completion_date) && (
                        <div className="text-xs text-gray-500 mb-3 space-y-1">
                          {milestone.planned_start_date && (
                            <p>Start: {new Date(milestone.planned_start_date).toLocaleDateString()}</p>
                          )}
                          {milestone.planned_completion_date && (
                            <p>Target: {new Date(milestone.planned_completion_date).toLocaleDateString()}</p>
                          )}
                        </div>
                      )}

                      {/* Progress */}
                      {editingMilestone === milestone.id ? (
                        <div className="space-y-3 mt-3">
                          <div>
                            <label className="text-xs font-semibold text-gray-700">Status</label>
                            <select
                              defaultValue={milestone.status}
                              onChange={(e) =>
                                handleUpdateMilestone(milestone.id, { status: e.target.value })
                              }
                              className="w-full mt-1 px-2 py-1 border rounded text-sm"
                            >
                              <option value="pending">Pending</option>
                              <option value="in_progress">In Progress</option>
                              <option value="completed">Completed</option>
                              <option value="skipped">Skipped</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-gray-700">Progress %</label>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              defaultValue={milestone.progress_percentage}
                              onChange={(e) =>
                                handleUpdateMilestone(milestone.id, {
                                  progress_percentage: parseInt(e.target.value),
                                })
                              }
                              className="w-full mt-1 px-2 py-1 border rounded text-sm"
                            />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs text-gray-600 capitalize">
                              {milestone.status.replace('_', ' ')}
                            </span>
                            <span className="text-xs font-semibold text-gray-900">
                              {milestone.progress_percentage}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${milestone.progress_percentage}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-600 py-8">No milestones yet. Add one to get started!</p>
          )}
        </Card>

        {/* Timeline Summary */}
        {roadmap.start_date || roadmap.target_completion_date ? (
          <Card className="p-6 bg-blue-50 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">Timeline</h3>
            <div className="space-y-1 text-sm text-blue-800">
              {roadmap.start_date && (
                <p>Start Date: {new Date(roadmap.start_date).toLocaleDateString()}</p>
              )}
              {roadmap.target_completion_date && (
                <p>Target Completion: {new Date(roadmap.target_completion_date).toLocaleDateString()}</p>
              )}
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  )
}
