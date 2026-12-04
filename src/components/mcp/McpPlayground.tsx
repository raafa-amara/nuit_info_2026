'use client'

import { Check, Copy, LoaderCircle, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { IntegrityBar } from '@/src/components/exhibition/IntegrityBar'
import { useCopyToClipboard } from '@/src/hooks/useCopyToClipboard'
import { useI18n } from '@/src/hooks/useI18n'
import { useExhibitRecords } from '@/src/hooks/useExhibitRecords'
import { useIsOffline } from '@/src/hooks/useNetwork'
import {
  MCP_PROMPTS,
  MUSEUM_REFRESH_EVENT,
  type McpToolCall,
  type MuseumRoom,
} from '@/src/lib/mcp'
import {
  createMcpDraft,
  readMcpDrafts,
  writeMcpDrafts,
  type McpWriteDraft,
  type McpWriteDraftCall,
} from '@/src/lib/mcpDrafts'
import { pick } from '@/src/lib/text'
import type { Category } from '@/src/types/museum'
import { cn } from '@/lib/utils'

interface PendingConfirmation {
  call: Extract<McpToolCall, { name: 'add_invention' }>
  confirmationCode: string
  draftId?: string
}

interface JsonRpcResponse {
  jsonrpc?: string
  id?: number
  result?: {
    content?: Array<{ type: string; text?: string }>
    isError?: boolean
  }
  error?: { code: number; message: string }
}

interface Invention {
  id?: string
  name: string
  room: MuseumRoom
  year: number
  summary: string
  integrity: number
}

type ToolResult =
  | { tool: 'search_inventions'; inventions: Invention[] }
  | { tool: 'get_room_overview'; room: MuseumRoom; count: number; inventions: Invention[] }
  | { tool: 'plan_visit'; minutes: number; stops: Invention[] }
  | {
      tool: 'add_invention'
      status: 'confirmation_required'
      preview: Pick<Invention, 'name' | 'room' | 'year'>
      confirmationCode: string
    }
  | { tool: 'add_invention'; status: 'added'; invention: Invention }
  | { tool: 'endorse_invention'; invention: Invention }

class McpRequestError extends Error {
  constructor(
    message: string,
    readonly rawResponse: string,
  ) {
    super(message)
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isMuseumRoom = (value: unknown): value is MuseumRoom =>
  value === 'Énergie' || value === 'Santé' || value === 'Climat' || value === 'Espace'

const ROOM_BY_CATEGORY: Record<Category, MuseumRoom> = {
  ecology: 'Climat',
  health: 'Santé',
  tech: 'Espace',
  society: 'Énergie',
}

function getLocalInventions(
  records: ReturnType<typeof useExhibitRecords>,
  lang: 'fr' | 'en',
): Invention[] {
  return records.map(record => ({
    id: record.id,
    name: pick(record.title, lang),
    room: ROOM_BY_CATEGORY[record.category],
    year: record.year,
    summary: pick(record.summary, lang),
    integrity: record.integrity,
  }))
}

function runOfflineRead(
  call: McpToolCall,
  records: ReturnType<typeof useExhibitRecords>,
  lang: 'fr' | 'en',
): { result: ToolResult; payload: unknown } {
  const inventions = getLocalInventions(records, lang)

  switch (call.name) {
    case 'search_inventions': {
      const query = call.arguments.query.trim().toLocaleLowerCase()
      const matchingIds = new Set(
        records
          .filter(record =>
            `${record.title.fr} ${record.title.en} ${record.summary.fr} ${record.summary.en}`
              .toLocaleLowerCase()
              .includes(query),
          )
          .map(record => record.id),
      )
      const matches = inventions.filter(invention => matchingIds.has(invention.id ?? ''))
      return { result: { tool: call.name, inventions: matches }, payload: matches }
    }
    case 'get_room_overview': {
      const matches = inventions.filter(invention => invention.room === call.arguments.room)
      const payload = { room: call.arguments.room, count: matches.length, inventions: matches }
      return { result: { tool: call.name, ...payload }, payload }
    }
    case 'plan_visit': {
      const stops = inventions
        .sort((first, second) => first.year - second.year)
        .slice(0, Math.floor(call.arguments.minutes / 6))
      const payload = { minutes: call.arguments.minutes, stops }
      return { result: { tool: call.name, ...payload }, payload }
    }
    default:
      throw new Error('Only read-only MCP tools can use the offline fallback.')
  }
}

function localJsonRpcResponse(payload: unknown): JsonRpcResponse {
  return {
    jsonrpc: '2.0',
    id: 2,
    result: { content: [{ type: 'text', text: JSON.stringify(payload) }] },
  }
}

function toDraftCall(call: McpToolCall): McpWriteDraftCall | undefined {
  if (call.name === 'endorse_invention') {
    return { name: call.name, arguments: { id: call.arguments.id } }
  }
  if (call.name === 'add_invention' && !call.arguments.confirmation_code) {
    return {
      name: call.name,
      arguments: {
        name: call.arguments.name,
        room: call.arguments.room,
        year: call.arguments.year,
      },
    }
  }
  return undefined
}

async function postMcpRequest(
  body: Record<string, unknown>,
  token: string,
  sessionId?: string,
): Promise<Response> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json, text/event-stream',
    'Content-Type': 'application/json',
  }
  if (sessionId) headers['mcp-session-id'] = sessionId

  return fetch('/api/mcp', { method: 'POST', headers, body: JSON.stringify(body) })
}

async function readMcpResponse(response: Response): Promise<JsonRpcResponse> {
  const text = await response.text()
  if (!response.ok) {
    throw new McpRequestError(text || `MCP request failed (${response.status})`, text)
  }

  try {
    return text ? (JSON.parse(text) as JsonRpcResponse) : {}
  } catch {
    throw new McpRequestError('The MCP server returned invalid JSON.', text)
  }
}

async function executeMcpTool(call: McpToolCall, token: string): Promise<JsonRpcResponse> {
  const initializeResponse = await postMcpRequest(
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'chrono-museum-playground', version: '1.0.0' },
      },
    },
    token,
  )
  const initializeResult = await readMcpResponse(initializeResponse)
  if (initializeResult.error) {
    throw new McpRequestError(initializeResult.error.message, JSON.stringify(initializeResult, null, 2))
  }

  const sessionId = initializeResponse.headers.get('mcp-session-id')
  if (!sessionId) {
    throw new McpRequestError(
      'The MCP initialize response did not include a session ID.',
      JSON.stringify(initializeResult, null, 2),
    )
  }

  try {
    const initializedResponse = await postMcpRequest(
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      token,
      sessionId,
    )
    if (!initializedResponse.ok) {
      const text = await initializedResponse.text()
      throw new McpRequestError(
        text || `MCP notification failed (${initializedResponse.status})`,
        text,
      )
    }

    const toolResponse = await postMcpRequest(
      {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: { name: call.name, arguments: call.arguments },
      },
      token,
      sessionId,
    )
    return await readMcpResponse(toolResponse)
  } finally {
    try {
      const closeResponse = await fetch('/api/mcp', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, 'mcp-session-id': sessionId },
      })
      if (!closeResponse.ok && closeResponse.status !== 404) {
        console.error(`Unable to close MCP session (${closeResponse.status}).`)
      }
    } catch (error) {
      console.error('Unable to close MCP session.', error)
    }
  }
}

function parseInvention(value: unknown): Invention | undefined {
  if (!isRecord(value)) return undefined
  const { id, name, room, year, summary, integrity } = value
  if (
    (id !== undefined && typeof id !== 'string') ||
    typeof name !== 'string' ||
    !isMuseumRoom(room) ||
    typeof year !== 'number' ||
    !Number.isFinite(year) ||
    typeof summary !== 'string' ||
    typeof integrity !== 'number' ||
    !Number.isFinite(integrity) ||
    integrity < 0 ||
    integrity > 100
  ) {
    return undefined
  }
  return { id, name, room, year, summary, integrity }
}

function parseInventions(value: unknown): Invention[] | undefined {
  if (!Array.isArray(value)) return undefined
  const inventions = value.map(parseInvention)
  return inventions.every((invention): invention is Invention => invention !== undefined)
    ? inventions
    : undefined
}

function parseToolResult(
  call: McpToolCall,
  response: JsonRpcResponse,
  errorMessages: { invalid: string; missing: string },
): ToolResult {
  if (response.error) throw new Error(response.error.message)
  if (!response.result) throw new Error(errorMessages.missing)
  if (response.result.isError) {
    throw new Error(response.result.content?.[0]?.text || errorMessages.invalid)
  }

  const text = response.result.content?.[0]?.text
  if (!text) throw new Error(errorMessages.missing)

  let payload: unknown
  try {
    payload = JSON.parse(text)
  } catch {
    throw new Error(errorMessages.invalid)
  }
  if (!isRecord(payload) && !Array.isArray(payload)) throw new Error(errorMessages.invalid)

  switch (call.name) {
    case 'search_inventions': {
      const inventions = parseInventions(payload)
      if (!inventions) throw new Error(errorMessages.invalid)
      return { tool: call.name, inventions }
    }
    case 'get_room_overview': {
      if (
        !isRecord(payload) ||
        !isMuseumRoom(payload.room) ||
        typeof payload.count !== 'number' ||
        !Number.isInteger(payload.count)
      ) {
        throw new Error(errorMessages.invalid)
      }
      const inventions = parseInventions(payload.inventions)
      if (!inventions || inventions.length !== payload.count) throw new Error(errorMessages.invalid)
      return { tool: call.name, room: payload.room, count: payload.count, inventions }
    }
    case 'plan_visit': {
      if (
        !isRecord(payload) ||
        typeof payload.minutes !== 'number' ||
        !Number.isInteger(payload.minutes)
      ) {
        throw new Error(errorMessages.invalid)
      }
      const stops = parseInventions(payload.stops)
      if (!stops) throw new Error(errorMessages.invalid)
      return { tool: call.name, minutes: payload.minutes, stops }
    }
    case 'add_invention': {
      if (!isRecord(payload)) throw new Error(errorMessages.invalid)
      if (payload.status === 'confirmation_required') {
        const preview = isRecord(payload.preview) ? payload.preview : undefined
        if (
          !preview ||
          typeof preview.name !== 'string' ||
          !isMuseumRoom(preview.room) ||
          typeof preview.year !== 'number' ||
          !Number.isFinite(preview.year) ||
          typeof payload.confirmation_code !== 'string'
        ) {
          throw new Error(errorMessages.invalid)
        }
        return {
          tool: call.name,
          status: 'confirmation_required',
          preview: { name: preview.name, room: preview.room, year: preview.year },
          confirmationCode: payload.confirmation_code,
        }
      }
      if (payload.status === 'added') {
        const invention = parseInvention(payload.invention)
        if (!invention) throw new Error(errorMessages.invalid)
        return { tool: call.name, status: 'added', invention }
      }
      throw new Error(errorMessages.invalid)
    }
    case 'endorse_invention': {
      const invention = parseInvention(payload)
      if (!invention) throw new Error(errorMessages.invalid)
      return { tool: call.name, invention }
    }
  }
}

function normalizeApiKey(value: string): string {
  return value.trim().replace(/\\\$/g, '$')
}

function buildRawRequest(call: McpToolCall): string {
  const initialize = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'chrono-museum-playground', version: '1.0.0' },
    },
  }
  const initialized = { jsonrpc: '2.0', method: 'notifications/initialized' }
  const toolCall = {
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: { name: call.name, arguments: call.arguments },
  }
  return JSON.stringify({ initialize, initialized, toolCall }, null, 2)
}

function RoomBadge({ room }: { room: MuseumRoom }) {
  return (
    <span className="inline-flex rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
      {room}
    </span>
  )
}

function InventionCard({ invention }: { invention: Invention }) {
  const { t } = useI18n()
  return (
    <article className="space-y-3 rounded-xl border border-border bg-background p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-semibold">{invention.name}</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('mcpYear')}: {invention.year}
          </p>
        </div>
        <RoomBadge room={invention.room} />
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{invention.summary}</p>
      <IntegrityBar value={invention.integrity} />
    </article>
  )
}

function ToolResultView({
  result,
  onConfirm,
  isRunning,
}: {
  result: ToolResult
  onConfirm: () => void
  isRunning: boolean
}) {
  const { t } = useI18n()

  switch (result.tool) {
    case 'search_inventions':
      return (
        <section className="space-y-4">
          <p className="font-medium">{t('mcpSearchCount', { count: result.inventions.length })}</p>
          {result.inventions.length === 0 ? (
            <p className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
              {t('mcpNoInventions')}
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {result.inventions.map((invention, index) => (
                <InventionCard key={invention.id ?? `${invention.name}-${invention.year}-${index}`} invention={invention} />
              ))}
            </div>
          )}
        </section>
      )
    case 'get_room_overview':
      return (
        <section className="space-y-4">
          <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
            <RoomBadge room={result.room} />
            <span className="text-sm font-medium">{t('mcpRoomCount', { count: result.count })}</span>
          </header>
          {result.inventions.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {result.inventions.map((invention, index) => (
                <InventionCard key={invention.id ?? `${invention.name}-${invention.year}-${index}`} invention={invention} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
              {t('mcpNoInventions')}
            </p>
          )}
        </section>
      )
    case 'plan_visit':
      return (
        <section className="space-y-4">
          <h4 className="font-heading text-lg font-semibold">
            {t('mcpPlanTitle', { minutes: result.minutes, count: result.stops.length })}
          </h4>
          {result.stops.length === 0 ? (
            <p className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
              {t('mcpNoStops')}
            </p>
          ) : (
            <ol className="space-y-3 border-s border-border ps-4">
              {result.stops.map((stop, index) => (
                <li key={stop.id ?? `${stop.name}-${stop.year}-${index}`} className="relative">
                  <span className="absolute -start-[1.32rem] top-1 size-2.5 rounded-full border-2 border-background bg-primary" />
                  <article className="space-y-2 rounded-xl border border-border bg-background p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="font-semibold">{t('mcpStep', { number: index + 1 })}</h5>
                      <RoomBadge room={stop.room} />
                    </div>
                    <p className="text-sm font-medium">{stop.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {stop.year} · {stop.summary}
                    </p>
                  </article>
                </li>
              ))}
            </ol>
          )}
        </section>
      )
    case 'add_invention':
      if (result.status === 'confirmation_required') {
        return (
          <section className="space-y-4 rounded-xl border border-brass/60 bg-brass/10 p-4">
            <h4 className="font-heading text-lg font-semibold">{t('mcpAddPreviewTitle')}</h4>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{result.preview.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t('mcpYear')}: {result.preview.year}
                </p>
              </div>
              <RoomBadge room={result.preview.room} />
            </div>
            <p className="break-all font-mono text-xs">
              {t('mcpConfirmationCode')}: {result.confirmationCode}
            </p>
            <Button onClick={onConfirm} disabled={isRunning}>
              {isRunning && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {t('mcpConfirmAdd')}
            </Button>
          </section>
        )
      }
      return (
        <div role="status" className="rounded-xl border border-signal/50 bg-signal/10 p-4">
          <p className="font-semibold text-signal">{t('mcpAddSuccess')}</p>
          <p className="mt-2 text-sm">
            {result.invention.name} · {result.invention.year} · {result.invention.room}
          </p>
        </div>
      )
    case 'endorse_invention':
      return (
        <section className="space-y-3 rounded-xl border border-signal/50 bg-signal/10 p-4">
          <p className="font-semibold text-signal">{t('mcpEndorseSuccess')}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-semibold">{result.invention.name}</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('mcpYear')}: {result.invention.year}
              </p>
            </div>
            <RoomBadge room={result.invention.room} />
          </div>
          <IntegrityBar value={result.invention.integrity} />
        </section>
      )
  }
}

export function McpPlayground() {
  const { lang, t } = useI18n()
  const isOffline = useIsOffline()
  const records = useExhibitRecords()
  const { copied, copy } = useCopyToClipboard()
  const [selectedId, setSelectedId] = useState(MCP_PROMPTS[0].id)
  const [token, setToken] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const [toolResult, setToolResult] = useState<ToolResult | null>(null)
  const [friendlyError, setFriendlyError] = useState<string | null>(null)
  const [rawRequest, setRawRequest] = useState<string | null>(null)
  const [rawResponse, setRawResponse] = useState<string | null>(null)
  const [pendingConfirmation, setPendingConfirmation] = useState<PendingConfirmation | null>(null)
  const [offlineNotice, setOfflineNotice] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<McpWriteDraft[]>([])
  const selected = MCP_PROMPTS.find(prompt => prompt.id === selectedId) ?? MCP_PROMPTS[0]

  useEffect(() => {
    try {
      setDrafts(readMcpDrafts())
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setFriendlyError(t('mcpExecutionError', { error: message }))
    }
  }, [t])

  useEffect(() => {
    if (!isOffline || !pendingConfirmation) return
    setPendingConfirmation(null)
    setToolResult(null)
    setRawRequest(null)
    setRawResponse(null)
    setOfflineNotice(t('mcpDraftNoConfirmation'))
  }, [isOffline, pendingConfirmation, t])

  function selectPrompt(id: string) {
    setSelectedId(id)
    setToolResult(null)
    setFriendlyError(null)
    setRawRequest(null)
    setRawResponse(null)
    setPendingConfirmation(null)
    setOfflineNotice(null)
  }

  async function runCall(call: McpToolCall, draftId?: string) {
    setIsRunning(true)
    setToolResult(null)
    setFriendlyError(null)
    setOfflineNotice(null)
    setPendingConfirmation(null)
    setRawRequest(buildRawRequest(call))
    setRawResponse(null)
    try {
      if (isOffline) {
        if (
          call.name === 'search_inventions' ||
          call.name === 'get_room_overview' ||
          call.name === 'plan_visit'
        ) {
          const local = runOfflineRead(call, records, lang)
          setToolResult(local.result)
          setRawResponse(JSON.stringify(localJsonRpcResponse(local.payload), null, 2))
          setOfflineNotice(t('mcpOfflineFallback'))
          return
        }

        const draftCall = toDraftCall(call)
        if (!draftCall) {
          setOfflineNotice(t('mcpDraftNoConfirmation'))
          return
        }
        const draft = createMcpDraft(draftCall)
        const nextDrafts = [...drafts, draft]
        writeMcpDrafts(nextDrafts)
        setDrafts(nextDrafts)
        setOfflineNotice(t('mcpDraftSaved'))
        setRawResponse(
          JSON.stringify(
            {
              jsonrpc: '2.0',
              id: 2,
              result: {
                content: [
                  {
                    type: 'text',
                    text: JSON.stringify({
                      status: 'draft_only',
                      draft: { name: draft.call.name, arguments: draft.call.arguments },
                    }),
                  },
                ],
              },
            },
            null,
            2,
          ),
        )
        return
      }

      const response = await executeMcpTool(call, normalizeApiKey(token))
      setRawResponse(JSON.stringify(response, null, 2))
      const result = parseToolResult(call, response, {
        invalid: t('mcpInvalidResponse'),
        missing: t('mcpMissingResponse'),
      })
      setToolResult(result)

      if (
        call.name === 'add_invention' &&
        result.tool === 'add_invention' &&
        result.status === 'confirmation_required'
      ) {
        setPendingConfirmation({ call, confirmationCode: result.confirmationCode, draftId })
      } else if (
        result.tool === 'endorse_invention' ||
        (result.tool === 'add_invention' && result.status === 'added')
      ) {
        window.dispatchEvent(new Event(MUSEUM_REFRESH_EVENT))
        if (draftId) {
          const nextDrafts = drafts.filter(draft => draft.id !== draftId)
          writeMcpDrafts(nextDrafts)
          setDrafts(nextDrafts)
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setFriendlyError(t('mcpExecutionError', { error: message }))
      if (error instanceof McpRequestError && error.rawResponse) {
        setRawResponse(error.rawResponse)
      } else {
        setRawResponse(JSON.stringify({ error: message }, null, 2))
      }
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <section aria-labelledby="mcp-playground-title" className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h3 id="mcp-playground-title" className="font-heading text-xl font-semibold">
        {t('mcpPlaygroundTitle')}
      </h3>

      <div role="group" aria-label={t('mcpPromptsTitle')} className="mt-4 flex flex-col gap-2">
        {MCP_PROMPTS.map(prompt => {
          const active = prompt.id === selected.id
          return (
            <button
              key={prompt.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectPrompt(prompt.id)}
              className={cn(
                'rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                active ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/60',
              )}
            >
              {pick(prompt.prompt, lang)}
            </button>
          )
        })}
      </div>

      <div className="mt-6 space-y-5">
        <div className="space-y-1.5">
          <label htmlFor="mcp-api-key" className="text-sm font-medium">
            {t('mcpApiKeyLabel')}
          </label>
          <input
            id="mcp-api-key"
            type="password"
            autoComplete="off"
            value={token}
            onChange={event => setToken(event.target.value)}
            aria-describedby="mcp-api-key-hint"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          <p id="mcp-api-key-hint" className="text-xs text-muted-foreground">
            {t('mcpApiKeyHint')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
          <div>
            <p className="font-mono text-sm font-semibold text-primary">{selected.call.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{pick(selected.prompt, lang)}</p>
          </div>
          <Button
            onClick={() => void runCall(selected.call)}
            disabled={isRunning || (!isOffline && !token.trim())}
          >
            {isRunning ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Play aria-hidden="true" />}
            {t('mcpRun')}
          </Button>
        </div>

        {friendlyError && (
          <div role="alert" className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm">
            {friendlyError}
          </div>
        )}

        {offlineNotice && (
          <div role="status" className="rounded-xl border border-brass/50 bg-brass/10 p-4 text-sm">
            {offlineNotice}
          </div>
        )}

        {drafts.length > 0 && (
          <section aria-labelledby="mcp-drafts-title" className="space-y-3 rounded-xl border border-border p-4">
            <h4 id="mcp-drafts-title" className="font-semibold">
              {t('mcpDraftQueueTitle')} ({drafts.length})
            </h4>
            <ul className="space-y-2">
              {drafts.map(draft => (
                <li
                  key={draft.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-background p-3"
                >
                  <span className="min-w-0 text-sm">
                    <span className="font-mono font-medium">{draft.call.name}</span>
                    {'name' in draft.call.arguments
                      ? ` · ${draft.call.arguments.name} · ${draft.call.arguments.room} · ${draft.call.arguments.year}`
                      : ` · ${draft.call.arguments.id}`}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isOffline || !token.trim() || isRunning}
                      onClick={() => void runCall(draft.call, draft.id)}
                    >
                      {t('mcpDraftSubmit')}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        try {
                          const nextDrafts = drafts.filter(item => item.id !== draft.id)
                          writeMcpDrafts(nextDrafts)
                          setDrafts(nextDrafts)
                        } catch (error) {
                          const message = error instanceof Error ? error.message : String(error)
                          setFriendlyError(t('mcpExecutionError', { error: message }))
                        }
                      }}
                    >
                      {t('mcpDraftRemove')}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {toolResult && (
          <div className="space-y-3" aria-live="polite">
            <p className="text-sm font-medium">{t('mcpResultLabel')}</p>
            <ToolResultView
              result={toolResult}
              isRunning={isRunning}
              onConfirm={() => {
                if (!pendingConfirmation) return
                void runCall({
                  ...pendingConfirmation.call,
                  arguments: {
                    ...pendingConfirmation.call.arguments,
                    confirmation_code: pendingConfirmation.confirmationCode,
                  },
                }, pendingConfirmation.draftId)
              }}
            />
          </div>
        )}

        {(rawRequest || rawResponse) && (
          <details className="rounded-xl border border-border bg-background">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring">
              {t('mcpRawInspector')}
            </summary>
            <div className="space-y-4 border-t border-border p-4">
              {rawRequest && (
                <section>
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-sm font-medium">{t('mcpRawCall')}</h4>
                    <Button variant="outline" size="sm" onClick={() => void copy(rawRequest)}>
                      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                      {copied ? t('mcpCopied') : t('mcpCopyCall')}
                    </Button>
                  </div>
                  <pre className="mt-2 max-h-72 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed">
                    <code>{rawRequest}</code>
                  </pre>
                </section>
              )}
              {rawResponse && (
                <section>
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-sm font-medium">{t('mcpRawResponse')}</h4>
                    <Button variant="outline" size="sm" onClick={() => void copy(rawResponse)}>
                      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                      {copied ? t('mcpCopied') : t('mcpCopyResponse')}
                    </Button>
                  </div>
                  <pre className="mt-2 max-h-72 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed">
                    <code>{rawResponse}</code>
                  </pre>
                </section>
              )}
            </div>
          </details>
        )}
      </div>
    </section>
  )
}
