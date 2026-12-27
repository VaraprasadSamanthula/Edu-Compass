import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Globe,
  Award,
  Bookmark,
  Share2,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Program {
  id: string
  name: string
  level: string
  duration_years: number
  eligibility_criteria?: string
  avg_placement_success_rate?: number
}

interface Institution {
  id: string
  name: string
  slug: string
  city: string
  district: string
  state: string
  address?: string
  phone?: string
  email?: string
  website_url?: string
  is_government: boolean
  affiliation?: string
  nba_accredited: boolean
  nirf_ranked: boolean
  programs: Program[]
  average_fees?: number
  scholarship_opportunities?: string
}

export default function InstitutionDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const [institution, setInstitution] = useState<Institution | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const fetchInstitution = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/institutions/${slug}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        })
        if (res.ok) {
          const data = await res.json()
          setInstitution(data)
        } else if (res.status === 404) {
          setError('Institution not found')
        } else {
          setError('Failed to load institution details')
        }
      } catch (err) {
        console.error('Error fetching institution:', err)
        setError('Failed to load institution details')
      } finally {
        setLoading(false)
      }
    }

    if (slug) fetchInstitution()
  }, [slug])

  const handleSave = async () => {
    if (!institution) return

    try {
      const res = await fetch('/api/institutions/saved', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({ institution_id: institution.id }),
      })

      if (res.ok) {
        setSaved(true)
      }
    } catch (err) {
      console.error('Error saving institution:', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading institution...</p>
        </div>
      </div>
    )
  }

  if (error || !institution) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container max-w-4xl">
          <button
            onClick={() => navigate('/institutions')}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Institutions
          </button>
          <Card className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">{error || 'Institution not found'}</p>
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
          onClick={() => navigate('/institutions')}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Institutions
        </button>

        {/* Title Section */}
        <Card className="p-8 mb-8">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    institution.is_government
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {institution.is_government ? 'Government' : 'Private'}
                </span>
                {institution.nba_accredited && (
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                    NBA Accredited
                  </span>
                )}
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{institution.name}</h1>
              <div className="flex items-center gap-2 text-blue-600 mb-4">
                <MapPin className="w-4 h-4" />
                <span>
                  {institution.city}, {institution.district}, {institution.state}
                </span>
              </div>
            </div>
            <button
              onClick={handleSave}
              className={`p-3 rounded-full transition-colors ${
                saved
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-gray-100 text-gray-400 hover:text-blue-600'
              }`}
            >
              <Bookmark className="w-5 h-5" fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Description */}
          {institution.affiliation && (
            <p className="text-gray-700 mb-4">Affiliation: {institution.affiliation}</p>
          )}

          {/* Contact Info */}
          <div className="space-y-2 mb-6 text-sm">
            {institution.address && (
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                <span className="text-gray-600">{institution.address}</span>
              </div>
            )}
            {institution.phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gray-400" />
                <a href={`tel:${institution.phone}`} className="text-blue-600 hover:underline">
                  {institution.phone}
                </a>
              </div>
            )}
            {institution.email && (
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gray-400" />
                <a href={`mailto:${institution.email}`} className="text-blue-600 hover:underline">
                  {institution.email}
                </a>
              </div>
            )}
            {institution.website_url && (
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-gray-400" />
                <a
                  href={institution.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Visit Website
                </a>
              </div>
            )}
          </div>

          {/* Recognition Badges */}
          <div className="flex gap-3">
            {institution.nirf_ranked && (
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded">
                <CheckCircle className="w-4 h-4" />
                NIRF Ranked
              </div>
            )}
            {institution.nba_accredited && (
              <div className="flex items-center gap-2 text-sm text-purple-700 bg-purple-50 px-3 py-2 rounded">
                <Award className="w-4 h-4" />
                NBA Accredited
              </div>
            )}
          </div>
        </Card>

        {/* Programs */}
        {institution.programs && institution.programs.length > 0 && (
          <Card className="p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Programs Offered</h2>
            <div className="space-y-4">
              {institution.programs.map((program) => (
                <div key={program.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{program.name}</h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {program.level} • {program.duration_years} years
                      </p>
                    </div>
                    {program.avg_placement_success_rate && (
                      <span className="text-sm font-semibold text-green-600">
                        {program.avg_placement_success_rate}% placed
                      </span>
                    )}
                  </div>
                  {program.eligibility_criteria && (
                    <p className="text-sm text-gray-600">
                      Eligibility: {program.eligibility_criteria}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Fees & Scholarships */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {institution.average_fees && (
            <Card className="p-6 bg-blue-50 border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Average Fees</h3>
              <p className="text-2xl font-bold text-blue-600">
                ₹{(institution.average_fees / 100000).toFixed(1)}L
              </p>
              <p className="text-xs text-blue-800 mt-2">per year (approximate)</p>
            </Card>
          )}

          {institution.scholarship_opportunities && (
            <Card className="p-6 bg-green-50 border border-green-200">
              <h3 className="font-semibold text-green-900 mb-2">Scholarships Available</h3>
              <p className="text-sm text-green-800">{institution.scholarship_opportunities}</p>
            </Card>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <Button onClick={handleSave} variant="outline" className="flex-1 flex items-center justify-center gap-2">
            <Bookmark className="w-4 h-4" />
            {saved ? 'Saved' : 'Save Institution'}
          </Button>
          {institution.website_url && (
            <Button onClick={() => window.open(institution.website_url, '_blank')} className="flex-1 flex items-center justify-center gap-2">
              <Globe className="w-4 h-4" />
              Visit Website
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
