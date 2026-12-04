import { randomUUID } from 'node:crypto'
import { EXHIBITS } from '@/src/data/exhibits'
import { RESTORE_STEP, RESTORED_INTEGRITY } from '@/src/lib/exhibits'
import type { Category, ContributionInput } from '@/src/types/museum'

export const ROOMS = ['Énergie', 'Santé', 'Climat', 'Espace'] as const
export type MuseumRoom = (typeof ROOMS)[number]

export interface SharedInvention {
  id: string
  name: string
  room: MuseumRoom
  year: number
  category: Category
  summary: string
  integrity: number
}

interface MuseumStore {
  inventions: Map<string, SharedInvention>
}

const CATEGORY_ROOM: Record<Category, MuseumRoom> = {
  ecology: 'Climat',
  health: 'Santé',
  tech: 'Espace',
  society: 'Énergie',
}

const ROOM_CATEGORY: Record<MuseumRoom, Category> = {
  Énergie: 'society',
  Santé: 'health',
  Climat: 'ecology',
  Espace: 'tech',
}

const globalStore = globalThis as typeof globalThis & { __chronoMuseumStore?: MuseumStore }

function createStore(): MuseumStore {
  return {
    inventions: new Map(
      EXHIBITS.map(exhibit => [
        exhibit.id,
        {
          id: exhibit.id,
          name: exhibit.title.fr,
          room: CATEGORY_ROOM[exhibit.category],
          year: exhibit.year,
          category: exhibit.category,
          summary: exhibit.summary.fr,
          integrity: exhibit.baseIntegrity,
        },
      ]),
    ),
  }
}

const store = (globalStore.__chronoMuseumStore ??= createStore())

export function listInventions(): SharedInvention[] {
  return [...store.inventions.values()].map(invention => ({ ...invention }))
}

export function addInvention(name: string, room: MuseumRoom, year: number): SharedInvention {
  const invention: SharedInvention = {
    id: `mcp-${randomUUID()}`,
    name,
    room,
    year,
    category: ROOM_CATEGORY[room],
    summary: name,
    integrity: 50,
  }
  store.inventions.set(invention.id, invention)
  return { ...invention }
}

export function restoreInvention(id: string, targetIntegrity?: number): SharedInvention | undefined {
  const invention = store.inventions.get(id)
  if (!invention) return undefined

  invention.integrity = Math.min(
    RESTORED_INTEGRITY,
    Math.max(
      invention.integrity,
      targetIntegrity ?? invention.integrity + RESTORE_STEP,
    ),
  )
  return { ...invention }
}

export function syncMuseumState(
  contributions: Array<ContributionInput & { id: string }>,
  integrity: Record<string, number>,
): SharedInvention[] {
  for (const contribution of contributions) {
    const existing = store.inventions.get(contribution.id)
    if (existing) continue
    store.inventions.set(contribution.id, {
      id: contribution.id,
      name: contribution.title,
      room: CATEGORY_ROOM[contribution.category],
      year: contribution.year,
      category: contribution.category,
      summary: contribution.summary,
      integrity: 50,
    })
  }

  for (const [id, value] of Object.entries(integrity)) {
    const invention = store.inventions.get(id)
    if (invention) invention.integrity = Math.max(invention.integrity, value)
  }

  return listInventions()
}
