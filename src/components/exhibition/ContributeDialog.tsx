'use client'

import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/src/components/ui/Modal'
import { useExhibitActions } from '@/src/hooks/useExhibitRecords'
import { useI18n } from '@/src/hooks/useI18n'
import { CATEGORY_IDS, CATEGORY_META } from '@/src/lib/categories'
import { type ContributionErrors, FUTURE_YEARS, validateContribution } from '@/src/lib/exhibits'
import { FIELD_CLASS } from '@/src/lib/styles'
import type { Category } from '@/src/types/museum'

interface ContributeDialogProps {
  open: boolean
  onClose: () => void
}

export function ContributeDialog({ open, onClose }: ContributeDialogProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="contribute-title">
      {open && <ContributeForm onDone={onClose} />}
    </Modal>
  )
}

function ContributeForm({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const { contribute } = useExhibitActions()
  const [title, setTitle] = useState('')
  const [year, setYear] = useState(String(FUTURE_YEARS.first + 4))
  const [category, setCategory] = useState<Category>('tech')
  const [summary, setSummary] = useState('')
  const [errors, setErrors] = useState<ContributionErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = { title: title.trim(), summary: summary.trim(), year: Number(year), category }
    const nextErrors = validateContribution(input)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    contribute(input)
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6 sm:p-8">
      <div>
        <h2 id="contribute-title" className="font-heading text-2xl font-bold">
          {t('contributeTitle')}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t('contributeIntro')}</p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contribute-title-input" className="text-sm font-medium">
          {t('fieldTitle')}
        </label>
        <input
          id="contribute-title-input"
          value={title}
          onChange={event => setTitle(event.target.value)}
          aria-invalid={errors.title || undefined}
          aria-describedby={errors.title ? 'contribute-title-error' : undefined}
          className={FIELD_CLASS}
        />
        {errors.title && (
          <p id="contribute-title-error" className="text-sm text-destructive">
            {t('errTitle')}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contribute-year" className="text-sm font-medium">
            {t('fieldYear')}
          </label>
          <input
            id="contribute-year"
            type="number"
            inputMode="numeric"
            min={FUTURE_YEARS.first}
            max={FUTURE_YEARS.last}
            step={1}
            value={year}
            onChange={event => setYear(event.target.value)}
            aria-invalid={errors.year || undefined}
            aria-describedby={errors.year ? 'contribute-year-error' : undefined}
            className={FIELD_CLASS}
          />
          {errors.year && (
            <p id="contribute-year-error" className="text-sm text-destructive">
              {t('errYear')}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contribute-category" className="text-sm font-medium">
            {t('fieldCategory')}
          </label>
          <select
            id="contribute-category"
            value={category}
            onChange={event => setCategory(event.target.value as Category)}
            className={FIELD_CLASS}
          >
            {CATEGORY_IDS.map(id => (
              <option key={id} value={id}>
                {t(CATEGORY_META[id].labelKey)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contribute-summary" className="text-sm font-medium">
          {t('fieldSummary')}
        </label>
        <textarea
          id="contribute-summary"
          rows={4}
          value={summary}
          onChange={event => setSummary(event.target.value)}
          aria-invalid={errors.summary || undefined}
          aria-describedby={errors.summary ? 'contribute-summary-error' : undefined}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />
        {errors.summary && (
          <p id="contribute-summary-error" className="text-sm text-destructive">
            {t('errSummary')}
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onDone}>
          {t('cancelAction')}
        </Button>
        <Button type="submit">{t('submitContribution')}</Button>
      </div>
    </form>
  )
}
