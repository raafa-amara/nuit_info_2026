import type { Localized } from '@/src/types/museum'

export type MuseumRoom = 'Énergie' | 'Santé' | 'Climat' | 'Espace'

export type McpToolCall =
  | { name: 'search_inventions'; arguments: { query: string } }
  | { name: 'get_room_overview'; arguments: { room: MuseumRoom } }
  | { name: 'plan_visit'; arguments: { minutes: number } }
  | {
      name: 'add_invention'
      arguments: { name: string; room: MuseumRoom; year: number; confirmation_code?: string }
    }
  | { name: 'endorse_invention'; arguments: { id: string } }

export interface McpToolDefinition {
  name: McpToolCall['name'] | 'trigger_traversee_event'
  description: Localized
  parameters: string[]
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: 'search_inventions',
    description: {
      fr: 'Recherche les inventions du musée par mot-clé.',
      en: 'Searches museum inventions by keyword.',
    },
    parameters: ['query: string'],
  },
  {
    name: 'get_room_overview',
    description: {
      fr: 'Compte et liste les inventions d’une salle.',
      en: 'Counts and lists inventions in a room.',
    },
    parameters: ['room: "Énergie" | "Santé" | "Climat" | "Espace"'],
  },
  {
    name: 'plan_visit',
    description: {
      fr: 'Compose un parcours chronologique selon la durée disponible.',
      en: 'Creates a chronological itinerary for the available time.',
    },
    parameters: ['minutes: integer (10–240)'],
  },
  {
    name: 'add_invention',
    description: {
      fr: 'Ajoute une invention après confirmation explicite en deux étapes.',
      en: 'Adds an invention after explicit two-step confirmation.',
    },
    parameters: ['name: string', 'room: MuseumRoom', 'year: 2006–2046', 'confirmation_code?: string'],
  },
  {
    name: 'endorse_invention',
    description: {
      fr: 'Restaure une invention existante.',
      en: 'Restores an existing invention.',
    },
    parameters: ['id: string'],
  },
]

export const MCP_CROSSING_TOOL: McpToolDefinition = {
  name: 'trigger_traversee_event',
  description: {
    fr: 'Déclenche un événement Traversée sur les clients connectés (pont optionnel, accès protégé par MCP_API_KEY).',
    en: 'Triggers a Traversée event on connected clients (optional bridge, protected by MCP_API_KEY).',
  },
  parameters: [
    'event: shake | tunnel | exit | uk | fr | family | offline | degraded | online',
  ],
}

export interface McpPrompt {
  id: string
  prompt: Localized
  call: McpToolCall
}

export const MCP_PROMPTS: McpPrompt[] = [
  {
    id: 'search-inventions',
    prompt: {
      fr: 'Recherche les inventions sur les vaccins',
      en: 'Search inventions about vaccines',
    },
    call: { name: 'search_inventions', arguments: { query: 'vaccin' } },
  },
  {
    id: 'room-overview',
    prompt: {
      fr: 'Affiche le contenu de la salle Climat',
      en: 'Show the contents of the Climate room',
    },
    call: { name: 'get_room_overview', arguments: { room: 'Climat' } },
  },
  {
    id: 'plan-visit',
    prompt: {
      fr: 'Planifie une visite de 30 minutes',
      en: 'Plan a 30-minute visit',
    },
    call: { name: 'plan_visit', arguments: { minutes: 30 } },
  },
  {
    id: 'add-invention',
    prompt: {
      fr: 'Propose une invention (ajout en deux étapes)',
      en: 'Propose an invention (two-step confirmation)',
    },
    call: {
      name: 'add_invention',
      arguments: { name: 'Réseau de capteurs océaniques', room: 'Climat', year: 2035 },
    },
  },
  {
    id: 'endorse-invention',
    prompt: {
      fr: 'Restaure le corridor forestier',
      en: 'Restore the forest corridor',
    },
    call: { name: 'endorse_invention', arguments: { id: 'fut-2027-corridor' } },
  },
]

export function createMcpConfigJson(origin = ''): string {
  const base = origin.replace(/\/$/, '')
  return JSON.stringify(
    {
      mcpServers: {
        chronomusee: {
          url: `${base}/api/mcp`,
          headers: { Authorization: 'Bearer <token>' },
        },
      },
    },
    null,
    2,
  )
}

export const MUSEUM_REFRESH_EVENT = 'museum:refresh'
