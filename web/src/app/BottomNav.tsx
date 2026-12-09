import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'
import { CameraIcon, HomeIcon, ListIcon } from '../ui/icons'
import { useScanPhotoPicker } from './useScanPhotoPicker'

const itemClass = ({ isActive }: { isActive: boolean }) =>
  `flex flex-1 flex-col items-center gap-1 pt-2.5 text-xs ${
    isActive ? 'font-bold text-scan' : 'font-medium text-ink-muted'
  }`

/** Mobile navigation. The centre button opens the camera from any screen. */
export function BottomNav() {
  const { t } = useTranslation()
  const pickPhotos = useScanPhotoPicker()

  return (
    <nav
      aria-label={t('nav.main')}
      className="fixed inset-x-0 bottom-0 z-10 flex h-[84px] items-start border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <NavLink to="/home" className={itemClass}>
        <HomeIcon />
        {t('nav.home')}
      </NavLink>
      <label className="-mt-6 flex flex-1 cursor-pointer flex-col items-center gap-1 text-xs font-bold text-ink has-[:focus-visible]:underline">
        <span className="box-content flex size-16 items-center justify-center rounded-full border-4 border-paper bg-scan text-white shadow-lg">
          <CameraIcon size={28} />
        </span>
        {t('nav.scan')}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          aria-label={t('nav.scanLabel')}
          onChange={pickPhotos}
          className="sr-only"
        />
      </label>
      <NavLink to="/allergens" className={itemClass}>
        <ListIcon />
        {t('nav.myAllergens')}
      </NavLink>
    </nav>
  )
}
