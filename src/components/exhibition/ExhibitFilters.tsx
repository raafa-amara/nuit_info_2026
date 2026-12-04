'use client'

import { Button } from '@/components/ui/button'
import { useI18n } from '@/src/hooks/useI18n'
import { CATEGORY_IDS, CATEGORY_META } from '@/src/lib/categories'
import type { CategoryFilter, EraFilter, ExhibitFilters as Filters } from '@/src/lib/exhibits'
import type { MessageKey } from '@/src/lib/i18n'
import { FIELD_CLASS } from '@/src/lib/styles'

interface ExhibitFiltersProps {
  filters: Filters
  onChange: (next: Filters) => void
}

const ERA_OPTIONS: { value: EraFilter; labelKey: MessageKey }[] = [
  { value: 'all', labelKey: 'eraAll' },
  { value: 'archive', labelKey: 'eraArchive' },
  { value: 'future', labelKey: 'eraFuture' },
]

export function ExhibitFilters({ filters, onChange }: ExhibitFiltersProps) {
  const { t } = useI18n()

  return (
    <form
      role="search"
      onSubmit={event => event.preventDefault()}
      className="grid gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto_14rem] lg:items-end"
    >
      <div className="space-y-1.5">
        <label htmlFor="exhibit-search" className="text-sm font-medium">
          {t('searchLabel')}
        </label>
        <input
          id="exhibit-search"
          type="search"
          value={filters.query}
          onChange={event => onChange({ ...filters, query: event.target.value })}
          placeholder={t('searchPlaceholder')}
          className={FIELD_CLASS}
        />
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">{t('eraLabel')}</legend>
        <div className="flex flex-wrap gap-2">
          {ERA_OPTIONS.map(option => {
            const active = filters.era === option.value
            return (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={active ? 'default' : 'outline'}
                aria-pressed={active}
                onClick={() => onChange({ ...filters, era: option.value })}
              >
                {t(option.labelKey)}
              </Button>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="exhibit-category" className="text-sm font-medium">
          {t('categoryLabel')}
        </label>
        <select
          id="exhibit-category"
          value={filters.category}
          onChange={event => onChange({ ...filters, category: event.target.value as CategoryFilter })}
          className={FIELD_CLASS}
        >
          <option value="all">{t('categoryAll')}</option>
          {CATEGORY_IDS.map(id => (
            <option key={id} value={id}>
              {t(CATEGORY_META[id].labelKey)}
            </option>
          ))}
        </select>
      </div>
    </form>
  )
}
