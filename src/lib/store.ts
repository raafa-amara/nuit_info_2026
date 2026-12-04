import { useSyncExternalStore } from 'react'
import { CTF_STEP_COUNT } from '@/src/lib/ctf'
import {
  findBaseIntegrity,
  RESTORE_STEP,
  RESTORED_INTEGRITY,
  VISITOR_START_INTEGRITY,
} from '@/src/lib/exhibits'
import { CATEGORY_IDS } from '@/src/lib/categories'
import { clamp } from '@/src/lib/text'
import type { SharedInvention } from '@/src/mcp/store'
import type {
  Category,
  ContributionInput,
  Lang,
  ThemePreference,
  VisitorContribution,
} from '@/src/types/museum'

const STORAGE_KEY = 'chronomusee.state.v1'

export interface PendingAction {
  id: string
  kind: 'restore' | 'contribute'
  exhibitId: string
  createdAt: string
}

export interface CacheSnapshot {
  savedAt: string
  exhibitIds: string[]
}

interface PersistedState {
  lang: Lang
  themePreference: ThemePreference
  integrity: Record<string, number>
  visitorContributions: VisitorContribution[]
  solvedSteps: number
  pendingActions: PendingAction[]
  cacheSnapshot: CacheSnapshot | null
}

export interface MuseumState extends PersistedState {
  tunnel: boolean
  swelling: boolean
  simulatedOffline: boolean
  crossingRunning: boolean
}

const INITIAL_STATE: MuseumState = {
  lang: 'fr',
  themePreference: 'system',
  integrity: {},
  visitorContributions: [],
  solvedSteps: 0,
  pendingActions: [],
  cacheSnapshot: null,
  tunnel: false,
  swelling: false,
  simulatedOffline: false,
  crossingRunning: false,
}

type StatePatch = Partial<MuseumState>

let snapshot: MuseumState | null = null
const listeners = new Set<() => void>()

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORY_IDS as string[]).includes(value)
}

function isContribution(value: unknown): value is VisitorContribution {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.year === 'number' &&
    isCategory(value.category) &&
    typeof value.title === 'string' &&
    typeof value.summary === 'string' &&
    typeof value.createdAt === 'string'
  )
}

function isPendingAction(value: unknown): value is PendingAction {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    (value.kind === 'restore' || value.kind === 'contribute') &&
    typeof value.exhibitId === 'string' &&
    typeof value.createdAt === 'string'
  )
}

function isCacheSnapshot(value: unknown): value is CacheSnapshot {
  return (
    isRecord(value) &&
    typeof value.savedAt === 'string' &&
    Array.isArray(value.exhibitIds) &&
    value.exhibitIds.every(id => typeof id === 'string')
  )
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

function sanitizePersisted(value: unknown): Partial<PersistedState> {
  if (!isRecord(value)) return {}
  const { lang, themePreference, integrity, visitorContributions, solvedSteps, pendingActions, cacheSnapshot } =
    value
  const result: Partial<PersistedState> = {}

  if (lang === 'fr' || lang === 'en') result.lang = lang
  if (isThemePreference(themePreference)) result.themePreference = themePreference
  if (isRecord(integrity)) {
    result.integrity = Object.fromEntries(
      Object.entries(integrity).flatMap(([id, level]): [string, number][] =>
        typeof level === 'number' && Number.isFinite(level) ? [[id, clamp(level, 0, RESTORED_INTEGRITY)]] : [],
      ),
    )
  }
  if (Array.isArray(visitorContributions)) {
    result.visitorContributions = visitorContributions.filter(isContribution)
  }
  if (typeof solvedSteps === 'number' && Number.isFinite(solvedSteps)) {
    result.solvedSteps = clamp(Math.floor(solvedSteps), 0, CTF_STEP_COUNT)
  }
  if (Array.isArray(pendingActions)) result.pendingActions = pendingActions.filter(isPendingAction)
  if (cacheSnapshot === null || isCacheSnapshot(cacheSnapshot)) result.cacheSnapshot = cacheSnapshot
  return result
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? sanitizePersisted(JSON.parse(raw)) : {}
  } catch {
    return {}
  }
}

function persistState(state: MuseumState) {
  const persisted: PersistedState = {
    lang: state.lang,
    themePreference: state.themePreference,
    integrity: state.integrity,
    visitorContributions: state.visitorContributions,
    solvedSteps: state.solvedSteps,
    pendingActions: state.pendingActions,
    cacheSnapshot: state.cacheSnapshot,
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted))
  } catch {
    // Storage can be disabled or full; the session keeps working in memory.
  }
}

function getSnapshot(): MuseumState {
  if (snapshot) return snapshot
  if (typeof window === 'undefined') return INITIAL_STATE
  snapshot = { ...INITIAL_STATE, ...loadPersisted() }
  return snapshot
}

function getServerSnapshot(): MuseumState {
  return INITIAL_STATE
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function update(patch: StatePatch | ((state: MuseumState) => StatePatch)) {
  const current = getSnapshot()
  const changes = typeof patch === 'function' ? patch(current) : patch
  const next = { ...current, ...changes }
  snapshot = next
  persistState(next)
  listeners.forEach(listener => listener())
}

function createId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

function createPending(kind: PendingAction['kind'], exhibitId: string): PendingAction {
  return { id: createId(), kind, exhibitId, createdAt: new Date().toISOString() }
}

export function useMuseumStore<T>(selector: (state: MuseumState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(getSnapshot()),
    () => selector(getServerSnapshot()),
  )
}

export const museumActions = {
  setLang(lang: Lang) {
    update({ lang })
  },
  setThemePreference(themePreference: ThemePreference) {
    update({ themePreference })
  },
  setTunnel(tunnel: boolean) {
    update({ tunnel })
  },
  setSwelling(swelling: boolean) {
    update({ swelling })
  },
  setSimulatedOffline(simulatedOffline: boolean) {
    update({ simulatedOffline })
  },
  setCrossingRunning(crossingRunning: boolean) {
    update({ crossingRunning })
  },
  completeStep() {
    update(state => ({ solvedSteps: Math.min(state.solvedSteps + 1, CTF_STEP_COUNT) }))
  },
  restoreExhibit(exhibitId: string, queued: boolean) {
    update(state => {
      const level = state.integrity[exhibitId] ?? findBaseIntegrity(exhibitId)
      if (level >= RESTORED_INTEGRITY) return {}
      return {
        integrity: { ...state.integrity, [exhibitId]: Math.min(RESTORED_INTEGRITY, level + RESTORE_STEP) },
        pendingActions: queued
          ? [...state.pendingActions, createPending('restore', exhibitId)]
          : state.pendingActions,
      }
    })
  },
  addContribution(input: ContributionInput, queued: boolean): string {
    const id = `visitor-${createId()}`
    const contribution: VisitorContribution = { ...input, id, createdAt: new Date().toISOString() }
    update(state => ({
      visitorContributions: [...state.visitorContributions, contribution],
      integrity: { ...state.integrity, [id]: VISITOR_START_INTEGRITY },
      pendingActions: queued ? [...state.pendingActions, createPending('contribute', id)] : state.pendingActions,
    }))
    return id
  },
  syncPendingActions() {
    update({ pendingActions: [] })
  },
  mergeMcpSnapshot(inventions: SharedInvention[]) {
    const state = getSnapshot()
    const visitorContributions = [...state.visitorContributions]
    let contributionsChanged = false
    let integrity: Record<string, number> | undefined

    for (const invention of inventions) {
      if (findBaseIntegrity(invention.id) === 0) {
        const exists = visitorContributions.some(contribution => contribution.id === invention.id)
        if (!exists) {
          visitorContributions.push({
            id: invention.id,
            title: invention.name,
            summary: invention.summary,
            year: invention.year,
            category: invention.category,
            createdAt: new Date().toISOString(),
          })
          contributionsChanged = true
        }
      }

      const currentLevel = (integrity ?? state.integrity)[invention.id] ?? findBaseIntegrity(invention.id)
      const nextLevel = Math.max(currentLevel, invention.integrity)
      if (nextLevel !== currentLevel) {
        integrity ??= { ...state.integrity }
        integrity[invention.id] = nextLevel
      }
    }

    if (contributionsChanged || integrity) {
      update({
        visitorContributions: contributionsChanged ? visitorContributions : state.visitorContributions,
        integrity: integrity ?? state.integrity,
      })
    }
  },
  saveCacheSnapshot(exhibitIds: string[]) {
    update({ cacheSnapshot: { savedAt: new Date().toISOString(), exhibitIds } })
  },
}
