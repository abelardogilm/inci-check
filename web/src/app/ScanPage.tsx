import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'
import { FormError } from '../ui/FormError'
import { CameraIcon, CloseIcon, ImageIcon } from '../ui/icons'
import * as api from './api'
import { AppLayout } from './AppLayout'
import { CaptureCard } from './CaptureCard'
import { ScanResultView } from './ScanResultView'
import { useAuth } from './AuthContext'

export function ScanPage() {
  const { t } = useTranslation()
  const { token } = useAuth()
  const [images, setImages] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<api.ScanResult | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const handledLocation = useRef<string | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  const previews = useMemo(() => images.map((image) => URL.createObjectURL(image)), [images])
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

  useEffect(() => {
    resultRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [result])

  // Photos chosen with the camera buttons elsewhere in the app arrive as router state.
  useEffect(() => {
    const photos = (location.state as { photos?: File[] } | null)?.photos
    if (!photos?.length || handledLocation.current === location.key) return

    handledLocation.current = location.key
    setImages((current) => [...current, ...photos])
    setResult(null)
    setError(null)
    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  function handleFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? [])
    setImages((current) => [...current, ...chosen])
    setResult(null)
    setError(null)
    event.target.value = ''
  }

  function handleRemove(index: number) {
    setImages((current) => current.filter((_, i) => i !== index))
  }

  function handleReset() {
    setImages([])
    setResult(null)
    setError(null)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (images.length === 0) return

    setSubmitting(true)
    setError(null)
    setResult(null)

    try {
      const scanResult = await api.submitScan(token!, images)
      setResult(scanResult)
    } catch {
      setError(t('scan.error'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppLayout>
      <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight">{t('scan.title')}</h1>
      <p className="mt-3 text-base leading-relaxed text-ink-muted">{t('scan.subtitle')}</p>

      {images.length === 0 ? (
        <CaptureCard onFilesSelected={handleFilesSelected} />
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <ul className="grid grid-cols-3 gap-3">
            {images.map((image, index) => (
              <li key={`${image.name}-${index}`} className="relative aspect-square">
                <img
                  src={previews[index]}
                  alt={image.name}
                  className="size-full border border-line object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  aria-label={t('scan.removePhoto', { name: image.name })}
                  className="absolute -top-2 -right-2 flex size-8 items-center justify-center border border-line bg-white text-ink-muted transition-colors before:absolute before:-inset-2 before:content-[''] hover:border-flag hover:text-flag"
                >
                  <CloseIcon size={16} />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex gap-3">
            <label className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 border border-ink px-3 text-center text-sm leading-tight font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-scan">
              <CameraIcon size={20} />
              {t('scan.takePhoto')}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFilesSelected}
                aria-label={t('scan.takePhoto')}
                className="sr-only"
              />
            </label>
            <label className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 border border-ink px-3 text-center text-sm leading-tight font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-scan">
              <ImageIcon size={20} />
              {t('scan.chooseFromLibrary')}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesSelected}
                aria-label={t('scan.chooseFromLibrary')}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="h-14 flex-1 bg-scan text-base font-semibold text-white transition-colors hover:bg-scan/90 disabled:opacity-60"
            >
              {submitting ? t('scan.scanning') : t('scan.scan')}
            </button>
            <Button type="button" variant="ghost" onClick={handleReset} className="h-14">
              {t('scan.newScan')}
            </Button>
          </div>
        </form>
      )}

      {error && (
        <div className="mt-4">
          <FormError>{error}</FormError>
        </div>
      )}

      {result && (
        <div ref={resultRef}>
          <ScanResultView result={result} />
        </div>
      )}
    </AppLayout>
  )
}
