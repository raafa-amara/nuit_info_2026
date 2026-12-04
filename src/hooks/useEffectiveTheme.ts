import { useEffect, useSyncExternalStore } from 'react'
import { useMuseumStore } from '@/src/lib/store'
import type { Lang, ResolvedTheme } from '@/src/types/museum'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function subscribeToSystemTheme(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function readSystemDark(): boolean {
  return window.matchMedia(DARK_QUERY).matches
}

export function useEffectiveTheme(): ResolvedTheme {
  const themePreference = useMuseumStore(state => state.themePreference)
  const tunnel = useMuseumStore(state => state.tunnel)
  const systemDark = useSyncExternalStore(subscribeToSystemTheme, readSystemDark, () => false)

  if (tunnel) return 'dark'
  if (themePreference === 'system') return systemDark ? 'dark' : 'light'
  return themePreference
}

export function useDocumentSettings(lang: Lang, theme: ResolvedTheme) {
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
}
