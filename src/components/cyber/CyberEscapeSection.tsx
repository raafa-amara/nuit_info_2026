'use client'

import { type ReactNode } from 'react'
import { FirewallLog } from '@/src/components/cyber/FirewallLog'
import { MasterArchiveCard } from '@/src/components/cyber/MasterArchiveCard'
import { MissionStep } from '@/src/components/cyber/MissionStep'
import { useI18n } from '@/src/hooks/useI18n'
import { CIPHER_MESSAGE, CTF_STEP_COUNT, FIREWALL_LOG } from '@/src/lib/ctf'
import { useMuseumStore } from '@/src/lib/store'
import { cn } from '@/lib/utils'

interface MissionDefinition {
  title: string
  brief: string
  hint: string
  answerLabel: string
  content?: ReactNode
}

export function CyberEscapeSection() {
  const { t } = useI18n()
  const solvedSteps = useMuseumStore(state => state.solvedSteps)

  const missions: MissionDefinition[] = [
    {
      title: t('step1Title'),
      brief: t('step1Brief'),
      hint: t('step1Hint'),
      answerLabel: t('answerLabel'),
    },
    {
      title: t('step2Title'),
      brief: t('step2Brief'),
      hint: t('step2Hint'),
      answerLabel: t('answerLabel'),
      content: (
        <div className="rounded-xl bg-muted p-4">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t('cipherLabel')}</p>
          <p className="mt-2 font-mono text-lg tracking-widest">{CIPHER_MESSAGE}</p>
        </div>
      ),
    },
    {
      title: t('step3Title'),
      brief: t('step3Brief'),
      hint: t('step3Hint'),
      answerLabel: t('step3AnswerLabel'),
      content: <FirewallLog entries={FIREWALL_LOG} caption={t('step3Title')} />,
    },
  ]

  return (
    <section aria-labelledby="cyber-title" className="space-y-8">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold tracking-[0.18em] text-signal-text uppercase">{t('cyberEyebrow')}</p>
        <h2 id="cyber-title" className="mt-3 font-heading text-3xl font-bold text-balance sm:text-4xl">
          {t('cyberTitle')}
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">{t('cyberIntro')}</p>
      </header>

      <ProgressTracker solved={solvedSteps} total={CTF_STEP_COUNT} label={t('cyberProgress')} />

      <div className="space-y-6">
        {missions.map((mission, index) => (
          <MissionStep
            key={mission.title}
            index={index}
            solvedSteps={solvedSteps}
            title={mission.title}
            brief={mission.brief}
            hint={mission.hint}
            answerLabel={mission.answerLabel}
          >
            {mission.content}
          </MissionStep>
        ))}
      </div>

      <MasterArchiveCard unlocked={solvedSteps >= CTF_STEP_COUNT} />
    </section>
  )
}

function ProgressTracker({ solved, total, label }: { solved: number; total: number; label: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-semibold tabular-nums">
          {solved} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={solved}
        aria-valuetext={`${solved} / ${total}`}
        className="mt-3 flex gap-2"
      >
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn('h-2 flex-1 rounded-full', index < solved ? 'bg-signal' : 'bg-muted')}
          />
        ))}
      </div>
    </div>
  )
}
