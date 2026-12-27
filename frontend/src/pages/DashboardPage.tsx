import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Button from '../components/common/Button'

interface CurrentUser {
  id: string
  email: string
  full_name?: string
  role?: string
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('accessToken')
        if (!token) {
          navigate('/login')
          return
        }

        const response = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem('accessToken')
            navigate('/login')
            return
          }
          throw new Error('Failed to fetch user')
        }

        const data = await response.json()
        setUser(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [navigate])

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      localStorage.removeItem('accessToken')
      navigate('/login')
    } catch (err) {
      console.error('Logout error', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600 text-center">
          <p className="mb-4">{error}</p>
          <Button onClick={() => navigate('/')}>Return Home</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome, {user?.full_name || user?.email}!
              </h1>
              <p className="text-gray-600">
                {user?.role ? `Role: ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}` : 'Pending role approval'}
              </p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>

          <div className="border-t pt-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">My Dashboard</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {user?.role === 'student' && (
                <>
                  <div className="p-6 bg-blue-50 rounded-lg border border-blue-200 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigate('/careers')}>
                    <h3 className="font-semibold text-blue-900 mb-2">Career Exploration</h3>
                    <p className="text-sm text-blue-700 mb-4">Explore 50+ career profiles</p>
                    <Button size="sm" onClick={() => navigate('/careers')}>Explore Careers</Button>
                  </div>
                  <div className="p-6 bg-teal-50 rounded-lg border border-teal-200 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigate('/roadmaps')}>
                    <h3 className="font-semibold text-teal-900 mb-2">My Roadmap</h3>
                    <p className="text-sm text-teal-700 mb-4">Create and track your career path</p>
                    <Button size="sm" onClick={() => navigate('/roadmaps')}>View Roadmap</Button>
                  </div>
                  <div className="p-6 bg-emerald-50 rounded-lg border border-emerald-200 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigate('/scholarships')}>
                    <h3 className="font-semibold text-emerald-900 mb-2">Scholarships</h3>
                    <p className="text-sm text-emerald-700 mb-4">Find financial aid opportunities</p>
                    <Button size="sm" onClick={() => navigate('/scholarships')}>Find Scholarships</Button>
                  </div>
                  <div className="p-6 bg-orange-50 rounded-lg border border-orange-200 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigate('/institutions')}>
                    <h3 className="font-semibold text-orange-900 mb-2">Institutions</h3>
                    <p className="text-sm text-orange-700 mb-4">Browse colleges, polytechnics & ITIs</p>
                    <Button size="sm" onClick={() => navigate('/institutions')}>Browse Institutions</Button>
                  </div>
                  <div className="p-6 bg-purple-50 rounded-lg border border-purple-200 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigate('/assessment')}>
                    <h3 className="font-semibold text-purple-900 mb-2">Career Assessment</h3>
                    <p className="text-sm text-purple-700 mb-4">Take a guided assessment</p>
                    <Button size="sm" onClick={() => navigate('/assessment')}>Take Assessment</Button>
                  </div>
                </>
              )}

              {user?.role === 'mentor' && (
                <>
                  <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">My Profile</h3>
                    <p className="text-sm text-blue-700 mb-4">Update your specializations</p>
                    <Button disabled size="sm">Edit Profile</Button>
                  </div>
                  <div className="p-6 bg-teal-50 rounded-lg border border-teal-200">
                    <h3 className="font-semibold text-teal-900 mb-2">My Mentees</h3>
                    <p className="text-sm text-teal-700 mb-4">Coming in Phase 5</p>
                    <Button disabled size="sm">View Mentees</Button>
                  </div>
                </>
              )}

              {user?.role === 'guardian' && (
                <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-blue-900 mb-2">Student Progress</h3>
                  <p className="text-sm text-blue-700 mb-4">Coming in Phase 7</p>
                  <Button disabled size="sm">View Progress</Button>
                </div>
              )}

              {!user?.role && (
                <div className="p-6 bg-yellow-50 rounded-lg border border-yellow-200">
                  <h3 className="font-semibold text-yellow-900 mb-2">Account Status</h3>
                  <p className="text-sm text-yellow-700">Your account is awaiting admin approval.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Email:</span>
              <span className="font-medium text-gray-900">{user?.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">User ID:</span>
              <span className="font-mono text-gray-900 text-xs break-all">{user?.id}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Status:</span>
              <span className="text-gray-900">
                {user?.role ? '✓ Approved' : '⏳ Pending Approval'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
