import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Compass, LogOut } from 'lucide-react'
import Button from '../common/Button'

export default function Header() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    setIsLoggedIn(!!token)
    
    if (token) {
      // Try to fetch user info (would be from /api/auth/me in real implementation)
      // For now, just show logged-in state
      setUserName('Student')
    }
  }, [])

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'te' : 'en'
    i18n.changeLanguage(newLang)
    localStorage.setItem('language', newLang)
  }

  const handleLogout = async () => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
      } catch (error) {
        console.error('Logout error:', error)
      }
    }
    localStorage.removeItem('accessToken')
    setIsLoggedIn(false)
    navigate('/')
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <nav className="container flex items-center justify-between py-4">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2 font-semibold text-xl hover:opacity-80 transition-opacity">
          <Compass className="w-8 h-8 text-blue-600" />
          <span className="hidden sm:inline text-blue-900">{t('appTitle')}</span>
        </a>

        {/* Navigation Links */}
        <div className="flex items-center gap-4 md:gap-6">
          <a href="/#about" className="text-gray-700 hover:text-blue-600 transition-colors text-sm md:text-base">
            {t('header.about')}
          </a>

          {isLoggedIn && (
            <a href="/dashboard" className="text-gray-700 hover:text-blue-600 transition-colors text-sm md:text-base">
              Dashboard
            </a>
          )}

          {/* Language Toggle */}
          <Button variant="outline" size="sm" onClick={toggleLanguage} className="text-xs md:text-sm">
            {i18n.language === 'en' ? 'తెలుగు' : 'English'}
          </Button>

          {/* Auth Buttons */}
          {!isLoggedIn ? (
            <>
              <Button size="sm" variant="outline" onClick={() => navigate('/login')}>
                {t('header.login')}
              </Button>
              <Button size="sm" onClick={() => navigate('/register')}>
                {t('header.signup')}
              </Button>
            </>
          ) : (
            <>
              <span className="text-sm text-gray-700">Hi, {userName}</span>
              <Button size="sm" variant="outline" onClick={handleLogout} className="flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                {t('header.logout')}
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
