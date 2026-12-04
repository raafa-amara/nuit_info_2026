'use client'

import { Lock, Unlock } from 'lucide-react'
import { useI18n } from '@/src/hooks/useI18n'
import { cn } from '@/lib/utils'

interface MasterArchiveCardProps {
  unlocked: boolean
}

export function MasterArchiveCard({ unlocked }: MasterArchiveCardProps) {
  const { t } = useI18n()
  const Icon = unlocked ? Unlock : Lock

  return (
    <section
      aria-labelledby="master-archive-title"
      className={cn(
        'rounded-2xl border-2 p-6 sm:p-8',
        unlocked ? 'border-signal bg-card shadow-lg' : 'border-dashed border-border bg-muted/40',
      )}
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-xl',
            unlocked ? 'bg-signal text-signal-foreground' : 'bg-muted text-muted-foreground',
          )}
        >
          <Icon className="size-6" />
        </span>
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            {unlocked ? t('masterUnlocked') : t('masterLocked')}
          </p>
          <h3 id="master-archive-title" className="mt-1 font-heading text-2xl font-bold">
            {t('masterTitle')}
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            {unlocked ? t('masterBody') : t('masterLockedHint')}
          </p>
        </div>
      </div>
    </section>
  )
}
