import { EXHIBITS } from '@/src/data/exhibits'
import { normalizeText, pick } from '@/src/lib/text'
import type {
  Category,
  ContributionInput,
  Era,
  Exhibit,
  Lang,
  VisitorContribution,
} from '@/src/types/museum'

export const RESTORED_INTEGRITY = 100
export const RESTORE_STEP = 15
export const VISITOR_START_INTEGRITY = 50
export const FUTURE_YEARS = { first: 2026, last: 2046 } as const

const CONTRIBUTION_TITLE_MIN = 3
const CONTRIBUTION_SUMMARY_MIN = 10

export interface ExhibitRecord extends Exhibit {
  integrity: number
}

export type IntegrityTone = 'fading' | 'stable' | 'restored'
export type EraFilter = 'all' | Era
export type CategoryFilter = 'all' | Category

export interface ExhibitFilters {
  query: string
  era: EraFilter
  category: CategoryFilter
}

export const DEFAULT_FILTERS: ExhibitFilters = { query: '', era: 'all', category: 'all' }

export interface ExhibitStats {
  total: number
  restored: number
  futureProgress: number
}

export interface ContributionErrors {
  title?: boolean
  year?: boolean
  summary?: boolean
}

export function integrityTone(value: number): IntegrityTone {
  if (value >= RESTORED_INTEGRITY) return 'restored'
  return value >= 50 ? 'stable' : 'fading'
}

export function findBaseIntegrity(exhibitId: string): number {
  return EXHIBITS.find(exhibit => exhibit.id === exhibitId)?.baseIntegrity ?? 0
}

function toVisitorExhibit(contribution: VisitorContribution): Exhibit {
  return {
    id: contribution.id,
    year: contribution.year,
    era: contribution.year < FUTURE_YEARS.first ? 'archive' : 'future',
    category: contribution.category,
    title: { fr: contribution.title, en: contribution.title },
    summary: { fr: contribution.summary, en: contribution.summary },
    story: { fr: contribution.summary, en: contribution.summary },
    impact: [],
    fiche: [],
    baseIntegrity: VISITOR_START_INTEGRITY,
  }
}

export function buildExhibitRecords(
  contributions: VisitorContribution[],
  integrity: Record<string, number>,
): ExhibitRecord[] {
  return [...EXHIBITS, ...contributions.map(toVisitorExhibit)]
    .map(exhibit => ({ ...exhibit, integrity: integrity[exhibit.id] ?? exhibit.baseIntegrity }))
    .sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))
}

export function filterRecords(
  records: ExhibitRecord[],
  filters: ExhibitFilters,
  lang: Lang,
): ExhibitRecord[] {
  const query = normalizeText(filters.query.trim())
  return records.filter(record => {
    if (filters.era !== 'all' && record.era !== filters.era) return false
    if (filters.category !== 'all' && record.category !== filters.category) return false
    if (!query) return true
    const searchable = `${pick(record.title, lang)} ${pick(record.summary, lang)} ${pick(record.story, lang)}`
    return normalizeText(searchable).includes(query)
  })
}

export function computeStats(records: ExhibitRecord[]): ExhibitStats {
  const future = records.filter(record => record.era === 'future')
  const averageIntegrity =
    future.length === 0 ? 0 : future.reduce((sum, record) => sum + record.integrity, 0) / future.length
  return {
    total: records.length,
    restored: future.filter(record => record.integrity >= RESTORED_INTEGRITY).length,
    futureProgress: Math.round(averageIntegrity),
  }
}

export function validateContribution(input: ContributionInput): ContributionErrors {
  const errors: ContributionErrors = {}
  if (input.title.trim().length < CONTRIBUTION_TITLE_MIN) errors.title = true
  if (!Number.isInteger(input.year) || input.year < FUTURE_YEARS.first || input.year > FUTURE_YEARS.last) {
    errors.year = true
  }
  if (input.summary.trim().length < CONTRIBUTION_SUMMARY_MIN) errors.summary = true
  return errors
}
