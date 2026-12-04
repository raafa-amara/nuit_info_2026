'use client'

import { useEffect, useState } from 'react'
import { CyberEscapeSection } from '@/src/components/cyber/CyberEscapeSection'
import { McpView } from '@/src/components/mcp/McpView'
import { ModePanel } from '@/src/components/mode/ModePanel'
import { ExhibitionView } from '@/src/components/exhibition/ExhibitionView'
import { EventBanners } from '@/src/components/museum/EventBanners'
import { Hero } from '@/src/components/museum/Hero'
import { SiteHeader } from '@/src/components/museum/SiteHeader'
import { useDocumentSettings, useEffectiveTheme } from '@/src/hooks/useEffectiveTheme'
import { useExhibitRecords } from '@/src/hooks/useExhibitRecords'
import { useI18n } from '@/src/hooks/useI18n'
import { useIsOffline } from '@/src/hooks/useNetwork'
import { museumActions, useMuseumStore } from '@/src/lib/store'
import { MUSEUM_REFRESH_EVENT } from '@/src/lib/mcp'
import type { SharedInvention } from '@/src/mcp/store'
import type { ViewId } from '@/src/types/museum'
import { cn } from '@/lib/utils'

export function MuseumApp() {
  const { lang, t } = useI18n()
  const theme = useEffectiveTheme()
  const isOffline = useIsOffline()
  const swelling = useMuseumStore(state => state.swelling)
  const visitorContributions = useMuseumStore(state => state.visitorContributions)
  const integrity = useMuseumStore(state => state.integrity)
  const records = useExhibitRecords()
  const [view, setView] = useState<ViewId>('exhibition')
  const exhibitKey = records.map(record => record.id).join(',')
  const localMuseumState = JSON.stringify({ contributions: visitorContributions, integrity })

  useDocumentSettings(lang, theme)

  useEffect(() => {
    if (!isOffline) museumActions.saveCacheSnapshot(exhibitKey.split(','))
  }, [isOffline, exhibitKey])

  useEffect(() => {
    if (isOffline) return

    let active = true
    async function synchronize(uploadLocalState: boolean) {
      try {
        if (uploadLocalState) {
          const upload = await fetch('/api/exhibits', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: localMuseumState,
          })
          if (!upload.ok) {
            const details = await upload.text()
            throw new Error(`Museum sync failed (${upload.status}): ${details}`)
          }
        }

        const response = await fetch('/api/exhibits', { cache: 'no-store' })
        if (!response.ok) {
          const details = await response.text()
          throw new Error(`Museum refresh failed (${response.status}): ${details}`)
        }
        const data: { inventions: SharedInvention[] } = await response.json()
        if (active) museumActions.mergeMcpSnapshot(data.inventions)
      } catch (error) {
        console.error('Unable to synchronize museum exhibits with the server.', error)
      }
    }

    void synchronize(true)
    const interval = window.setInterval(() => void synchronize(true), 15_000)
    const onFocus = () => void synchronize(true)
    const onMuseumRefresh = () => void synchronize(false)
    window.addEventListener('focus', onFocus)
    window.addEventListener(MUSEUM_REFRESH_EVENT, onMuseumRefresh)

    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener(MUSEUM_REFRESH_EVENT, onMuseumRefresh)
    }
  }, [isOffline, localMuseumState])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t('skipToContent')}
      </a>
      <SiteHeader view={view} onViewChange={setView} isOffline={isOffline} />
      <EventBanners isOffline={isOffline} />
      <main
        id="contenu"
        tabIndex={-1}
        className={cn(
          'mx-auto max-w-7xl px-4 pt-8 pb-40 outline-none sm:px-6 lg:px-8',
          swelling && 'museum-swell',
        )}
      >
        {view === 'exhibition' && (
          <>
            <Hero onNavigate={setView} />
            <ExhibitionView />
          </>
        )}
        {view === 'cyber' && <CyberEscapeSection />}
        {view === 'mcp' && <McpView />}
      </main>
      <ModePanel />
    </div>
  )
}
