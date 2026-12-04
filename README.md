# ChronoMusée

## MCP endpoint

The MCP Streamable HTTP endpoint is served by Next.js at `/api/mcp`; no separate
Express process is needed. Copy `.env.example` to `.env.local` and set
`MCP_API_KEY` to a long, random secret. The development server uses
`dev-key-change-me` only when `MCP_API_KEY` is unset; never rely on that fallback
outside local development. Escape literal dollar signs in the `.env.local` value
as `\$` because Next.js expands `$VARIABLE` references when loading env files;
enter the unescaped key in the Connecteur IA field.

Set `ALLOWED_ORIGINS` to a comma-separated list of exact origins that may call
the MCP endpoint, for example `http://localhost:3000`. Requests without an
`Origin` header are still checked for the bearer key. MCP clients must send
`Authorization: Bearer <MCP_API_KEY>`.

Run `npm run dev`, then point an MCP client at
`http://localhost:3000/api/mcp`. In the Connecteur IA view, replace `<token>` in
the copied `mcp.json` with the configured key. The endpoint exposes
`search_inventions`, `get_room_overview`, `plan_visit`, `add_invention`
(two-step confirmation), and `endorse_invention`.

The Next.js process keeps shared MCP exhibit changes in memory. The browser
continues to persist local changes in `localStorage` and synchronizes them when
online; offline actions remain queued locally. Deployments that need exhibit
state to survive process restarts or span multiple instances should connect the
shared store to a durable database.

## Traversée mode and offline behavior

The MIT-licensed Traversée module is served from `public/traversee/` and mounted
by the client-only root provider. The existing Mode Traversée panel remains the
single launcher; open it and choose **Ouvrir les outils Traversée**. Its games
use the current museum records, and future exhibits from 2027–2046 are labelled
as futuristic fiction. The provider synchronizes the module’s FR/EN language
and dark tunnel state with ChronoMusée.

`GET /api/ping` is unauthenticated and returns a no-store JSON response.
`GET /api/ping?delay=2000` can be used to simulate a slow connection (the delay
is limited to 5 seconds). The service worker uses runtime caching for same-origin
pages and static assets; it never caches API/MCP, authenticated, SSE, or write
requests. Offline MCP reads use the local gallery state. Offline
`add_invention` and `endorse_invention` actions are saved as local drafts that
require explicit review and submission after reconnecting; API keys and
confirmation codes are never persisted in those drafts.

For service-worker testing, run `npm run build` followed by `npm run start`,
open the site once online, and then use the browser’s Application/Service
Workers and Network/Offline developer-tools controls.

### Optional MCP ↔ Traversée event bridge

The bridge is disabled by default. Set both `MCP_CROSSING_BRIDGE=true` and
`NEXT_PUBLIC_MCP_CROSSING_BRIDGE=true` to expose the authenticated
`trigger_traversee_event` MCP tool and connect the browser to the
`/api/crossing/events` Server-Sent Events stream. Calls are protected by the
same `MCP_API_KEY`, origin check, and rate limit as the other MCP tools. Events
are process-local, so deployments with multiple server instances need a shared
pub/sub service for cross-instance delivery.

## Cyber Escape Challenge

Play the simulated four-stage museum security challenge at
`https://YOUR_DEPLOYMENT_URL/escape`. Replace the placeholder with your deployed
origin. The story, learning goals, offline-verification notes, and complete
solution key are in [ESCAPE.md](ESCAPE.md).
