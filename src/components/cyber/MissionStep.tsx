'use client'

import { Check, Lightbulb, Lock } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/src/hooks/useI18n'
import { isCorrectAnswer } from '@/src/lib/ctf'
import { museumActions } from '@/src/lib/store'
import { FIELD_CLASS } from '@/src/lib/styles'
import { cn } from '@/lib/utils'

interface MissionStepProps {
  index: number
  solvedSteps: number
  title: string
  brief: string
  hint: string
  answerLabel: string
  children?: ReactNode
}

type Feedback = 'idle' | 'error'

export function MissionStep({ index, solvedSteps, title, brief, hint, answerLabel, children }: MissionStepProps) {
  const { t } = useI18n()
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<Feedback>('idle')
  const [hintOpen, setHintOpen] = useState(false)

  const status = index < solvedSteps ? 'done' : index === solvedSteps ? 'active' : 'locked'
  const stepId = `mission-step-${index + 1}`
  const inputId = `${stepId}-answer`
  const feedbackId = `${stepId}-feedback`
  const hintId = `${stepId}-hint`

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status !== 'active') return
    if (isCorrectAnswer(index, answer)) {
      museumActions.completeStep()
      setAnswer('')
      setFeedback('idle')
    } else {
      setFeedback('error')
    }
  }

  const isLocked = status === 'locked'
  const isDone = status === 'done'

  return (
    <section
      aria-labelledby={`${stepId}-title`}
      className={cn(
        'rounded-2xl border p-6 transition-colors',
        isDone ? 'border-signal/60 bg-signal/5' : 'border-border bg-card',
        isLocked && 'opacity-70',
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
          {t('stepLabel', { n: index + 1 })}
        </p>
        {isDone && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-signal px-2.5 py-1 text-xs font-semibold text-signal-foreground">
            <Check aria-hidden="true" className="size-3.5" />
            {t('stepDone')}
          </span>
        )}
        {isLocked && (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock aria-hidden="true" className="size-3.5" />
            {t('stepLocked')}
          </span>
        )}
      </header>

      <h3 id={`${stepId}-title`} className="mt-2 font-heading text-2xl font-semibold">
        {title}
      </h3>
      <p className="mt-2 leading-relaxed text-muted-foreground">{brief}</p>

      {children && <div className="mt-5">{children}</div>}

      {isDone ? (
        <p id={feedbackId} role="status" className="mt-4 text-sm font-medium text-signal-text">
          {t('answerSuccess')}
        </p>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <label htmlFor={inputId} className="text-sm font-medium">
                {answerLabel}
              </label>
              <input
                id={inputId}
                value={answer}
                disabled={isLocked}
                autoComplete="off"
                spellCheck={false}
                onChange={event => {
                  setAnswer(event.target.value)
                  setFeedback('idle')
                }}
                aria-invalid={feedback === 'error' || undefined}
                aria-describedby={feedbackId}
                className={FIELD_CLASS}
              />
            </div>
            <Button type="submit" disabled={isLocked}>
              {t('submitAnswer')}
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="ghost"
              size="sm"
              disabled={isLocked}
              aria-expanded={hintOpen}
              aria-controls={hintId}
              onClick={() => setHintOpen(open => !open)}
            >
              <Lightbulb aria-hidden="true" />
              {hintOpen ? t('hintHide') : t('hintShow')}
            </Button>
            <p
              id={feedbackId}
              role="status"
              aria-live="polite"
              className={cn('text-sm font-medium', feedback === 'error' && 'text-destructive')}
            >
              {feedback === 'error' ? t('answerError') : ''}
            </p>
          </div>

          {hintOpen && (
            <p id={hintId} className="mt-3 rounded-lg bg-muted p-3 text-sm leading-relaxed">
              {hint}
            </p>
          )}
        </>
      )}
    </section>
  )
}
