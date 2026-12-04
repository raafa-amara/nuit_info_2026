'use client'

import Link from 'next/link'
import { ArrowLeft, Moon, Sun, Wifi, WifiOff } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { ModePanel } from '@/src/components/mode/ModePanel'
import { EscapeChallenge } from '@/src/components/escape/EscapeChallenge'
import { useEffectiveTheme, useDocumentSettings } from '@/src/hooks/useEffectiveTheme'
import { useI18n } from '@/src/hooks/useI18n'
import { useIsOffline } from '@/src/hooks/useNetwork'
import { museumActions, useMuseumStore } from '@/src/lib/store'
import { cn } from '@/lib/utils'

export function EscapePage() {
  const { lang, t } = useI18n()
  const theme = useEffectiveTheme()
  const isOffline = useIsOffline()
  const tunnel = useMuseumStore(state => state.tunnel)
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  useDocumentSettings(lang, theme)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#escape-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t('skipToContent')}
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'gap-2')}
          >
            <ArrowLeft aria-hidden="true" />
            {t('escapeBackToMuseum')}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span
              role="status"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                isOffline ? 'border-destructive/50 text-destructive' : 'border-border text-muted-foreground',
              )}
            >
              {isOffline ? <WifiOff aria-hidden="true" className="size-3.5" /> : <Wifi aria-hidden="true" className="size-3.5" />}
              {isOffline ? t('escapeOfflineStatus') : t('escapeOfflineReady')}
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
              aria-label={tunnel ? t('themeLocked') : t(theme === 'dark' ? 'themeToLight' : 'themeToDark')}
              onClick={() => museumActions.setThemePreference(theme === 'dark' ? 'light' : 'dark')}
            >
              <ThemeIcon aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      <main
        id="escape-content"
        tabIndex={-1}
        className="mx-auto max-w-7xl px-4 py-8 pb-32 outline-none sm:px-6 lg:px-8"
      >
        <EscapeChallenge />
      </main>
      <ModePanel />
    </div>
  )
}
