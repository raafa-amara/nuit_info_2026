'use client'

import { useI18n } from '@/src/hooks/useI18n'
import { integrityTone } from '@/src/lib/exhibits'
import { cn } from '@/lib/utils'

const BAR_CLASS = {
  fading: 'bg-brass',
  stable: 'bg-primary',
  restored: 'bg-signal',
} as const

interface IntegrityBarProps {
  value: number
}

export function IntegrityBar({ value }: IntegrityBarProps) {
  const { t } = useI18n()
  const tone = integrityTone(value)
  const toneLabel =
    tone === 'restored' ? t('integrityRestored') : tone === 'stable' ? t('integrityStable') : t('integrityFading')

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{t('integrityLabel')}</span>
        <span className="font-medium tabular-nums">
          {value} % · {toneLabel}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={t('integrityLabel')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value} % · ${toneLabel}`}
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-500', BAR_CLASS[tone])}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}
