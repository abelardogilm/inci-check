import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { LanguageToggle } from '../ui/LanguageToggle'
import { useAuth } from './AuthContext'
import { BottomNav } from './BottomNav'

export function AppLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { logout } = useAuth()

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-2xl items-center justify-between px-5 pt-5 md:px-6 md:pt-12">
        <Link to="/home" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <span
            aria-hidden="true"
            className="flex size-6 items-center justify-center bg-ink font-mono text-sm text-paper"
          >
            i
          </span>
          inci-check
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <nav aria-label={t('nav.main')} className="hidden items-center gap-4 md:flex">
            <Link to="/home" className="text-ink-muted hover:text-ink">
              {t('nav.home')}
            </Link>
            <Link to="/scan" className="text-ink-muted hover:text-ink">
              {t('nav.scan')}
            </Link>
            <Link to="/allergens" className="text-ink-muted hover:text-ink">
              {t('nav.myAllergens')}
            </Link>
          </nav>
          <LanguageToggle />
          <Button variant="ghost" onClick={logout}>
            {t('nav.logOut')}
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-5 pt-6 pb-36 md:px-6 md:pb-12">{children}</main>
      <BottomNav />
    </div>
  )
}
