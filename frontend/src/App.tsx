import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import CareerExplorerPage from './pages/CareerExplorerPage'
import CareerDetailPage from './pages/CareerDetailPage'
import CareerComparisonPage from './pages/CareerComparisonPage'
import CareerAssessmentPage from './pages/CareerAssessmentPage'
import InstitutionsListPage from './pages/InstitutionsListPage'
import InstitutionDetailPage from './pages/InstitutionDetailPage'
import ScholarshipListPage from './pages/ScholarshipListPage'
import ScholarshipDetailPage from './pages/ScholarshipDetailPage'
import RoadmapListPage from './pages/RoadmapListPage'
import RoadmapDetailPage from './pages/RoadmapDetailPage'
import './App.css'

function App() {
  const { i18n } = useTranslation()

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-white">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/careers" element={<CareerExplorerPage />} />
            <Route path="/careers/compare" element={<CareerComparisonPage />} />
            <Route path="/careers/:slug" element={<CareerDetailPage />} />
            <Route path="/assessment" element={<CareerAssessmentPage />} />
            <Route path="/institutions" element={<InstitutionsListPage />} />
            <Route path="/institutions/:slug" element={<InstitutionDetailPage />} />
            <Route path="/scholarships" element={<ScholarshipListPage />} />
            <Route path="/scholarships/:id" element={<ScholarshipDetailPage />} />
            <Route path="/roadmaps" element={<RoadmapListPage />} />
            <Route path="/roadmaps/:id" element={<RoadmapDetailPage />} />
            <Route
              path="*"
              element={
                <div className="container py-16 text-center">
                  <h1 className="text-4xl font-bold mb-4">Page Not Found</h1>
                  <p className="text-gray-600 mb-8">
                    The page you are looking for does not exist.
                  </p>
                  <a href="/" className="text-blue-600 hover:text-blue-700 font-semibold">
                    Return to Home
                  </a>
                </div>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

export default App
