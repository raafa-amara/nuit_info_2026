'use client'

import { Database, Gamepad2, Languages, Moon, Play, RefreshCw, Ship, Square, Waves, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { FamilyQuizDialog } from '@/src/components/mode/FamilyQuizDialog'
import { useEventSimulator } from '@/src/hooks/useEventSimulator'
import { useI18n } from '@/src/hooks/useI18n'
import { useIsOffline } from '@/src/hooks/useNetwork'
import { museumActions, useMuseumStore } from '@/src/lib/store'
import { formatClock } from '@/src/lib/text'
import { cn } from '@/lib/utils'

export function ModePanel() {
  const { lang, t } = useI18n()
  const isOffline = useIsOffline()
  const simulatedOffline = useMuseumStore(state => state.simulatedOffline)
  const tunnel = useMuseumStore(state => state.tunnel)
  const crossingRunning = useMuseumStore(state => state.crossingRunning)
  const pendingCount = useMuseumStore(state => state.pendingActions.length)
  const cacheSnapshot = useMuseumStore(state => state.cacheSnapshot)
  const [expanded, setExpanded] = useState(false)
  const [familyOpen, setFamilyOpen] = useState(false)
  const { swell, startCrossing, stopCrossing } = useEventSimulator()

  const statusLabel = simulatedOffline
    ? t('statusSimulated')
    : isOffline
      ? t('statusOffline')
      : t('statusOnline')

  return (
    <>
      <aside
        aria-labelledby="mode-panel-title"
        className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-96"
      >
        <div className="rounded-2xl border border-border bg-card/95 text-card-foreground shadow-xl backdrop-blur">
          <div className="flex items-center justify-between gap-3 p-3 sm:p-4">
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-lg',
                  tunnel ? 'bg-signal text-signal-foreground' : 'bg-primary text-primary-foreground',
                )}
              >
                <Ship className="size-4" />
              </span>
              <div className="min-w-0">
                <h2 id="mode-panel-title" className="truncate text-sm font-semibold">
                  {t('modeTitle')}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {statusLabel}
                  {pendingCount > 0 && ` · ${t('pendingCount', { count: pendingCount })}`}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              aria-expanded={expanded}
              aria-controls="mode-panel-body"
              onClick={() => setExpanded(open => !open)}
            >
              {expanded ? t('modeMinimize') : t('modeOpen')}
            </Button>
          </div>

          {expanded && (
            <div
              id="mode-panel-body"
              className="max-h-[65vh] space-y-4 overflow-y-auto border-t border-border p-3 sm:p-4"
            >
              <button
                type="button"
                role="switch"
                aria-checked={simulatedOffline}
                onClick={() => {
                  const next = !simulatedOffline
                  museumActions.setSimulatedOffline(next)
                  window.Traversee?.trigger(next ? 'offline' : 'online', { silent: true })
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-border p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span>
                  <span className="block text-sm font-medium">{t('offlineSim')}</span>
                  <span className="block text-xs text-muted-foreground">{t('offlineSimHint')}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative h-6 w-11 shrink-0 rounded-full transition-colors',
                    simulatedOffline ? 'bg-brass' : 'bg-muted',
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 size-5 rounded-full bg-card shadow transition-transform',
                      simulatedOffline && 'translate-x-[1.25rem]',
                    )}
                  />
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <EventButton
                  icon={Waves}
                  label={t('simSwell')}
                  hint={t('simSwellHint')}
                  onClick={() => {
                    swell()
                    window.Traversee?.trigger('shake', { silent: true })
                  }}
                />
                <EventButton
                  icon={Moon}
                  label={t('simTunnel')}
                  hint={t('simTunnelHint')}
                  pressed={tunnel}
                  onClick={() => {
                    if (window.Traversee) {
                      window.Traversee.trigger(tunnel ? 'exit' : 'tunnel', { silent: true })
                    } else {
                      museumActions.setTunnel(!tunnel)
                    }
                  }}
                />
                {lang === 'fr' ? (
                  <EventButton
                    icon={Languages}
                    label={t('simBritish')}
                    onClick={() => museumActions.setLang('en')}
                  />
                ) : (
                  <EventButton
                    icon={Languages}
                    label={t('simFrench')}
                    onClick={() => museumActions.setLang('fr')}
                  />
                )}
                <EventButton icon={Gamepad2} label={t('simFamily')} onClick={() => setFamilyOpen(true)} />
              </div>

              <Button
                variant={crossingRunning ? 'destructive' : 'secondary'}
                className="w-full"
                onClick={crossingRunning ? stopCrossing : startCrossing}
              >
                {crossingRunning ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
                {crossingRunning ? t('simStopCrossing') : t('simCrossing')}
              </Button>

              <Button
                variant="outline"
                className="w-full"
                aria-label={t('modeOpenTraverseeLabel')}
                onClick={() => {
                  if (!window.Traversee) {
                    console.error('The Traversée module is not available.')
                    return
                  }
                  window.Traversee.openPanel()
                }}
              >
                <Waves aria-hidden="true" />
                {t('modeOpenTraversee')}
              </Button>

              <div className="rounded-xl bg-muted/60 p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{t('pendingCount', { count: pendingCount })}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pendingCount === 0 || isOffline}
                    onClick={() => museumActions.syncPendingActions()}
                  >
                    <RefreshCw aria-hidden="true" />
                    {t('syncNow')}
                  </Button>
                </div>
                <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <Database aria-hidden="true" className="size-3.5 shrink-0" />
                  {cacheSnapshot
                    ? t('cacheInfo', {
                        count: cacheSnapshot.exhibitIds.length,
                        time: formatClock(cacheSnapshot.savedAt, lang),
                      })
                    : t('cacheEmpty')}
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>

      <FamilyQuizDialog open={familyOpen} onClose={() => setFamilyOpen(false)} />
    </>
  )
}

interface EventButtonProps {
  icon: LucideIcon
  label: string
  hint?: string
  pressed?: boolean
  onClick: () => void
}

function EventButton({ icon: Icon, label, hint, pressed, onClick }: EventButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className="flex flex-col items-start gap-1 rounded-xl border border-border bg-background p-3 text-left transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-signal aria-pressed:bg-signal/10"
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        <Icon aria-hidden="true" className="size-4" />
        {label}
      </span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </button>
  )
}
