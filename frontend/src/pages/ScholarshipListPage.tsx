import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Search, IndianRupee, Calendar, Building2, Bookmark } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Scholarship {
  id: string
  name: string
  description?: string
  amount: number
  award_frequency?: string
  application_deadline?: string
  provider: string
}

export default function ScholarshipListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [scholarships, setScholarships] = useState<Scholarship[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [minAmount, setMinAmount] = useState(searchParams.get('min_amount') || '')
  const [maxAmount, setMaxAmount] = useState(searchParams.get('max_amount') || '')
  const [saved, setSaved] = useState<Set<string>>(new Set())

  const isLoggedIn = !!localStorage.getItem('accessToken')

  useEffect(() => {
    const fetchScholarships = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams({
          limit: '20',
          ...(search && { search }),
          ...(minAmount && { min_amount: minAmount }),
          ...(maxAmount && { max_amount: maxAmount }),
        })

        const res = await fetch(`/api/scholarships?${params}`)
        if (res.ok) {
          const data = await res.json()
          setScholarships(data.scholarships || [])
        }
      } catch (error) {
        console.error('Error fetching scholarships:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchScholarships()
  }, [search, minAmount, maxAmount])

  useEffect(() => {
    if (isLoggedIn) {
      fetch('/api/scholarships/user/saved', {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      })
        .then((r) => r.json())
        .then((data) => {
          setSaved(new Set((data.saved || []).map((s: any) => s.scholarship?.id)))
        })
        .catch(console.error)
    }
  }, [isLoggedIn])

  const handleSave = async (scholarshipId: string) => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    try {
      await fetch('/api/scholarships/saved', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({ scholarship_id: scholarshipId }),
      })

      const newSaved = new Set(saved)
      newSaved.add(scholarshipId)
      setSaved(newSaved)
    } catch (error) {
      console.error('Error saving scholarship:', error)
    }
  }

  const formatAmount = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`
    }
    return `₹${(amount / 1000).toFixed(0)}K`
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 text-gray-900">Scholarship Finder</h1>
          <p className="text-xl text-gray-600 max-w-2xl">
            Discover scholarships and financial aid opportunities for your education in Andhra Pradesh
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search scholarships..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Amount filters */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Min Amount (₹)</label>
              <input
                type="number"
                placeholder="e.g., 10000"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Amount (₹)</label>
              <input
                type="number"
                placeholder="e.g., 500000"
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>

          {(search || minAmount || maxAmount) && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSearch('')
                setMinAmount('')
                setMaxAmount('')
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading scholarships...</p>
          </div>
        )}

        {/* Scholarships Grid */}
        {!loading && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {scholarships.map((scholarship) => (
                <Card key={scholarship.id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => navigate(`/scholarships/${scholarship.id}`)}
                    >
                      <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                        {scholarship.name}
                      </h3>
                      <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        {scholarship.provider}
                      </p>
                    </div>

                    {isLoggedIn && (
                      <button
                        onClick={() => handleSave(scholarship.id)}
                        className="ml-2 text-gray-400 hover:text-teal-600"
                      >
                        <Bookmark
                          className={`w-5 h-5 ${saved.has(scholarship.id) ? 'fill-current text-teal-600' : ''}`}
                        />
                      </button>
                    )}
                  </div>

                  {scholarship.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{scholarship.description}</p>
                  )}

                  <div className="space-y-2 mb-4 text-sm text-gray-700">
                    <div className="flex items-center gap-2 font-semibold text-green-600">
                      <IndianRupee className="w-4 h-4" />
                      {formatAmount(scholarship.amount)}
                      {scholarship.award_frequency && (
                        <span className="text-xs text-gray-600 font-normal">
                          ({scholarship.award_frequency.toLowerCase()})
                        </span>
                      )}
                    </div>
                    {scholarship.application_deadline && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>Deadline: {new Date(scholarship.application_deadline).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  <Button
                    size="sm"
                    onClick={() => navigate(`/scholarships/${scholarship.id}`)}
                    className="w-full"
                  >
                    View Details
                  </Button>
                </Card>
              ))}
            </div>

            {scholarships.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No scholarships found</p>
                <Button
                  className="mt-4"
                  onClick={() => {
                    setSearch('')
                    setMinAmount('')
                    setMaxAmount('')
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
