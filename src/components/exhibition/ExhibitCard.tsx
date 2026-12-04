'use client'

import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { IntegrityBar } from '@/src/components/exhibition/IntegrityBar'
import { useExhibitActions } from '@/src/hooks/useExhibitRecords'
import { useI18n } from '@/src/hooks/useI18n'
import { CATEGORY_META } from '@/src/lib/categories'
import { RESTORED_INTEGRITY, type ExhibitRecord } from '@/src/lib/exhibits'
import { useMuseumStore } from '@/src/lib/store'
import { pick } from '@/src/lib/text'
import { cn } from '@/lib/utils'

interface ExhibitCardProps {
  exhibit: ExhibitRecord
  onOpen: (id: string) => void
}

export function ExhibitCard({ exhibit, onOpen }: ExhibitCardProps) {
  const { lang, t } = useI18n()
  const { restore } = useExhibitActions()
  const pending = useMuseumStore(state =>
    state.pendingActions.some(action => action.exhibitId === exhibit.id),
  )
  const { icon: CategoryIcon, labelKey } = CATEGORY_META[exhibit.category]
  const future = exhibit.era === 'future'
  const restored = exhibit.integrity >= RESTORED_INTEGRITY
  const actionLabel = restored ? t('restoredLabel') : t(future ? 'restoreAction' : 'endorseAction')

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm transition-colors hover:border-primary/50">
      <div className="flex items-start justify-between gap-3">
        <time dateTime={String(exhibit.year)} className="font-heading text-3xl font-bold tabular-nums">
          {exhibit.year}
        </time>
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-xs font-semibold',
            future ? 'bg-signal/15 text-signal-text' : 'bg-primary/10 text-primary',
          )}
        >
          {t(future ? 'badgeFuture' : 'badgeArchive')}
        </span>
      </div>

      <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <CategoryIcon aria-hidden="true" className="size-4" />
        {t(labelKey)}
      </p>
      <h3 className="mt-2 font-heading text-xl leading-snug font-semibold text-balance">
        {pick(exhibit.title, lang)}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {pick(exhibit.summary, lang)}
      </p>

      <div className="mt-5">
        <IntegrityBar value={exhibit.integrity} />
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
        <Button variant="ghost" size="sm" onClick={() => onOpen(exhibit.id)}>
          {t('detailsButton')}
        </Button>
        <Button
          size="sm"
          variant={restored ? 'secondary' : 'default'}
          disabled={restored}
          onClick={() => restore(exhibit.id)}
        >
          {restored && <Check aria-hidden="true" />}
          {actionLabel}
        </Button>
      </div>

      {pending && <p className="mt-3 text-xs font-medium text-brass-text">{t('pendingBadge')}</p>}
    </article>
  )
}
