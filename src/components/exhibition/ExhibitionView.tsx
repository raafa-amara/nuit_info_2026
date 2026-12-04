'use client'

import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ContributeDialog } from '@/src/components/exhibition/ContributeDialog'
import { ExhibitCard } from '@/src/components/exhibition/ExhibitCard'
import { ExhibitDetailDialog } from '@/src/components/exhibition/ExhibitDetailDialog'
import { ExhibitFilters } from '@/src/components/exhibition/ExhibitFilters'
import { TimelineStrip } from '@/src/components/exhibition/TimelineStrip'
import { useExhibitRecords } from '@/src/hooks/useExhibitRecords'
import { useI18n } from '@/src/hooks/useI18n'
import { DEFAULT_FILTERS, filterRecords, type ExhibitFilters as Filters } from '@/src/lib/exhibits'

export function ExhibitionView() {
  const { lang, t } = useI18n()
  const records = useExhibitRecords()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [contributeOpen, setContributeOpen] = useState(false)

  const visible = useMemo(() => filterRecords(records, filters, lang), [records, filters, lang])
  const selected = records.find(record => record.id === selectedId) ?? null

  return (
    <section id="exposition" aria-labelledby="exhibition-title" className="mt-16 scroll-mt-28 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h2 id="exhibition-title" className="font-heading text-3xl font-bold sm:text-4xl">
            {t('exhibitionTitle')}
          </h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{t('exhibitionIntro')}</p>
        </div>
        <Button onClick={() => setContributeOpen(true)}>
          <Plus aria-hidden="true" />
          {t('contributeButton')}
        </Button>
      </div>

      <ExhibitFilters filters={filters} onChange={setFilters} />
      <TimelineStrip exhibits={visible} onSelect={setSelectedId} />

      <p role="status" className="text-sm text-muted-foreground">
        {t('resultsCount', { count: visible.length })}
      </p>

      {visible.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map(record => (
            <li key={record.id}>
              <ExhibitCard exhibit={record} onOpen={setSelectedId} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-muted-foreground">{t('emptyState')}</p>
          <Button variant="outline" className="mt-4" onClick={() => setFilters(DEFAULT_FILTERS)}>
            {t('resetFilters')}
          </Button>
        </div>
      )}

      <ExhibitDetailDialog exhibit={selected} onClose={() => setSelectedId(null)} />
      <ContributeDialog open={contributeOpen} onClose={() => setContributeOpen(false)} />
    </section>
  )
}
