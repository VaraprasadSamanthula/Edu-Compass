import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Search, MapPin, Building2, Bookmark } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Institution {
  id: string
  name: string
  slug: string
  city: string
  district: string
  is_government: boolean
  institution_type: string
  average_fees?: number
}

export default function InstitutionsListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [institutions, setInstitutions] = useState<Institution[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [district, setDistrict] = useState(searchParams.get('district') || '')
  const [instType, setInstType] = useState(searchParams.get('type') || '')
  const [saved, setSaved] = useState<Set<string>>(new Set())

  const isLoggedIn = !!localStorage.getItem('accessToken')

  const institutionTypes = ['Engineering College', 'Polytechnic', 'ITI', 'University']
  const districts = ['Hyderabad', 'Visakhapatnam', 'Vijayawada', 'Warangal', 'Nellore']

  useEffect(() => {
    const fetchInstitutions = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams({
          limit: '20',
          ...(search && { search }),
          ...(district && { district }),
          ...(instType && { type: instType }),
        })

        const res = await fetch(`/api/institutions?${params}`)
        if (res.ok) {
          const data = await res.json()
          setInstitutions(data.institutions || [])
        }
      } catch (error) {
        console.error('Error fetching institutions:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchInstitutions()
  }, [search, district, instType])

  useEffect(() => {
    if (isLoggedIn) {
      fetch('/api/institutions/user/saved', {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      })
        .then((r) => r.json())
        .then((data) => {
          setSaved(new Set((data.saved || []).map((s: any) => s.institution?.id)))
        })
        .catch(console.error)
    }
  }, [isLoggedIn])

  const handleSave = async (institutionId: string) => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    try {
      await fetch('/api/institutions/saved', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({ institutionId }),
      })

      const newSaved = new Set(saved)
      newSaved.add(institutionId)
      setSaved(newSaved)
    } catch (error) {
      console.error('Error saving institution:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 text-gray-900">Institution Explorer</h1>
          <p className="text-xl text-gray-600 max-w-2xl">
            Explore government colleges, polytechnics, ITIs and universities in Andhra Pradesh
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search institution..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filter buttons */}
          <div className="flex flex-wrap gap-2">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={instType}
              onChange={(e) => setInstType(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">All Types</option>
              {institutionTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            {(search || district || instType) && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSearch('')
                  setDistrict('')
                  setInstType('')
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading institutions...</p>
          </div>
        )}

        {/* Institutions Grid */}
        {!loading && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {institutions.map((inst) => (
                <Card key={inst.id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => navigate(`/institutions/${inst.slug}`)}
                    >
                      <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                        {inst.name}
                      </h3>
                      <p className="text-xs text-blue-600 mt-1">
                        {inst.is_government ? '🏛️ Government' : '🏢 Private'}
                      </p>
                    </div>

                    {isLoggedIn && (
                      <button
                        onClick={() => handleSave(inst.id)}
                        className="ml-2 text-gray-400 hover:text-teal-600"
                      >
                        <Bookmark
                          className={`w-5 h-5 ${saved.has(inst.id) ? 'fill-current text-teal-600' : ''}`}
                        />
                      </button>
                    )}
                  </div>

                  <div className="space-y-1 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>
                        {inst.city}, {inst.district}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Building2 className="w-4 h-4" />
                      <span>{inst.institution_type}</span>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    onClick={() => navigate(`/institutions/${inst.slug}`)}
                    className="w-full"
                  >
                    View Details
                  </Button>
                </Card>
              ))}
            </div>

            {institutions.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No institutions found</p>
                <Button
                  className="mt-4"
                  onClick={() => {
                    setSearch('')
                    setDistrict('')
                    setInstType('')
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
