import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../ui/Button'
import { CloseIcon, PlusIcon } from '../ui/icons'
import { TextField } from '../ui/TextField'
import * as api from './api'
import { AppLayout } from './AppLayout'
import { useAuth } from './AuthContext'

function sortByName(allergens: api.Allergen[]) {
  return [...allergens].sort((a, b) => a.name.localeCompare(b.name))
}

export function AllergensPage() {
  const { t } = useTranslation()
  const { token } = useAuth()
  const [catalog, setCatalog] = useState<api.Allergen[]>([])
  const [mine, setMine] = useState<api.Allergen[]>([])
  const [query, setQuery] = useState('')

  const refresh = useCallback(async () => {
    const [catalogResult, mineResult] = await Promise.all([
      api.listCatalog(token!),
      api.listMyAllergens(token!),
    ])
    setCatalog(sortByName(catalogResult))
    setMine(sortByName(mineResult))
  }, [token])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function handleAdd(allergenId: number) {
    await api.addMyAllergen(token!, allergenId)
    await refresh()
  }

  async function handleRemove(allergenId: number) {
    await api.removeMyAllergen(token!, allergenId)
    await refresh()
  }

  const myIds = new Set(mine.map((allergen) => allergen.id))
  const addable = catalog.filter((allergen) => !myIds.has(allergen.id))
  const search = query.trim().toLowerCase()
  const matches = addable.filter((allergen) => allergen.name.toLowerCase().includes(search))

  return (
    <AppLayout>
      <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight">
        {t('allergens.title')}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-ink-muted">{t('allergens.subtitle')}</p>

      <h2 className="mt-8 flex items-baseline gap-2 text-xl font-semibold tracking-tight">
        {t('allergens.myList')}{' '}
        <span className="font-mono text-sm font-normal text-ink-muted">{mine.length}</span>
      </h2>
      {mine.length === 0 ? (
        <p className="mt-3 border border-dashed border-line p-4 text-ink-muted">
          {t('allergens.empty')}
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {mine.map((allergen) => (
            <li
              key={allergen.id}
              className="flex items-center justify-between gap-2 border border-line bg-white pl-4"
            >
              <span className="py-3 font-mono text-sm break-words">{allergen.name}</span>
              <button
                type="button"
                onClick={() => handleRemove(allergen.id)}
                aria-label={t('allergens.remove', { name: allergen.name })}
                className="flex size-11 shrink-0 items-center justify-center text-ink-muted transition-colors hover:text-flag"
              >
                <CloseIcon size={20} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 flex items-baseline gap-2 text-xl font-semibold tracking-tight">
        {t('allergens.addTitle')}{' '}
        <span className="font-mono text-sm font-normal text-ink-muted">{addable.length}</span>
      </h2>
      {addable.length === 0 ? (
        <p className="mt-3 text-ink-muted">{t('allergens.allAdded')}</p>
      ) : (
        <>
          <div className="sticky top-0 z-[5] -mx-5 bg-paper px-5 py-3 md:-mx-6 md:px-6">
            <TextField
              type="search"
              label={t('allergens.search')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full"
            />
          </div>
          {matches.length === 0 ? (
            <p className="mt-3 text-ink-muted">{t('allergens.noMatches')}</p>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {matches.map((allergen) => (
                <li key={allergen.id} className="flex items-center justify-between gap-3 py-1.5">
                  <span className="font-mono text-sm break-words">{allergen.name}</span>
                  <Button
                    variant="ghost"
                    onClick={() => handleAdd(allergen.id)}
                    className="flex h-11 shrink-0 items-center gap-1.5"
                  >
                    <PlusIcon size={18} />
                    {t('allergens.add')}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </AppLayout>
  )
}
