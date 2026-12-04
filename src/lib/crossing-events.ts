export const CROSSING_EVENT_TYPES = [
  'shake',
  'tunnel',
  'exit',
  'uk',
  'fr',
  'family',
  'offline',
  'degraded',
  'online',
] as const

export type CrossingEventType = (typeof CROSSING_EVENT_TYPES)[number]

export interface CrossingEvent {
  id: string
  type: CrossingEventType
  timestamp: number
}

type Listener = (event: CrossingEvent) => void
interface CrossingEventStore {
  listeners: Set<Listener>
  sequence: number
}

const root = globalThis as typeof globalThis & { __chronoCrossingEvents?: CrossingEventStore }
const store = (root.__chronoCrossingEvents ??= { listeners: new Set(), sequence: 0 })

export function publishCrossingEvent(type: CrossingEventType): CrossingEvent {
  const event = { id: String(++store.sequence), type, timestamp: Date.now() }
  for (const listener of store.listeners) listener(event)
  return event
}

export function subscribeToCrossingEvents(listener: Listener): () => void {
  store.listeners.add(listener)
  return () => store.listeners.delete(listener)
}
