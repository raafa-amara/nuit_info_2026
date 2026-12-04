'use client'

import { useEffect, useState } from 'react'
import { useEffectiveTheme } from '@/src/hooks/useEffectiveTheme'
import { useExhibitRecords } from '@/src/hooks/useExhibitRecords'
import { useTraverseeLang } from '@/src/hooks/useTraverseeLang'
import { museumActions, useMuseumStore } from '@/src/lib/store'
import type { TraverseeApi, TraverseeMuseumItem } from '@/src/types/traversee'

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = false
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`Unable to load ${src}`))
    document.head.appendChild(script)
  })
}

function loadTraversee(): Promise<TraverseeApi> {
  if (window.__chronoTraverseeReady) return window.__chronoTraverseeReady

  window.__chronoTraverseeReady = (async () => {
    if (!document.querySelector('link[data-traversee-styles]')) {
      const stylesheet = document.createElement('link')
      stylesheet.rel = 'stylesheet'
      stylesheet.href = '/traversee/traversee.css'
      stylesheet.dataset.traverseeStyles = 'true'
      document.head.appendChild(stylesheet)
    }

    await loadScript('/traversee/traversee.js')
    await loadScript('/traversee/activities.js')

    const traversee = window.Traversee
    if (!traversee) throw new Error('The Traversée module did not initialize.')

    traversee.addTranslations({
      fr: { 'tsm.museum.futureTag': 'fiction futuriste' },
      en: { 'tsm.museum.futureTag': 'futuristic fiction' },
    })
    traversee.init({
      pingUrl: '/api/ping',
      serviceWorker: process.env.NODE_ENV === 'production' ? '/sw.js' : null,
      prefetch: ['/api/exhibits'],
      darkStrategy: 'class',
      defaultLang: 'fr',
      showFab: false,
      treasureSelector: '[data-traversee-treasure], main article, main section h2',
    })
    return traversee
  })()

  window.__chronoTraverseeReady.catch(error => {
    console.error('Unable to initialize the Traversée module.', error)
    window.__chronoTraverseeReady = undefined
  })

  return window.__chronoTraverseeReady
}

function toMuseumItems(
  records: ReturnType<typeof useExhibitRecords>,
): TraverseeMuseumItem[] {
  return records.map(record => ({
    id: record.id,
    name: record.title,
    summary: record.summary,
    year: record.year,
    category: record.category,
  }))
}

export function TraverseeProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [ready, setReady] = useState(false)
  const records = useExhibitRecords()
  const theme = useEffectiveTheme()
  useTraverseeLang(ready)

  useEffect(() => {
    let active = true
    void loadTraversee()
      .then(() => {
        if (active) {
          setReady(true)
          window.dispatchEvent(new Event('chrono-traversee-ready'))
        }
      })
      .catch(error => {
        console.error('Unable to start the Traversée provider.', error)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!ready || !window.Traversee) return
    window.Traversee.setMuseumData(toMuseumItems(records))
  }, [ready, records])

  useEffect(() => {
    if (!ready || !window.Traversee) return
    window.Traversee.setTheme(theme, { temporary: true })
  }, [ready, theme])

  useEffect(() => {
    if (!ready || process.env.NEXT_PUBLIC_MCP_CROSSING_BRIDGE !== 'true') return

    const source = new EventSource('/api/crossing/events')
    source.addEventListener('crossing', event => {
      try {
        const payload: unknown = JSON.parse((event as MessageEvent<string>).data)
        if (
          typeof payload === 'object' &&
          payload !== null &&
          'type' in payload &&
          typeof payload.type === 'string'
        ) {
          window.Traversee?.trigger(payload.type, { silent: true })
        }
      } catch (error) {
        console.error('Unable to read a Traversée bridge event.', error)
      }
    })

    return () => source.close()
  }, [ready])

  useEffect(() => {
    if (!ready || !window.Traversee) return

    let swellTimer: number | undefined
    const unsubscribe = window.Traversee.on('event', detail => {
      switch (detail.type) {
        case 'tunnel':
          museumActions.setTunnel(true)
          museumActions.setSimulatedOffline(true)
          break
        case 'exit':
        case 'online':
        case 'arrive':
          museumActions.setTunnel(false)
          museumActions.setSimulatedOffline(false)
          if (detail.type === 'arrive') museumActions.setCrossingRunning(false)
          break
        case 'offline':
          museumActions.setSimulatedOffline(true)
          break
        case 'board':
          museumActions.setCrossingRunning(true)
          break
        case 'shake':
          museumActions.setSwelling(true)
          window.clearTimeout(swellTimer)
          swellTimer = window.setTimeout(() => museumActions.setSwelling(false), 700)
          break
      }
    })
    const unsubscribeTheme = window.Traversee.on('theme', detail => {
      if (detail.temporary === true) return
      if (detail.theme === 'light' || detail.theme === 'dark') {
        museumActions.setThemePreference(detail.theme)
      }
    })

    return () => {
      unsubscribe()
      unsubscribeTheme()
      window.clearTimeout(swellTimer)
    }
  }, [ready])

  return <>{children}</>
}
