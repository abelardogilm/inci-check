import { useCallback, useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { CameraIcon, ImageIcon } from '../ui/icons'
import * as api from './api'
import { AppLayout } from './AppLayout'
import { useAuth } from './AuthContext'
import { useScanPhotoPicker } from './useScanPhotoPicker'

const stripes = 'repeating-linear-gradient(90deg, #15201b 0 5px, #33443b 5px 7px)'
const corner = 'absolute size-6 border-scan'
const fauxLine = 'absolute left-8 h-1.5 bg-ink-soft'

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

      <label className="relative mt-6 block h-72 cursor-pointer overflow-hidden bg-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-scan">
        <div className="h-7" style={{ backgroundImage: stripes }} />
        <div className="absolute inset-x-5 top-[52px] h-28 border border-ink-soft" />
        <div className={`${fauxLine} top-[66px] w-36`} />
        <div className={`${fauxLine} top-[84px] w-60`} />
        <div className={`${fauxLine} top-[102px] w-52`} />
        <div className={`${fauxLine} top-[120px] w-64`} />
        <div className={`${fauxLine} top-[138px] w-28`} />
        <div className={`${corner} top-11 left-3.5 border-t-[3px] border-l-[3px]`} />
        <div className={`${corner} top-11 right-3.5 border-t-[3px] border-r-[3px]`} />
        <div className={`${corner} top-[150px] left-3.5 border-b-[3px] border-l-[3px]`} />
        <div className={`${corner} top-[150px] right-3.5 border-r-[3px] border-b-[3px]`} />
        <div className="absolute inset-x-0 bottom-5 flex flex-col items-center gap-2 text-white">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-scan">
            <CameraIcon size={32} />
          </span>
          <span className="text-lg font-semibold">{t('scan.takePhoto')}</span>
        </div>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          aria-label={t('scan.takePhoto')}
          onChange={pickPhotos}
          className="sr-only"
        />
      </label>

      <label className="mt-3.5 flex h-[52px] cursor-pointer items-center justify-center gap-2.5 border border-ink font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-scan">
        <ImageIcon size={22} />
        {t('scan.chooseFromLibrary')}
        <input
          type="file"
          accept="image/*"
          multiple
          aria-label={t('scan.chooseFromLibrary')}
          onChange={pickPhotos}
          className="sr-only"
        />
      </label>

      <ul className="mt-4 flex flex-wrap gap-2">
        {(['tipLight', 'tipStraight', 'tipHeader'] as const).map((tip) => (
          <li
            key={tip}
            className="border border-line px-2.5 py-1.5 font-mono text-xs text-ink-muted"
          >
            {t(`home.${tip}`)}
          </li>
        ))}
      </ul>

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
