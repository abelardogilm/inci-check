import { useCallback, useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import * as api from './api'
import { AppLayout } from './AppLayout'
import { CaptureCard } from './CaptureCard'
import { useAuth } from './AuthContext'
import { useScanPhotoPicker } from './useScanPhotoPicker'

export function HomePage() {
  const { t } = useTranslation()
  const { token } = useAuth()
  const [email, setEmail] = useState<string | null>(null)
  const pickPhotos = useScanPhotoPicker()

  const loadProfile = useCallback(async () => {
    const profile = await api.getProfile(token!)
    setEmail(profile.email)
  }, [token])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  return (
    <AppLayout>
      <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight">{t('home.title')}</h1>
      <p className="mt-3 text-base leading-relaxed text-ink-muted">{t('home.subtitle')}</p>

      <CaptureCard onFilesSelected={pickPhotos} />

      {email && (
        <p className="mt-8 text-sm text-ink-muted">
          <Trans
            i18nKey="home.loggedInAs"
            values={{ email }}
            components={{ email: <span className="font-mono text-ink" /> }}
          />
        </p>
      )}
    </AppLayout>
  )
}
