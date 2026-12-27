import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  IndianRupee,
  MapPin,
  Share2,
  Bookmark,
  ExternalLink,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Criterion {
  id: string
  description: string
}

interface Benefit {
  id: string
  description: string
}

interface Scholarship {
  id: string
  name: string
  description?: string
  eligibility_criteria?: string
  amount: number
  award_frequency?: string
  application_deadline?: string
  benefits?: string
  application_link?: string
  provider: string
  criteria?: Criterion[]
  benefitsList?: Benefit[]
}

export default function ScholarshipDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [scholarship, setScholarship] = useState<Scholarship | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [applicationStatus, setApplicationStatus] = useState<'interested' | 'applied' | 'awarded' | 'rejected' | null>(null)
  const [showApplicationForm, setShowApplicationForm] = useState(false)
  const [notes, setNotes] = useState('')

  const isLoggedIn = !!localStorage.getItem('accessToken')

  useEffect(() => {
    const fetchScholarship = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/scholarships/${id}`)
        if (res.ok) {
          const data = await res.json()
          setScholarship(data)
        } else if (res.status === 404) {
          setError('Scholarship not found')
        } else {
          setError('Failed to load scholarship details')
        }
      } catch (err) {
        console.error('Error fetching scholarship:', err)
        setError('Failed to load scholarship details')
      } finally {
        setLoading(false)
      }
    }

    if (id) fetchScholarship()
  }, [id])

  const handleSave = async () => {
    if (!scholarship || !isLoggedIn) {
      navigate('/login')
      return
    }

    try {
      const res = await fetch('/api/scholarships/saved', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({
          scholarship_id: scholarship.id,
          status: applicationStatus || 'interested',
        }),
      })

      if (res.ok) {
        setSaved(true)
      }
    } catch (err) {
      console.error('Error saving scholarship:', err)
    }
  }

  const handleApplicationStatusChange = async (status: 'interested' | 'applied' | 'awarded' | 'rejected') => {
    setApplicationStatus(status)
    if (status === 'applied' && notes) {
      // Update the application
      try {
        // This would be to update an existing saved scholarship
        setShowApplicationForm(false)
      } catch (err) {
        console.error('Error updating application:', err)
      }
    }
  }

  const formatAmount = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`
    }
    return `₹${(amount / 1000).toFixed(0)}K`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading scholarship...</p>
        </div>
      </div>
    )
  }

  if (error || !scholarship) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container max-w-4xl">
          <button
            onClick={() => navigate('/scholarships')}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Scholarships
          </button>
          <Card className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">{error || 'Scholarship not found'}</p>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-4xl">
        {/* Header */}
        <button
          onClick={() => navigate('/scholarships')}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Scholarships
        </button>

        {/* Title Section */}
        <Card className="p-8 mb-8">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{scholarship.name}</h1>
              <p className="text-blue-600 mb-4">Provider: {scholarship.provider}</p>

              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-3xl font-bold text-green-600">
                  {formatAmount(scholarship.amount)}
                </span>
                {scholarship.award_frequency && (
                  <span className="text-sm text-gray-600">{scholarship.award_frequency}</span>
                )}
              </div>
            </div>

            {isLoggedIn && (
              <button
                onClick={handleSave}
                className={`p-3 rounded-full transition-colors ${
                  saved ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400 hover:text-blue-600'
                }`}
              >
                <Bookmark className="w-5 h-5" fill={saved ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>

          {/* Description */}
          {scholarship.description && (
            <p className="text-gray-700 mb-4">{scholarship.description}</p>
          )}

          {/* Key Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scholarship.application_deadline && (
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-gray-400 mt-1" />
                <div>
                  <p className="text-xs font-semibold text-gray-700">Application Deadline</p>
                  <p className="text-sm text-gray-600">
                    {new Date(scholarship.application_deadline).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}
            {scholarship.application_link && (
              <div className="flex items-start gap-3">
                <ExternalLink className="w-4 h-4 text-gray-400 mt-1" />
                <div>
                  <p className="text-xs font-semibold text-gray-700">Official Link</p>
                  <a
                    href={scholarship.application_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Apply Now
                  </a>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Eligibility & Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {scholarship.eligibility_criteria && (
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Eligibility Criteria</h3>
              <p className="text-sm text-gray-600">{scholarship.eligibility_criteria}</p>
            </Card>
          )}

          {scholarship.benefits && (
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Benefits</h3>
              <p className="text-sm text-gray-600">{scholarship.benefits}</p>
            </Card>
          )}
        </div>

        {/* Application Tracker */}
        {isLoggedIn && (
          <Card className="p-6 mb-8 bg-blue-50 border border-blue-200">
            <h3 className="font-semibold text-gray-900 mb-4">Application Status</h3>
            <div className="space-y-3">
              <div className="flex gap-2 flex-wrap">
                {(['interested', 'applied', 'awarded', 'rejected'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => handleApplicationStatusChange(status)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      applicationStatus === status
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>

              {applicationStatus === 'applied' && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Application Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Track your application progress..."
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                    rows={3}
                  />
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            onClick={handleSave}
            variant="outline"
            className="flex-1 flex items-center justify-center gap-2"
          >
            <Bookmark className="w-4 h-4" />
            {saved ? 'Saved' : 'Save Scholarship'}
          </Button>
          {scholarship.application_link && (
            <Button
              onClick={() => window.open(scholarship.application_link, '_blank')}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              Apply Now
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
