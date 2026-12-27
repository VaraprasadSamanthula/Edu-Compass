import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bookmark, BookmarkCheck } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Career {
  id: string
  title: string
  slug: string
  short_description: string
  category: { name: string; slug: string }
}

interface Category {
  id: string
  name: string
  slug: string
  icon_name?: string
}

export default function CareerExplorerPage() {
  const navigate = useNavigate()
  const [careers, setCareers] = useState<Career[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredCareers, setFilteredCareers] = useState<Career[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [savedCareers, setSavedCareers] = useState<Set<string>>(new Set())
  const isLoggedIn = !!localStorage.getItem('accessToken')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [careersRes, categoriesRes] = await Promise.all([
          fetch('/api/careers?limit=100'),
          fetch('/api/careers/categories'),
        ])

        if (careersRes.ok) {
          const data = await careersRes.json()
          setCareers(data.careers || [])
          setFilteredCareers(data.careers || [])
        }

        if (categoriesRes.ok) {
          const data = await categoriesRes.json()
          setCategories(data)
        }

        // Fetch saved careers if logged in
        if (isLoggedIn) {
          const savedRes = await fetch('/api/careers/user/saved', {
            headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
          })
          if (savedRes.ok) {
            const data = await savedRes.json()
            setSavedCareers(
              new Set(
                (data.saved || []).map((item: any) => item.career_id)
              )
            )
          }
        }
      } catch (error) {
        console.error('Error fetching careers:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [isLoggedIn])

  // Filter careers
  useEffect(() => {
    let filtered = careers

    if (selectedCategory) {
      filtered = filtered.filter((c) => c.category.slug === selectedCategory)
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(term) ||
          c.short_description.toLowerCase().includes(term)
      )
    }

    setFilteredCareers(filtered)
  }, [searchTerm, selectedCategory, careers])

  const handleSaveCareer = async (careerId: string) => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    try {
      const method = savedCareers.has(careerId) ? 'DELETE' : 'POST'
      const endpoint =
        method === 'DELETE'
          ? `/api/careers/saved/${careerId}`
          : '/api/careers/saved'

      const response = await fetch(endpoint, {
        method,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          ...(method === 'POST' && { 'Content-Type': 'application/json' }),
        },
        ...(method === 'POST' && { body: JSON.stringify({ careerId }) }),
      })

      if (response.ok) {
        const newSaved = new Set(savedCareers)
        if (method === 'DELETE') {
          newSaved.delete(careerId)
        } else {
          newSaved.add(careerId)
        }
        setSavedCareers(newSaved)
      }
    } catch (error) {
      console.error('Error saving career:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading careers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4 text-gray-900">Explore Careers</h1>
          <p className="text-xl text-gray-600 max-w-2xl">
            Discover diverse career paths aligned with your interests and educational journey.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search careers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="mb-8">
            <h3 className="font-semibold text-gray-900 mb-3">Filter by Category</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={selectedCategory === '' ? 'primary' : 'outline'}
                onClick={() => setSelectedCategory('')}
              >
                All Careers
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  size="sm"
                  variant={selectedCategory === cat.slug ? 'primary' : 'outline'}
                  onClick={() => setSelectedCategory(cat.slug)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Career Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCareers.map((career) => (
            <Card key={career.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div
                  className="cursor-pointer flex-1"
                  onClick={() => navigate(`/careers/${career.slug}`)}
                >
                  <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                    {career.title}
                  </h3>
                  <p className="text-sm text-blue-600 mt-1">{career.category.name}</p>
                </div>
                {isLoggedIn && (
                  <button
                    onClick={() => handleSaveCareer(career.id)}
                    className="ml-2 text-gray-400 hover:text-teal-600 transition-colors"
                  >
                    {savedCareers.has(career.id) ? (
                      <BookmarkCheck className="w-6 h-6 text-teal-600" />
                    ) : (
                      <Bookmark className="w-6 h-6" />
                    )}
                  </button>
                )}
              </div>

              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {career.short_description}
              </p>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => navigate(`/careers/${career.slug}`)}
                  className="flex-1"
                >
                  Learn More
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {filteredCareers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No careers found matching your search.</p>
            <Button
              className="mt-4"
              onClick={() => {
                setSearchTerm('')
                setSelectedCategory('')
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}

        {!isLoggedIn && (
          <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Save Your Favorite Careers</h3>
            <p className="text-gray-600 mb-4">Log in to bookmark careers and track your favorites.</p>
            <Button onClick={() => navigate('/login')}>Log In Now</Button>
          </div>
        )}
      </div>
    </div>
  )
}
