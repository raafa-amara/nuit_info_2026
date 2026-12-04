# ChronoMusée

ChronoMusée is a bilingual (French/English) interactive museum built with
Next.js App Router, TypeScript, and React. Visitors explore real achievements
from 2006–2026 and fictional memories from 2026–2046, restore exhibit
integrity, try two simulated cybersecurity challenges, and explore a
"Traversée sous la Manche" mode inspired by the Nuit de l'Info / Getlink
challenge.

## What visitors can do

### The museum

The home page (`/`) contains three sections accessible from the main
navigation:

- **Exposition** — browse the timeline and exhibit cards, search and filter by
  era or category, open exhibit details, and contribute a future achievement.
  Integrity and restoration statistics show how well the future archive is
  being preserved. Future contributions and exhibit integrity are stored in
  the browser and synchronized with the server when online.
- **Cyber Escape** — solve three sequential archive missions: find a key in
  exhibit metadata, decode a Caesar-cipher message, and identify a suspicious
  firewall-log entry to unlock the master archive.
- **Connecteur IA** — inspect the available MCP tools, run example requests in
  the interactive console, view formatted results and raw JSON-RPC, and copy
  the connection configuration for an MCP client.

The header also includes the **Mode Traversée** controls. They simulate
connectivity and crossing events, offer a family quiz, and connect the
Traversée module's museum activities to the current exhibit records. The
interface supports French and English, light and dark themes, and a tunnel
theme.

### The separate `/escape` challenge

`/escape` is a second, four-stage, self-contained cybersecurity exercise. It
asks visitors to solve:

1. **Cryptography** — decode a Caesar-shifted clue.
2. **Digital forensics** — find the suspicious write in a mock audit log.
3. **Network security** — identify a prompt-injection attempt in a static
   mock MCP capture.
4. **Simulated web security** — identify a tampered record in a read-only
   mock admin screen and assemble the archive code.

This challenge is educational and simulated: it does not call the MCP API,
test a real system, or change museum records. Progress, hints, and best time
are saved only in the browser. The game supports French and English, keyboard
navigation, reduced motion, dark/tunnel styling, and offline play after the
route has been cached once.

## Run locally

### Requirements

- Node.js 20.9 or newer (required by the installed Next.js version).
- `pnpm` 12.3.4, as declared in `package.json`. `npm` can also run the
  scripts; use one package manager consistently.

### Install and start

From the project directory:

```powershell
Copy-Item .env.example .env.local
pnpm install
pnpm dev
```

Open <http://localhost:3000>. If you use npm instead, run `npm install` and
`npm run dev`. Restart the development server after changing `.env.local`.

### Configure the MCP endpoint

Edit `.env.local` and replace the example values:

```dotenv
MCP_API_KEY=replace-with-a-long-random-secret
ALLOWED_ORIGINS=http://localhost:3000
MCP_CROSSING_BRIDGE=false
NEXT_PUBLIC_MCP_CROSSING_BRIDGE=false
```

- `MCP_API_KEY` is required in production. In development only, the server
  falls back to `dev-key-change-me` if the variable is unset. Do not use that
  fallback on a deployed or shared server. The MCP console and external
  clients must send `Authorization: Bearer <MCP_API_KEY>`.
- `ALLOWED_ORIGINS` is a comma-separated list of exact origins allowed to call
  MCP, for example `http://localhost:3000`. If it is empty, browser requests
  that include an `Origin` header are rejected. Requests without an `Origin`
  header still need the bearer key.
- If the key contains a literal `$`, write it as `\$` in `.env.local` so
  Next.js does not expand it as an environment-variable reference. Enter the
  actual, unescaped key in the Connecteur IA console.
- To enable the optional MCP-to-Traversée event bridge, set both
  `MCP_CROSSING_BRIDGE=true` and `NEXT_PUBLIC_MCP_CROSSING_BRIDGE=true`.

Keep `.env.local` private; it is ignored by Git. `.env.example` contains
placeholders, not a production key.

## MCP tools and API routes

The MCP Streamable HTTP server runs inside Next.js at `/api/mcp`; no separate
Express server is needed. It exposes:

| Tool | Purpose |
| --- | --- |
| `search_inventions` | Search exhibit names by keyword. |
| `get_room_overview` | List and count inventions in a museum room. |
| `plan_visit` | Build a chronological visit plan, about six minutes per stop. |
| `add_invention` | Add an exhibit only after a two-step preview and explicit confirmation. |
| `endorse_invention` | Restore an existing exhibit and increase its integrity. |
| `trigger_traversee_event` | Optional tool, available only when the event bridge is enabled. |

The server validates inputs, filters suspicious instruction-like text, checks
the bearer key using a timing-safe comparison, enforces allowed origins, and
rate-limits requests. For an MCP client, use
`http://localhost:3000/api/mcp` and configure the `Authorization` header with
the same key. The Connecteur IA view generates a `mcp.json` example for the
current host.

Other routes:

| Route | Purpose |
| --- | --- |
| `GET /api/exhibits` | Read the shared server-side exhibit snapshot. |
| `POST /api/exhibits` | Validate and synchronize the browser's museum state; same-origin only. |
| `GET /api/ping` | Check connectivity. `?delay=2000` simulates a slow response (maximum 5 seconds). |
| `GET /api/crossing/events` | Optional Server-Sent Events stream for Traversée bridge events. |

### Data and offline behavior

The browser stores language, theme, integrity values, visitor contributions,
and pending offline actions in `localStorage`. It synchronizes museum state
when online. Offline MCP reads use the local gallery; offline MCP writes are
kept as drafts for review and submission after reconnecting. API keys and
confirmation codes are not saved in those drafts.

The shared server-side MCP exhibit store is currently in memory. Its changes
can be lost when the server restarts and are not shared across multiple
server instances. Use a durable database and shared event/pub-sub service if
deployment requires persistence or multiple instances.

The service worker is enabled in production. To test offline behavior, build
and start the production server, visit the site once while online, then use
the browser's developer tools to switch the page to offline:

```powershell
pnpm build
pnpm start
```

The service worker runtime-caches same-origin pages and eligible static
assets; it does not cache authenticated MCP requests, API writes, or the
crossing event stream.

## CTF answer keys

These are two different games. The answers are listed here for maintainers
and reviewers; the `/escape` guide also includes its complete walkthrough.

<details>
<summary>Show the three answers for the Cyber Escape tab on the home page</summary>

In order:

1. `ORBIT-17` — hidden transmission key in a future exhibit's technical
   details.
2. `RESTAURER LA MEMOIRE` — the Caesar-shifted message decodes to this phrase.
3. `203.0.113.66` — the IP address on the mock firewall `BYPASS` entry.

The answer constants and validation are in
[`src/lib/ctf.ts`](./src/lib/ctf.ts).

</details>

<details>
<summary>Show the four answers and final code for `/escape`</summary>

In order:

1. `ZEPHYR`
2. `AUD-2046-7F`
3. `CAP-13`
4. Tampered exhibit ID: `arc-2016-echoharbor`

The final archive code is:

```text
ZEPHYR-AUD-2046-7F-CAP-13-arc-2016-echoharbor
```

The accepted-answer hashes are in
[`src/lib/escape-game.ts`](./src/lib/escape-game.ts). The full clue-by-clue
walkthrough and explanation are in [`ESCAPE.md`](./ESCAPE.md).

</details>

## Project layout

| Path | Contents |
| --- | --- |
| `app/` | Next.js pages (`/`, `/escape`) and API route handlers. |
| `src/components/` | Museum, exhibition, CTF, MCP, and Traversée user interfaces. |
| `src/data/exhibits.ts` | Bilingual seed exhibit records. |
| `src/mcp/server.ts` | MCP tools, authentication, rate limiting, and HTTP handling. |
| `src/mcp/store.ts` | Shared in-memory exhibit data used by MCP and the exhibits API. |
| `src/lib/store.ts` | Browser museum state and local persistence. |
| `src/lib/ctf.ts` | Three-step home-page CTF answers and fixtures. |
| `src/lib/escape-game.ts` | Salted SHA-256 checks for `/escape`; it contains hashes, not plaintext answers. |
| `public/traversee/` | Traversée module assets and its license. |
| `public/sw.js` | Production service worker and runtime caching rules. |
| `ESCAPE.md` | Story, rules, learning goals, and complete `/escape` solution. |

## Type-check and production build

```powershell
npx tsc --noEmit
pnpm build
pnpm start
```

The available package scripts are `dev`, `build`, and `start`. There is no
dedicated `lint` or `test` script in `package.json`.
