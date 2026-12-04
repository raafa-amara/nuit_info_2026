export type Lang = 'fr' | 'en'
export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'
export type Era = 'archive' | 'future'
export type Category = 'ecology' | 'health' | 'tech' | 'society'
export type ViewId = 'exhibition' | 'cyber' | 'mcp'

export interface Localized {
  fr: string
  en: string
}

export interface ImpactMetric {
  label: Localized
  value: string
}

export interface FicheEntry {
  label: Localized
  value: Localized
}

export interface Exhibit {
  id: string
  year: number
  era: Era
  category: Category
  title: Localized
  summary: Localized
  story: Localized
  impact: ImpactMetric[]
  fiche: FicheEntry[]
  baseIntegrity: number
}

export interface VisitorContribution {
  id: string
  year: number
  category: Category
  title: string
  summary: string
  createdAt: string
}

export interface ContributionInput {
  year: number
  category: Category
  title: string
  summary: string
}
