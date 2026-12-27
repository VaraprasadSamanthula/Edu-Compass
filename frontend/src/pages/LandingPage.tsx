import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Compass, BookOpen, Users, Target } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'

export default function LandingPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-900 to-teal-700 text-white py-16 md:py-24">
        <div className="container text-center">
          <Compass className="w-16 h-16 mx-auto mb-6 compass-spin" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">{t('landing.hero.title')}</h1>
          <p className="text-lg md:text-xl text-blue-50 mb-8 max-w-2xl mx-auto">
            {t('landing.hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-teal-500 hover:bg-teal-600 text-white font-semibold" onClick={() => navigate('/careers')}>
              {t('landing.cta.explore')}
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-900 font-semibold" onClick={() => navigate('/register?role=mentor')}>
              {t('landing.cta.mentor')}
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="about" className="py-16 md:py-24 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">{t('landing.about.title')}</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('landing.about.description')}</p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6">
              <BookOpen className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Career Exploration</h3>
              <p className="text-gray-600 text-sm">
                Discover diverse career pathways and educational opportunities aligned with your interests.
              </p>
            </Card>

            <Card className="p-6">
              <Target className="w-10 h-10 text-teal-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Personalized Guidance</h3>
              <p className="text-gray-600 text-sm">
                Get affordable, tailored recommendations based on your goals and financial situation.
              </p>
            </Card>

            <Card className="p-6">
              <Users className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Expert Mentorship</h3>
              <p className="text-gray-600 text-sm">
                Connect with verified professionals and alumni who guide your journey.
              </p>
            </Card>

            <Card className="p-6">
              <Compass className="w-10 h-10 text-teal-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Roadmap Planning</h3>
              <p className="text-gray-600 text-sm">
                Create a personalized career roadmap with milestones and actionable steps.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-900 text-white py-16">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to explore your future?</h2>
          <p className="text-lg text-blue-50 mb-8">
            Join government school students across Andhra Pradesh in discovering their perfect career path.
          </p>
          <Button size="lg" className="bg-teal-500 hover:bg-teal-600 text-white font-semibold" onClick={() => navigate('/login')}>
            Get Started Today
          </Button>
        </div>
      </section>
    </>
  )
}
