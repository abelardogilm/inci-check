import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../ui/Button'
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
      <h1 className="text-3xl font-semibold tracking-tight">{t('allergens.title')}</h1>
      <p className="mt-2 text-ink-muted">{t('allergens.subtitle')}</p>

      {mine.length === 0 ? (
        <p className="mt-6 text-ink-muted">{t('allergens.empty')}</p>
      ) : (
        <ul className="mt-6 flex flex-wrap gap-2">
          {mine.map((allergen) => (
            <li
              key={allergen.id}
              className="flex items-center gap-2 border border-line px-3 py-1 font-mono text-sm text-ink-muted"
            >
              {allergen.name}
              <button
                type="button"
                onClick={() => handleRemove(allergen.id)}
                aria-label={t('allergens.remove', { name: allergen.name })}
                className="text-ink-muted transition-colors hover:text-flag"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 text-xl font-semibold tracking-tight">{t('allergens.addTitle')}</h2>
      {addable.length === 0 ? (
        <p className="mt-4 text-ink-muted">{t('allergens.allAdded')}</p>
      ) : (
        <>
          <div className="mt-4">
            <TextField
              type="search"
              label={t('allergens.search')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full"
            />
          </div>
          {matches.length === 0 ? (
            <p className="mt-4 text-ink-muted">{t('allergens.noMatches')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-line border-t border-line">
              {matches.map((allergen) => (
                <li key={allergen.id} className="flex items-center justify-between py-2">
                  <span>{allergen.name}</span>
                  <Button variant="ghost" onClick={() => handleAdd(allergen.id)}>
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
