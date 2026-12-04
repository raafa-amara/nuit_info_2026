import { z } from 'zod'
import { listInventions, syncMuseumState } from '@/src/mcp/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const contributionSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().min(2).max(80),
  summary: z.string().min(2).max(2000),
  year: z.number().int().min(2006).max(2046),
  category: z.enum(['ecology', 'health', 'tech', 'society']),
})

const syncSchema = z.object({
  contributions: z.array(contributionSchema).max(500),
  integrity: z.record(z.string(), z.number().int().min(0).max(100)),
})

export async function GET() {
  return Response.json({ inventions: listInventions() }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin !== new URL(request.url).origin) {
    return Response.json({ error: 'Origin interdite' }, { status: 403 })
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0)
  if (contentLength > 256 * 1024) {
    return Response.json({ error: 'Requête trop volumineuse' }, { status: 413 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Corps JSON invalide' }, { status: 400 })
  }
  const parsed = syncSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: 'État du musée invalide', details: parsed.error.issues }, { status: 400 })
  }

  return Response.json(
    { inventions: syncMuseumState(parsed.data.contributions, parsed.data.integrity) },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
