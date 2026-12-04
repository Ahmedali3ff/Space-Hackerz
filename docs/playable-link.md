# Playable link: building the game for a URL

The game is a single-page app. Shipping a link people can open needs three things
to line up: where the files are served from, how the router prefixes its URLs, and
whether an API is reachable for accounts and leaderboards.

## 1. Base path

`vite.config.ts` reads `VITE_BASE_PATH` (default `/`). Build with the prefix the
game will be served from:

```bash
# root of a domain or subdomain, e.g. https://space-hackerz.example.com/
npm run build

# sub-path, e.g. https://example.com/space-hackerz/ or a GitHub Pages project site
VITE_BASE_PATH=/space-hackerz/ npm run build
```

Vite writes that prefix into every asset URL, and `src/App.tsx` hands the same
prefix to the router as its `basename`, so in-app links stay under it.

## 2. Server rewrites

Routes are real paths (`/level/1`, `/learn`), so the host must serve `index.html`
for unknown paths. `vercel.json` already does this with a catch-all rewrite to
`/index.html`. On a host without rewrites (plain GitHub Pages, a bare S3 bucket)
a hard refresh on a deep route returns 404; the game itself still works from the
entry URL, because navigation after load is client-side.

## 3. API and accounts

`src/services/api-client.ts` reads `VITE_API_URL` and otherwise calls the same
origin. The client is fail-soft: every call returns `null` on network errors, so
the game is fully playable with no backend at all. What needs the backend:

- account register / login
- cloud player profile, mission progress and leaderboard

If the front end is served somewhere the Express server is not, point it at the
deployed API:

```bash
VITE_API_URL=https://api.example.com npm run build
```

The bundled Express server (`server/`, `api/`) uses libSQL/SQLite. A local file
database does not persist on serverless hosts, so a real deployment needs either
a persistent disk or a hosted libSQL/Turso URL.

## 4. Checklist before sending the link out

- [ ] `VITE_BASE_PATH` matches the URL prefix exactly, trailing slash included
- [ ] host rewrites unknown paths to `index.html`
- [ ] `VITE_API_URL` set if the API is on another origin, with CORS allowed for the game's origin
- [ ] load the link in a private window, play mission 1, refresh on a deep route
- [ ] check the network panel: no 404s for assets, no blocked font requests
