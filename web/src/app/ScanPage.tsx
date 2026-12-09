import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, buttonBase, buttonVariants } from '../ui/Button'
import { FormError } from '../ui/FormError'
import * as api from './api'
import { AppLayout } from './AppLayout'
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
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const libraryInputRef = useRef<HTMLInputElement>(null)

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
    if (cameraInputRef.current) cameraInputRef.current.value = ''
    if (libraryInputRef.current) libraryInputRef.current.value = ''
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
      <h1 className="text-3xl font-semibold tracking-tight">{t('scan.title')}</h1>
      <p className="mt-2 text-ink-muted">{t('scan.subtitle')}</p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col items-center gap-3 border border-dashed border-line px-6 py-8 text-center">
          <span className="font-medium text-ink">{t('scan.addPhoto')}</span>
          <div className="mt-2 flex gap-3">
            <label
              htmlFor="camera-photo"
              className={`${buttonBase} ${buttonVariants.primary} cursor-pointer`}
            >
              {t('scan.takePhoto')}
              <input
                ref={cameraInputRef}
                id="camera-photo"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFilesSelected}
                aria-label={t('scan.takePhoto')}
                className="sr-only"
              />
            </label>
            <label
              htmlFor="library-photos"
              className={`${buttonBase} ${buttonVariants.ghost} cursor-pointer`}
            >
              {t('scan.chooseFromLibrary')}
              <input
                ref={libraryInputRef}
                id="library-photos"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesSelected}
                aria-label={t('scan.chooseFromLibrary')}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {images.length > 0 && (
          <ul className="flex flex-wrap gap-3">
            {images.map((image, index) => (
              <li key={`${image.name}-${index}`} className="relative">
                <img
                  src={previews[index]}
                  alt={image.name}
                  className="h-20 w-20 border border-line object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  aria-label={t('scan.removePhoto', { name: image.name })}
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center border border-line bg-paper text-ink-muted transition-colors hover:border-flag hover:text-flag"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={images.length === 0 || submitting}>
            {submitting ? t('scan.scanning') : t('scan.scan')}
          </Button>
          {(images.length > 0 || result || error) && (
            <Button type="button" variant="ghost" onClick={handleReset}>
              {t('scan.newScan')}
            </Button>
          )}
        </div>
      </form>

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
