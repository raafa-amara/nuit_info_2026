'use client'

import type { ReactNode } from 'react'
import { CloudOff, Moon, Ship, Waves, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/src/hooks/useI18n'
import { museumActions, useMuseumStore } from '@/src/lib/store'
import { cn } from '@/lib/utils'

interface EventBannersProps {
  isOffline: boolean
}

export function EventBanners({ isOffline }: EventBannersProps) {
  const { t } = useI18n()
  const tunnel = useMuseumStore(state => state.tunnel)
  const swelling = useMuseumStore(state => state.swelling)
  const crossingRunning = useMuseumStore(state => state.crossingRunning)

  if (!tunnel && !isOffline && !swelling && !crossingRunning) return null

  return (
    <div role="status" aria-live="polite" className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pt-4 sm:px-6 lg:px-8">
      {crossingRunning && <Banner icon={Ship} tone="signal">{t('bannerCrossing')}</Banner>}
      {swelling && <Banner icon={Waves} tone="brass">{t('bannerSwell')}</Banner>}
      {tunnel && (
        <Banner
          icon={Moon}
          tone="signal"
          action={
            <Button variant="outline" size="sm" onClick={() => museumActions.setTunnel(false)}>
              {t('bannerTunnelExit')}
            </Button>
          }
        >
          {t('bannerTunnel')}
        </Banner>
      )}
      {isOffline && <Banner icon={CloudOff} tone="brass">{t('bannerOffline')}</Banner>}
    </div>
  )
}

interface BannerProps {
  icon: LucideIcon
  tone: 'signal' | 'brass'
  children: ReactNode
  action?: ReactNode
}

function Banner({ icon: Icon, tone, children, action }: BannerProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium',
        tone === 'signal' ? 'border-signal/50 bg-signal/10' : 'border-brass/60 bg-brass/15',
      )}
    >
      <p className="flex items-center gap-2">
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {children}
      </p>
      {action}
    </div>
  )
}
