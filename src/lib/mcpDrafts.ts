import type { MuseumRoom } from '@/src/lib/mcp'

export type McpWriteDraftCall =
  | { name: 'add_invention'; arguments: { name: string; room: MuseumRoom; year: number } }
  | { name: 'endorse_invention'; arguments: { id: string } }

export interface McpWriteDraft {
  id: string
  createdAt: string
  call: McpWriteDraftCall
}

const STORAGE_KEY = 'chronomusee.mcp-drafts.v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseDraft(value: unknown): McpWriteDraft | undefined {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.createdAt !== 'string') return undefined
  if (!isRecord(value.call) || !isRecord(value.call.arguments)) return undefined

  const { name, arguments: args } = value.call
  if (name === 'endorse_invention' && typeof args.id === 'string' && args.id.length > 0) {
    return {
      id: value.id,
      createdAt: value.createdAt,
      call: { name, arguments: { id: args.id } },
    }
  }

  if (
    name === 'add_invention' &&
    typeof args.name === 'string' &&
    args.name.length >= 2 &&
    args.name.length <= 80 &&
    (args.room === 'Énergie' || args.room === 'Santé' || args.room === 'Climat' || args.room === 'Espace') &&
    typeof args.year === 'number' &&
    Number.isInteger(args.year) &&
    args.year >= 2006 &&
    args.year <= 2046
  ) {
    return {
      id: value.id,
      createdAt: value.createdAt,
      call: { name, arguments: { name: args.name, room: args.room, year: args.year } },
    }
  }

  return undefined
}

export function readMcpDrafts(): McpWriteDraft[] {
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch (error) {
    window.localStorage.removeItem(STORAGE_KEY)
    throw new Error('Stored MCP drafts were unreadable and have been removed.', { cause: error })
  }
  if (!Array.isArray(parsed)) {
    window.localStorage.removeItem(STORAGE_KEY)
    throw new Error('Stored MCP drafts were invalid and have been removed.')
  }
  const drafts = parsed.flatMap(item => {
    const draft = parseDraft(item)
    return draft ? [draft] : []
  })
  if (JSON.stringify(drafts) !== JSON.stringify(parsed)) writeMcpDrafts(drafts)
  return drafts
}

export function writeMcpDrafts(drafts: McpWriteDraft[]): void {
  const safeDrafts = drafts.map(draft => {
    const safeDraft = parseDraft(draft)
    if (!safeDraft) throw new Error('An MCP draft is invalid and was not saved.')
    return safeDraft
  })
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeDrafts))
}

export function createMcpDraft(call: McpWriteDraftCall): McpWriteDraft {
  return {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    call,
  }
}
