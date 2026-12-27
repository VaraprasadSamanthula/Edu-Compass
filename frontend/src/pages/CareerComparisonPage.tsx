import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, X } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

interface Career {
  id: string
  title: string
  slug: string
  short_description: string
  description?: string
  category: { name: string; slug: string }
  pathways?: Array<{ title: string; duration: string }>
  exams?: Array<{ name: string }>
  skills?: Array<{ name: string; proficiency_level: string }>
}

export default function CareerComparisonPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const careerIds = searchParams.get('with')?.split(',') || []
  const [careers, setCareers] = useState<Career[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCareers = async () => {
      try {
        setLoading(true)
        const fetchedCareers: Career[] = []

        for (const id of careerIds) {
          if (!id.trim()) continue
          // Try to fetch by ID first, if that fails try by slug
          let response = await fetch(`/api/careers/${id}`)
          if (response.ok) {
            fetchedCareers.push(await response.json())
          }
        }

        setCareers(fetchedCareers)
      } catch (error) {
        console.error('Error fetching careers for comparison:', error)
      } finally {
        setLoading(false)
      }
    }

    if (careerIds.length > 0) {
      fetchCareers()
    } else {
      setLoading(false)
    }
  }, [careerIds])

  const handleRemoveCareer = (id: string) => {
    const remaining = careers.filter((c) => c.id !== id)
    if (remaining.length === 0) {
      navigate('/careers')
    } else {
      const newIds = remaining.map((c) => c.id).join(',')
      navigate(`/careers/compare?with=${newIds}`)
    }
  }

  const handleAddAnother = () => {
    navigate('/careers')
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
            <p className="mt-4 text-gray-600">Loading careers...</p>
          </div>
        </div>
      </div>
    )
  }

  if (careers.length < 2) {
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
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Careers to Compare</h2>
            <p className="text-gray-600 mb-4">Please select at least 2 careers to compare.</p>
            <Button onClick={() => navigate('/careers')}>Explore Careers</Button>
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Career Comparison</h1>
          <p className="text-lg text-gray-600">
            Compare {careers.length} careers side-by-side to make an informed decision.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/4">Aspect</th>
                {careers.map((career) => (
                  <th key={career.id} className="px-6 py-4 text-left">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-gray-900">{career.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{career.category.name}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveCareer(career.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors ml-2"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Overview */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900 bg-gray-50">Overview</td>
                {careers.map((career) => (
                  <td key={career.id} className="px-6 py-4 text-gray-700 text-sm">
                    {career.short_description}
                  </td>
                ))}
              </tr>

              {/* Educational Pathways */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900 bg-gray-50">Pathways</td>
                {careers.map((career) => (
                  <td key={career.id} className="px-6 py-4 text-sm">
                    {career.pathways && career.pathways.length > 0 ? (
                      <ul className="space-y-2">
                        {career.pathways.map((pathway, idx) => (
                          <li key={idx}>
                            <p className="font-medium text-gray-900">{pathway.title}</p>
                            <p className="text-gray-600 text-xs">{pathway.duration}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-500">Not specified</p>
                    )}
                  </td>
                ))}
              </tr>

              {/* Required Exams */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900 bg-gray-50">Entrance Exams</td>
                {careers.map((career) => (
                  <td key={career.id} className="px-6 py-4 text-sm">
                    {career.exams && career.exams.length > 0 ? (
                      <ul className="space-y-1">
                        {career.exams.map((exam, idx) => (
                          <li key={idx} className="text-gray-900">
                            • {exam.name}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-500">Not required</p>
                    )}
                  </td>
                ))}
              </tr>

              {/* Required Skills */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900 bg-gray-50">Skills</td>
                {careers.map((career) => (
                  <td key={career.id} className="px-6 py-4 text-sm">
                    {career.skills && career.skills.length > 0 ? (
                      <div className="space-y-2">
                        {career.skills.map((skill, idx) => (
                          <div key={idx} className="flex justify-between items-center">
                            <span className="text-gray-900">{skill.name}</span>
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              {skill.proficiency_level}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">None specified</p>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4 justify-center">
          <Button onClick={handleAddAnother} variant="outline">
            Add Another Career
          </Button>
          <Button onClick={() => navigate('/careers')}>
            Back to Explorer
          </Button>
        </div>

        {/* Mobile Note */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center md:hidden">
          <p className="text-sm text-gray-700">
            💡 Tip: Scroll horizontally to see all careers in the comparison table
          </p>
        </div>
      </div>
    </div>
  )
}
