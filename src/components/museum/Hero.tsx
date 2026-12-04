'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, ShieldAlert } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { useExhibitRecords } from '@/src/hooks/useExhibitRecords'
import { useI18n } from '@/src/hooks/useI18n'
import { computeStats } from '@/src/lib/exhibits'
import type { ViewId } from '@/src/types/museum'
import { cn } from '@/lib/utils'

interface HeroProps {
  onNavigate: (view: ViewId) => void
}

export function Hero({ onNavigate }: HeroProps) {
  const { t } = useI18n()
  const stats = computeStats(useExhibitRecords())

  return (
    <section aria-labelledby="hero-title" className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-end">
      <div>
        <p className="text-sm font-semibold tracking-[0.18em] text-signal-text uppercase">{t('heroEyebrow')}</p>
        <h1
          id="hero-title"
          className="mt-4 font-heading text-4xl leading-[1.1] font-bold text-balance sm:text-5xl lg:text-6xl"
        >
          {t('heroTitle')}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t('heroBody')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#exposition" className={cn(buttonVariants({ size: 'lg' }))}>
            {t('heroExplore')}
          </a>
          <Button variant="outline" size="lg" onClick={() => onNavigate('cyber')}>
            {t('heroCyber')}
          </Button>
        </div>
        <Link
          href="/escape"
          className="group mt-5 flex max-w-2xl items-center gap-4 rounded-2xl border border-signal/30 bg-card p-4 transition-colors hover:border-signal/60 hover:bg-signal/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-signal/10 text-signal-text">
            <ShieldAlert aria-hidden="true" className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t('escapeTeaserTitle')}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{t('escapeTeaserBody')}</span>
            <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-signal-text">
              {t('escapeTeaserAction')}
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </span>
        </Link>
      </div>

      <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
        <StatCard label={t('statTotal')} value={String(stats.total)} />
        <StatCard label={t('statRestored')} value={String(stats.restored)} />
        <StatCard label={t('statFuture')} value={`${stats.futureProgress} %`}>
          <div
            role="progressbar"
            aria-label={t('statFuture')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={stats.futureProgress}
            className="mt-4 h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-signal transition-[width] duration-700"
              style={{ width: `${stats.futureProgress}%` }}
            />
          </div>
        </StatCard>
      </dl>
    </section>
  )
}

interface StatCardProps {
  label: string
  value: string
  children?: ReactNode
}

function StatCard({ label, value, children }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-2 font-heading text-4xl font-bold tabular-nums">{value}</dd>
      {children}
    </div>
  )
}
