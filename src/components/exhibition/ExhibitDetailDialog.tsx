'use client'

import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { IntegrityBar } from '@/src/components/exhibition/IntegrityBar'
import { Modal } from '@/src/components/ui/Modal'
import { useExhibitActions } from '@/src/hooks/useExhibitRecords'
import { useI18n } from '@/src/hooks/useI18n'
import { CATEGORY_META } from '@/src/lib/categories'
import { RESTORED_INTEGRITY, type ExhibitRecord } from '@/src/lib/exhibits'
import { pick } from '@/src/lib/text'

interface ExhibitDetailDialogProps {
  exhibit: ExhibitRecord | null
  onClose: () => void
}

export function ExhibitDetailDialog({ exhibit, onClose }: ExhibitDetailDialogProps) {
  return (
    <Modal open={exhibit !== null} onClose={onClose} labelledBy="exhibit-detail-title">
      {exhibit && <ExhibitDetailContent exhibit={exhibit} onClose={onClose} />}
    </Modal>
  )
}

function ExhibitDetailContent({ exhibit, onClose }: { exhibit: ExhibitRecord; onClose: () => void }) {
  const { lang, t } = useI18n()
  const { restore } = useExhibitActions()
  const { icon: CategoryIcon, labelKey } = CATEGORY_META[exhibit.category]
  const restored = exhibit.integrity >= RESTORED_INTEGRITY
  const actionLabel = restored ? t('restoredLabel') : t(exhibit.era === 'future' ? 'restoreAction' : 'endorseAction')

  return (
    <article className="p-6 sm:p-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <CategoryIcon aria-hidden="true" className="size-4" />
            {t(labelKey)} · <time dateTime={String(exhibit.year)} className="tabular-nums">{exhibit.year}</time>
          </p>
          <h2 id="exhibit-detail-title" className="mt-2 font-heading text-3xl leading-tight font-bold text-balance">
            {pick(exhibit.title, lang)}
          </h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label={t('detailClose')}>
          <X aria-hidden="true" />
        </Button>
      </header>

      <p className="mt-4 text-base leading-relaxed text-muted-foreground">{pick(exhibit.summary, lang)}</p>
      <div className="mt-6">
        <IntegrityBar value={exhibit.integrity} />
      </div>

      <section aria-labelledby="detail-story-title" className="mt-8 space-y-2">
        <h3 id="detail-story-title" className="font-heading text-lg font-semibold">
          {t('detailStory')}
        </h3>
        <p className="leading-relaxed">{pick(exhibit.story, lang)}</p>
      </section>

      {exhibit.impact.length > 0 && (
        <section aria-labelledby="detail-impact-title" className="mt-8">
          <h3 id="detail-impact-title" className="font-heading text-lg font-semibold">
            {t('detailImpact')}
          </h3>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {exhibit.impact.map(metric => (
              <div key={metric.label.fr} className="rounded-xl bg-muted p-4">
                <dt className="text-xs text-muted-foreground">{pick(metric.label, lang)}</dt>
                <dd className="mt-1 font-heading text-2xl font-bold tabular-nums">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {exhibit.fiche.length > 0 && (
        <section aria-labelledby="detail-fiche-title" className="mt-8">
          <h3 id="detail-fiche-title" className="font-heading text-lg font-semibold">
            {t('detailFiche')}
          </h3>
          <dl className="mt-3 divide-y divide-border rounded-xl border border-border">
            {exhibit.fiche.map(entry => (
              <div key={entry.label.fr} className="grid gap-1 p-3 sm:grid-cols-[10rem_1fr]">
                <dt className="text-sm text-muted-foreground">{pick(entry.label, lang)}</dt>
                <dd className="font-mono text-sm font-medium">{pick(entry.value, lang)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <footer className="mt-8 flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          {t('detailClose')}
        </Button>
        <Button
          variant={restored ? 'secondary' : 'default'}
          disabled={restored}
          onClick={() => restore(exhibit.id)}
        >
          {restored && <Check aria-hidden="true" />}
          {actionLabel}
        </Button>
      </footer>
    </article>
  )
}
