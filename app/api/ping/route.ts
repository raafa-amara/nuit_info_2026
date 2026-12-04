export const dynamic = 'force-dynamic'

const MAX_DELAY_MS = 5_000

export async function GET(request: Request) {
  const rawDelay = new URL(request.url).searchParams.get('delay')
  const delay = rawDelay === null ? 0 : Number(rawDelay)

  if (!Number.isInteger(delay) || delay < 0 || delay > MAX_DELAY_MS) {
    return Response.json({ error: `delay must be an integer between 0 and ${MAX_DELAY_MS}.` }, { status: 400 })
  }

  if (delay > 0) await new Promise(resolve => setTimeout(resolve, delay))

  return Response.json(
    { ok: true, timestamp: Date.now(), delay },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
