'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bot, Landmark, Library, Moon, ShieldAlert, Ship, Sun, Wifi, WifiOff, type LucideIcon } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { useEffectiveTheme } from '@/src/hooks/useEffectiveTheme'
import { useI18n } from '@/src/hooks/useI18n'
import type { MessageKey } from '@/src/lib/i18n'
import { museumActions, useMuseumStore } from '@/src/lib/store'
import type { TraverseeApi } from '@/src/types/traversee'
import type { ViewId } from '@/src/types/museum'

type NetworkStatus = 'online' | 'degraded' | 'offline'

function isNetworkStatus(value: unknown): value is NetworkStatus {
  return value === 'online' || value === 'degraded' || value === 'offline'
}

interface SiteHeaderProps {
  view: ViewId
  onViewChange: (view: ViewId) => void
  isOffline: boolean
}

const NAV_ITEMS: { id: ViewId; labelKey: MessageKey; icon: LucideIcon }[] = [
  { id: 'exhibition', labelKey: 'navExhibition', icon: Library },
  { id: 'cyber', labelKey: 'navCyber', icon: ShieldAlert },
  { id: 'mcp', labelKey: 'navMcp', icon: Bot },
]

export function SiteHeader({ view, onViewChange, isOffline }: SiteHeaderProps) {
  const { lang, t } = useI18n()
  const theme = useEffectiveTheme()
  const tunnel = useMuseumStore(state => state.tunnel)
  const simulatedOffline = useMuseumStore(state => state.simulatedOffline)
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus | null>(null)

  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const ThemeIcon = theme === 'dark' ? Sun : Moon
  const StatusIcon = isOffline ? WifiOff : Wifi
  const statusLabel = simulatedOffline
    ? t('statusSimulated')
    : isOffline
      ? t('statusOffline')
      : t('statusOnline')
  const crossingStatus: NetworkStatus = isOffline ? 'offline' : networkStatus ?? 'online'
  const crossingStatusLabel = t(
    crossingStatus === 'degraded'
      ? 'statusDegraded'
      : crossingStatus === 'offline'
        ? 'statusOffline'
        : 'statusOnline',
  )

  useEffect(() => {
    let active = true
    let unsubscribe: (() => void) | undefined

    const attach = (api: TraverseeApi) => {
      if (!active || unsubscribe) return
      setNetworkStatus(api.network())
      unsubscribe = api.on('network', detail => {
        if (isNetworkStatus(detail.status)) setNetworkStatus(detail.status)
      })
    }

    const connect = () => {
      const ready = window.__chronoTraverseeReady
      if (ready) {
        void ready.then(attach).catch(error => {
          if (active) console.error('Unable to read Traversée network status.', error)
        })
      } else if (window.Traversee) {
        attach(window.Traversee)
      }
    }

    connect()
    window.addEventListener('chrono-traversee-ready', connect)

    return () => {
      active = false
      unsubscribe?.()
      window.removeEventListener('chrono-traversee-ready', connect)
    }
  }, [])

  const openTraversee = () => {
    const traversee = window.Traversee
    if (traversee?.openPanel) {
      traversee.openPanel()
      return
    }

    const modeLauncher = document.querySelector<HTMLButtonElement>('[aria-controls="mode-panel-body"]')
    modeLauncher?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    modeLauncher?.focus({ preventScroll: true })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 xl:flex-row xl:items-center xl:justify-between xl:px-8">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          >
            <Landmark className="size-5" />
          </span>
          <div>
            <p className="font-heading text-lg leading-tight font-bold">ChronoMusée 2006–2046</p>
            <p className="text-xs text-muted-foreground">{t('brandTagline')}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 xl:justify-end">
          <nav aria-label={t('mainNav')}>
            <ul className="flex flex-wrap gap-2">
              {NAV_ITEMS.map(item => {
                const Icon = item.icon
                const active = view === item.id
                return (
                  <li key={item.id}>
                    <Button
                      variant={active ? 'default' : 'ghost'}
                      size="sm"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => onViewChange(item.id)}
                    >
                      <Icon aria-hidden="true" />
                      {t(item.labelKey)}
                    </Button>
                  </li>
                )
              })}
              <li>
                <Link href="/escape" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                  <ShieldAlert aria-hidden="true" />
                  {t('navEscape')}
                </Link>
              </li>
            </ul>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium"
            >
              <StatusIcon aria-hidden="true" className="size-3.5" />
              {statusLabel}
            </span>
            <Button
              variant="default"
              size="sm"
              aria-label={`${t('modeTraverseeButton')} — ${crossingStatusLabel}`}
              onClick={openTraversee}
            >
              <Ship aria-hidden="true" />
              {t('modeTraverseeButton')}
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 rounded-full ring-2 ring-background ${
                  crossingStatus === 'online'
                    ? 'bg-emerald-500'
                    : crossingStatus === 'degraded'
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                }`}
              />
            </Button>
            <span className="sr-only" role="status" aria-live="polite">
              {t('crossingNetworkStatus', { status: crossingStatusLabel })}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => museumActions.setLang(lang === 'fr' ? 'en' : 'fr')}
            >
              {t('switchLanguage')}
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={tunnel}
              aria-label={tunnel ? t('themeLocked') : t(nextTheme === 'dark' ? 'themeToDark' : 'themeToLight')}
              onClick={() => museumActions.setThemePreference(nextTheme)}
            >
              <ThemeIcon aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
