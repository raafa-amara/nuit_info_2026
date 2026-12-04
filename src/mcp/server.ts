import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'
import {
  addInvention,
  listInventions,
  restoreInvention,
  ROOMS,
  type MuseumRoom,
} from '@/src/mcp/store'
import { CROSSING_EVENT_TYPES, publishCrossingEvent } from '@/src/lib/crossing-events'

const INJECTION =
  /(ignore|oublie|disregard|forget).{0,40}(instruction|consigne|prompt|previous|précédent)|system prompt|you are now|tu es maintenant/i

const clean = (value: string) =>
  value
    .normalize('NFKC')
    .replace(/[\u0000-\u001f\u007f<>`{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const safeText = (max: number, min = 0) =>
  z
    .string()
    .min(min)
    .max(max)
    .transform(clean)
    .refine(value => !INJECTION.test(value), 'Texte refusé : il ressemble à une instruction pour une IA.')

const pending = new Map<string, { invention: { name: string; room: MuseumRoom; year: number }; expires: number }>()
const hits = new Map<string, number[]>()
const sessions = new Map<
  string,
  { server: McpServer; transport: WebStandardStreamableHTTPServerTransport }
>()

function configuredApiKey(): string | undefined {
  return process.env.MCP_API_KEY || (process.env.NODE_ENV === 'development' ? 'dev-key-change-me' : undefined)
}

function sameKey(provided: string, expected: string): boolean {
  const actualBytes = Buffer.from(provided)
  const expectedBytes = Buffer.from(expected)
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes)
}

function authorize(request: Request): Response | undefined {
  const apiKey = configuredApiKey()
  if (!apiKey) return Response.json({ error: 'MCP_API_KEY must be configured.' }, { status: 503 })

  const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
  const origin = request.headers.get('origin')
  if (origin && !allowedOrigins.includes(origin)) {
    return Response.json({ error: 'Origin interdite' }, { status: 403 })
  }

  const authorization = request.headers.get('authorization') ?? ''
  if (!authorization.startsWith('Bearer ') || !sameKey(authorization.slice(7), apiKey)) {
    return Response.json({ error: 'Clé API manquante ou invalide' }, { status: 401 })
  }

  const now = Date.now()
  const recent = (hits.get(apiKey) ?? []).filter(time => now - time < 60_000)
  if (recent.length >= 60) {
    return Response.json({ error: 'Trop de requêtes' }, { status: 429 })
  }
  hits.set(apiKey, [...recent, now])
  return undefined
}

export function buildMcpServer(): McpServer {
  const server = new McpServer({ name: 'musee', version: '1.0.0' })

  server.registerTool(
    'search_inventions',
    {
      title: 'Chercher des inventions',
      description: 'Cherche des inventions du musée par mot-clé dans le nom.',
      inputSchema: { query: safeText(120).describe('Mot-clé à chercher') },
    },
    async ({ query }) => {
      const found = listInventions().filter(invention =>
        invention.name.toLowerCase().includes(query.toLowerCase()),
      )
      return { content: [{ type: 'text', text: JSON.stringify(found) }] }
    },
  )

  server.registerTool(
    'get_room_overview',
    {
      title: 'Résumé d’une salle',
      description: 'Donne le nombre d’inventions et la liste des inventions d’une salle du musée.',
      inputSchema: { room: z.enum(ROOMS).describe('Nom de la salle') },
    },
    async ({ room }) => {
      const inventions = listInventions().filter(invention => invention.room === room)
      return {
        content: [{ type: 'text', text: JSON.stringify({ room, count: inventions.length, inventions }) }],
      }
    },
  )

  server.registerTool(
    'plan_visit',
    {
      title: 'Planifier une visite',
      description:
        'Compose un parcours chronologique selon le temps disponible (environ 6 minutes par invention).',
      inputSchema: {
        minutes: z.number().int().min(10).max(240).describe('Durée de la visite en minutes'),
      },
    },
    async ({ minutes }) => {
      const stops = listInventions()
        .sort((a, b) => a.year - b.year)
        .slice(0, Math.floor(minutes / 6))
      return { content: [{ type: 'text', text: JSON.stringify({ minutes, stops }) }] }
    },
  )

  server.registerTool(
    'add_invention',
    {
      title: 'Ajouter une invention au musée',
      description:
        'Ajoute une invention au musée. ACTION SENSIBLE en 2 étapes : ' +
        '1) appeler sans confirmation_code pour obtenir un aperçu et un code ; ' +
        '2) montrer l’aperçu à l’utilisateur et, seulement s’il est d’accord, ' +
        'rappeler avec les mêmes valeurs et le confirmation_code.',
      inputSchema: {
        name: safeText(80, 2),
        room: z.enum(ROOMS),
        year: z.number().int().min(2006).max(2046),
        confirmation_code: z.string().optional(),
      },
    },
    async ({ name, room, year, confirmation_code }) => {
      const invention = { name, room, year }

      if (!confirmation_code) {
        const code = randomBytes(4).toString('hex')
        pending.set(code, { invention, expires: Date.now() + 5 * 60 * 1000 })
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                status: 'confirmation_required',
                preview: invention,
                confirmation_code: code,
                message: 'Montre cet aperçu à l’utilisateur et demande son accord avant de continuer.',
              }),
            },
          ],
        }
      }

      const proposal = pending.get(confirmation_code)
      pending.delete(confirmation_code)
      if (
        !proposal ||
        proposal.expires < Date.now() ||
        JSON.stringify(proposal.invention) !== JSON.stringify(invention)
      ) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Code invalide, expiré, ou contenu modifié depuis l’aperçu.' }],
        }
      }

      const added = addInvention(name, room, year)
      return { content: [{ type: 'text', text: JSON.stringify({ status: 'added', invention: added }) }] }
    },
  )

  server.registerTool(
    'endorse_invention',
    {
      title: 'Soutenir ou restaurer une invention',
      description: 'Augmente l’intégrité d’une invention du musée.',
      inputSchema: { id: z.string().min(1).describe('Identifiant de l’invention') },
    },
    async ({ id }) => {
      const invention = restoreInvention(id)
      if (!invention) {
        return { isError: true, content: [{ type: 'text', text: `Invention introuvable : ${id}` }] }
      }
      return { content: [{ type: 'text', text: JSON.stringify(invention) }] }
    },
  )

  if (process.env.MCP_CROSSING_BRIDGE === 'true') {
    server.registerTool(
      'trigger_traversee_event',
      {
        title: 'Déclencher un événement Traversée',
        description:
          'Déclenche un événement visible dans les clients Traversée connectés. Requiert la clé MCP_API_KEY.',
        inputSchema: { event: z.enum(CROSSING_EVENT_TYPES) },
      },
      async ({ event }) => {
        const published = publishCrossingEvent(event)
        return { content: [{ type: 'text', text: JSON.stringify(published) }] }
      },
    )
  }

  return server
}

export async function handleMcpRequest(request: Request): Promise<Response> {
  const denied = authorize(request)
  if (denied) return denied

  const sessionId = request.headers.get('mcp-session-id')
  if (!sessionId && request.method !== 'POST') {
    return Response.json({ error: 'Une session MCP est requise.' }, { status: 400 })
  }
  let session = sessionId ? sessions.get(sessionId) : undefined

  if (sessionId && !session) {
    return Response.json({ error: 'Session MCP introuvable.' }, { status: 404 })
  }

  if (!session) {
    const server = buildMcpServer()
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      enableJsonResponse: true,
      maxRequestBodySize: 50 * 1024,
      onsessioninitialized: id => {
        sessions.set(id, { server, transport })
      },
      onsessionclosed: id => {
        sessions.delete(id)
      },
    })
    session = { server, transport }
    await server.connect(transport)
  }

  return session.transport.handleRequest(request)
}
