'use client'

import { useI18n } from '@/src/hooks/useI18n'
import type { ExhibitRecord } from '@/src/lib/exhibits'
import { pick } from '@/src/lib/text'
import { cn } from '@/lib/utils'

const TIMELINE_START = 2006
const TIMELINE_END = 2046
const PRESENT_YEAR = 2026
const TICKS = [2006, 2016, 2026, 2036, 2046]

function toPercent(year: number): number {
  return ((year - TIMELINE_START) / (TIMELINE_END - TIMELINE_START)) * 100
}

interface TimelineStripProps {
  exhibits: ExhibitRecord[]
  onSelect: (id: string) => void
}

export function TimelineStrip({ exhibits, onSelect }: TimelineStripProps) {
  const { lang, t } = useI18n()
  const presentPosition = toPercent(PRESENT_YEAR)

  return (
    <section aria-label={t('timelineLabel')} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-end gap-4 text-xs font-medium text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-primary" />
          {t('legendArchive')}
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-signal" />
          {t('legendFuture')}
        </span>
      </div>

      <div className="relative mx-3 mt-10 h-12 sm:mx-6">
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary/35" />
        <div
          aria-hidden="true"
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-signal/70"
          style={{ left: `${presentPosition}%`, right: 0 }}
        />
        <div
          aria-hidden="true"
          className="absolute top-[-1.5rem] bottom-0 w-px bg-foreground/60"
          style={{ left: `${presentPosition}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute -top-7 -translate-x-1/2 text-xs font-semibold whitespace-nowrap"
          style={{ left: `${presentPosition}%` }}
        >
          {t('timelineToday')}
        </span>

        {exhibits.map(exhibit => (
          <button
            key={exhibit.id}
            type="button"
            onClick={() => onSelect(exhibit.id)}
            aria-label={`${exhibit.year} · ${pick(exhibit.title, lang)}`}
            className={cn(
              'absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              exhibit.era === 'archive' ? 'bg-primary' : 'bg-signal',
            )}
            style={{ left: `${toPercent(exhibit.year)}%` }}
          />
        ))}
      </div>

      <div aria-hidden="true" className="relative mx-3 mt-3 h-5 text-xs text-muted-foreground sm:mx-6">
        {TICKS.map(year => (
          <span
            key={year}
            className="absolute -translate-x-1/2 tabular-nums"
            style={{ left: `${toPercent(year)}%` }}
          >
            {year}
          </span>
        ))}
      </div>
    </section>
  )
}
