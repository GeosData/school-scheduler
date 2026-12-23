## Deploy (infra-advisor 2026-12-23)

- API: Cloud Run `school-scheduler-api`, project `geosdata`, region `us-east1`, 2 vCPU, 2Gi, concurrency 1, max-instances 1, timeout 120 s, cpu-boost, unauthenticated. Domain `school-scheduler-api.geosdata.com` (domain mapping + CNAME `ghs.googlehosted.com`, DNS-only), same as pagao-api (`F:/products/geosdata/pagao/docs/deploy.md`).
- Web: Cloudflare Pages project `school-scheduler`, domain `school-scheduler.geosdata.com`, build `web/` with `VITE_ONLINE=1` and `VITE_API_URL=https://school-scheduler-api.geosdata.com`. Wrangler OAuth session, no API token.
- Free margin: about 1.400 solves per month.

## API contract (online service, `api/main.py`)

- `GET /api/example` → 200, body of `example.workspace.json` (same as `app.py:43`).
- `POST /api/solve` body = config → as today; `_timeLimit` read as float and clamped to [5, 60]; missing → 30.
- More than 20 solves per IP in a rolling hour → 429 `{"status":"LIMIT","message":"Llegaste al límite de horarios por hora. Intenta de nuevo en un rato."}`. IP from `X-Forwarded-For` first value, else client host. In-memory (one instance).
- `GET /livez` → 200 `{"status":"ok"}`.
- `/api/workspace` (GET, PUT) absent → 404.
- CORS: allow origin from env `CORS_ORIGINS` (comma list); methods GET, POST.
- Static web mount stays only if `web/dist` exists (local dev).

## Web online mode

- `import.meta.env.VITE_ONLINE === "1"`: `saveWorkspace` writes `localStorage["hs_workspace"]`; `loadWorkspace` reads it. Otherwise today's `/api/workspace` calls.
- Every fetch path is prefixed with `import.meta.env.VITE_API_URL || ""` (4 calls in `web/src/store.js`).
- With 429, show the message from the body as a toast.
