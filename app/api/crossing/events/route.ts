import { subscribeToCrossingEvents } from '@/src/lib/crossing-events'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const encoder = new TextEncoder()

export async function GET(request: Request) {
  let closeStream = () => {}
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false
      const close = () => {
        if (closed) return
        closed = true
        unsubscribe()
        clearInterval(heartbeat)
        request.signal.removeEventListener('abort', close)
        try {
          controller.close()
        } catch {
          // The client may have disconnected after the stream was closed.
        }
      }
      const unsubscribe = subscribeToCrossingEvents(event => {
        if (closed) return
        try {
          controller.enqueue(
            encoder.encode(`id: ${event.id}\nevent: crossing\ndata: ${JSON.stringify(event)}\n\n`),
          )
        } catch {
          close()
        }
      })
      const heartbeat = setInterval(() => {
        if (closed) return
        try {
          controller.enqueue(encoder.encode(': keep-alive\n\n'))
        } catch {
          close()
        }
      }, 25_000)
      closeStream = close
      request.signal.addEventListener('abort', close, { once: true })
      controller.enqueue(encoder.encode(': connected\n\n'))
    },
    cancel() {
      closeStream()
    },
  })

  return new Response(stream, {
    headers: {
      'Cache-Control': 'no-cache, no-transform',
      'Content-Type': 'text/event-stream; charset=utf-8',
      'X-Accel-Buffering': 'no',
    },
  })
}
