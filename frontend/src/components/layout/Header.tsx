import { useTranslation } from 'react-i18next'
import { Compass } from 'lucide-react'
import Button from '../common/Button'

export default function Header() {
  const { t, i18n } = useTranslation()

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'te' : 'en'
    i18n.changeLanguage(newLang)
    localStorage.setItem('language', newLang)
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <nav className="container flex items-center justify-between py-4">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2 font-semibold text-xl">
          <Compass className="w-8 h-8 text-blue-600" />
          <span className="hidden sm:inline text-blue-900">{t('appTitle')}</span>
        </a>

        {/* Navigation Links */}
        <div className="flex items-center gap-6">
          <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors">
            {t('header.about')}
          </a>

          {/* Language Toggle */}
          <Button variant="outline" size="sm" onClick={toggleLanguage}>
            {i18n.language === 'en' ? 'తెలుగు' : 'English'}
          </Button>
        </div>
      </nav>
    </header>
  )
}
