'use client'

import { X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/src/components/ui/Modal'
import { CATEGORY_IDS, CATEGORY_META } from '@/src/lib/categories'
import { EXHIBITS } from '@/src/data/exhibits'
import { type MessageKey, translate } from '@/src/lib/i18n'
import { buildQuiz, QUIZ_LENGTH } from '@/src/lib/quiz'
import { useMuseumStore } from '@/src/lib/store'
import { pick } from '@/src/lib/text'
import type { Category, Lang } from '@/src/types/museum'
import { cn } from '@/lib/utils'

interface FamilyQuizDialogProps {
  open: boolean
  onClose: () => void
}

export function FamilyQuizDialog({ open, onClose }: FamilyQuizDialogProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="family-title">
      {open && <FamilyBreakContent onClose={onClose} />}
    </Modal>
  )
}

const EMPTY_FOUND: Record<Category, boolean> = { ecology: false, health: false, tech: false, society: false }
const LANGUAGE_OPTIONS: { value: Lang; label: string }[] = [
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'English' },
]

function FamilyBreakContent({ onClose }: { onClose: () => void }) {
  const storeLang = useMuseumStore(state => state.lang)
  const [quizLang, setQuizLang] = useState<Lang>(storeLang)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [found, setFound] = useState<Record<Category, boolean>>(EMPTY_FOUND)

  const questions = useMemo(() => buildQuiz(EXHIBITS, QUIZ_LENGTH), [])
  const question = questions[questionIndex]
  const t = (key: MessageKey, values?: Record<string, string | number>) => translate(quizLang, key, values)

  function answer(index: number) {
    if (choice !== null) return
    setChoice(index)
    if (index === question.correctIndex) setScore(current => current + 1)
  }

  function goNext() {
    if (questionIndex + 1 >= questions.length) {
      setFinished(true)
      return
    }
    setQuestionIndex(index => index + 1)
    setChoice(null)
  }

  function replay() {
    setQuestionIndex(0)
    setChoice(null)
    setScore(0)
    setFinished(false)
  }

  function toggleFound(category: Category) {
    setFound(current => ({ ...current, [category]: !current[category] }))
  }

  const answered = choice !== null

  return (
    <article className="p-6 sm:p-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 id="family-title" className="font-heading text-2xl font-bold">
            {t('familyTitle')}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t('familyIntro')}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label={t('detailClose')}>
          <X aria-hidden="true" />
        </Button>
      </header>

      <div role="group" aria-label={t('quizLanguage')} className="mt-5 flex gap-2">
        {LANGUAGE_OPTIONS.map(option => (
          <Button
            key={option.value}
            size="sm"
            variant={quizLang === option.value ? 'default' : 'outline'}
            aria-pressed={quizLang === option.value}
            onClick={() => setQuizLang(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <section aria-labelledby="quiz-title" className="mt-8 space-y-4">
        <h3 id="quiz-title" className="font-heading text-xl font-semibold">
          {t('quizTitle')}
        </h3>

        {finished ? (
          <div className="space-y-4 rounded-xl bg-muted p-5">
            <p role="status" className="font-heading text-2xl font-bold">
              {t('quizScore', { score, total: questions.length })}
            </p>
            <Button variant="outline" onClick={replay}>
              {t('quizReplay')}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {t('quizProgress', { current: questionIndex + 1, total: questions.length })}
            </p>
            <p className="font-heading text-lg font-semibold text-balance">
              {t('quizQuestion', { title: pick(question.exhibit.title, quizLang) })}
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {question.choices.map((year, index) => {
                const isCorrect = index === question.correctIndex
                const isChosen = index === choice
                return (
                  <button
                    key={`${questionIndex}-${year}`}
                    type="button"
                    disabled={answered}
                    onClick={() => answer(index)}
                    className={cn(
                      'rounded-xl border px-4 py-3 text-center font-heading text-lg font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      answered && isCorrect && 'border-signal bg-signal/15',
                      answered && isChosen && !isCorrect && 'border-destructive bg-destructive/10',
                      !answered && 'border-border hover:border-primary/60',
                      answered && !isCorrect && !isChosen && 'border-border opacity-60',
                    )}
                  >
                    {year}
                  </button>
                )
              })}
            </div>
            {answered && (
              <p role="status" className="text-sm font-medium">
                {choice === question.correctIndex
                  ? t('quizRight')
                  : t('quizWrong', { year: question.exhibit.year })}
              </p>
            )}
            <Button disabled={!answered} onClick={goNext}>
              {questionIndex + 1 >= questions.length ? t('quizFinish') : t('quizNext')}
            </Button>
          </div>
        )}
      </section>

      <section aria-labelledby="hunt-title" className="mt-10 space-y-4">
        <h3 id="hunt-title" className="font-heading text-xl font-semibold">
          {t('huntTitle')}
        </h3>
        <p className="text-sm text-muted-foreground">{t('huntBody')}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {CATEGORY_IDS.map(category => (
            <li key={category}>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border p-3">
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={found[category]}
                    onChange={() => toggleFound(category)}
                    className="size-5 accent-signal"
                  />
                  <span className="text-sm font-medium">{t(CATEGORY_META[category].labelKey)}</span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {found[category] ? t('huntFound') : t('huntTodo')}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
