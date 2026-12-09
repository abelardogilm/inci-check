import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { InfoIcon, WarnIcon } from '../ui/icons'
import type { ScanResult } from './api'

function AlertCard({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="alert" className="mt-4 border-[1.5px] border-flag bg-flag-muted p-4">
      <p className="flex items-center gap-3 font-bold">
        <span className="text-flag">
          <WarnIcon size={26} />
        </span>
        {title}
      </p>
      {children && <p className="mt-2 text-sm leading-relaxed">{children}</p>}
    </div>
  )
}

// Information, never reassurance: nothing here may read as "this product is safe".
function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="mt-4 border border-line bg-white p-4">
      <p className="flex items-center gap-3 font-bold">
        <span className="text-ink-muted">
          <InfoIcon size={26} />
        </span>
        {title}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{children}</p>
    </div>
  )
}

export function ScanResultView({ result }: { result: ScanResult }) {
  const { t } = useTranslation()
  const mine = result.allergens
    .filter((allergen) => allergen.in_my_list)
    .sort((a, b) => a.name.localeCompare(b.name))
  const others = result.allergens
    .filter((allergen) => !allergen.in_my_list)
    .sort((a, b) => a.name.localeCompare(b.name))
  const unread = result.images_failed + result.images_unreadable

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-semibold tracking-tight">{t('scan.result')}</h2>
      <p className="mt-1 text-sm text-ink-muted">
        {t('scan.readCount', {
          processed: result.images_processed - result.images_unreadable,
          total: result.images_processed + result.images_failed,
        })}
      </p>

      {mine.length > 0 && (
        <AlertCard title={t('scan.summary.mine', { count: mine.length })}>
          {t('scan.summary.checkAdvice')}
        </AlertCard>
      )}
      {mine.length === 0 && others.length > 0 && (
        <InfoCard title={t('scan.summary.noneMineTitle')}>{t('scan.summary.noneMine')}</InfoCard>
      )}

      {result.status !== 'ok' && (
        <AlertCard title={t(`scan.statusTitle.${result.status}`)}>
          {t(`scan.status.${result.status}`)}
        </AlertCard>
      )}
      {result.status === 'ok' && unread > 0 && (
        <AlertCard title={t('scan.somePhotosUnreadTitle')}>{t('scan.somePhotosUnread')}</AlertCard>
      )}

      {result.allergens.length === 0 && result.status === 'ok' && (
        <InfoCard title={t('scan.noneTitle')}>{t('scan.noAllergens')}</InfoCard>
      )}

      {result.allergens.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2">
          {mine.map((allergen) => (
            <li
              key={allergen.id}
              className="flex items-center justify-between gap-3 bg-flag px-4 py-3.5 text-white"
            >
              <span className="font-mono font-bold break-words">{allergen.name}</span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs font-bold">
                <WarnIcon size={18} />
                {t('scan.inYourList')}
              </span>
            </li>
          ))}
          {others.map((allergen) => (
            <li
              key={allergen.id}
              className="flex items-center justify-between gap-3 border border-line bg-white px-4 py-3"
            >
              <span className="font-mono text-sm break-words">{allergen.name}</span>
              <span className="shrink-0 text-xs text-ink-muted">{t('scan.notInYourList')}</span>
            </li>
          ))}
        </ul>
      )}

      {result.extracted_text.length > 0 && (
        <details className="mt-6 border border-line p-3 text-sm">
          <summary className="cursor-pointer text-ink-muted">{t('scan.debugToggle')}</summary>
          <ul className="mt-3 flex flex-col gap-3">
            {result.extracted_text.map((text, index) => (
              <li key={index} className="font-mono whitespace-pre-wrap text-ink-muted">
                <span className="text-ink">{t('scan.debugImage', { index: index + 1 })}</span>{' '}
                {text || t('scan.debugNoText')}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
