import type { Lang } from '@/src/types/museum'

export interface TraverseeMuseumItem {
  id: string
  name: { fr: string; en: string }
  summary: { fr: string; en: string }
  year: number
  category: string
}

export interface TraverseeApi {
  init(options?: Record<string, unknown>): TraverseeApi
  on(name: string, listener: (detail: Record<string, unknown>) => void): () => void
  addTranslations(translations: Record<string, Record<string, string>>): void
  setLang(lang: Lang): void
  getLang(): Lang
  setTheme(theme: 'light' | 'dark', options?: { temporary?: boolean }): void
  network(): 'online' | 'degraded' | 'offline'
  trigger(type: string, options?: { silent?: boolean }): void
  openPanel(): void
  openActivities(): void
  setMuseumData(items: TraverseeMuseumItem[]): void
}

declare global {
  interface Window {
    Traversee?: TraverseeApi
    __chronoTraverseeReady?: Promise<TraverseeApi>
  }
}

export {}
