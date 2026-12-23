## Deploy (infra-advisor 2026-12-23)

- API: Cloud Run `school-scheduler-api`, project `geosdata`, region `us-east1`, 2 vCPU, 2Gi, concurrency 1, max-instances 2, timeout 120 s, cpu-boost, unauthenticated, env `CORS_ORIGINS=https://school-scheduler.geosdata.com`. Domain `school-scheduler-api.geosdata.com` (domain mapping + CNAME `ghs.googlehosted.com`, DNS-only), as pagao-api (`F:/products/geosdata/pagao/docs/deploy.md`). Build from the root `Dockerfile` with Cloud Build (`--source .`).
- Web: Cloudflare Pages project `school-scheduler` (create if missing), domain `school-scheduler.geosdata.com`, `--branch main`. Built into `web/dist-online` (never `web/dist`, which the .exe packages). Wrangler OAuth session, no API token.
- Free margin: about 1.400 solves per month.

## API contract (online service, `api/main.py`)

- `/api/workspace` (GET, PUT) and `/api/example` absent → 404. `store_db` not imported.
- `POST /api/solve` body = config.
  - Body over 1 MB → 413 `{"status":"ERROR","message":"La configuración es demasiado grande."}`.
  - `_timeLimit`: float clamped to [5, 60]; missing, null or not a number → 30.
  - `validate()` problems → `INVALID` as today; does not count toward the limit.
  - More than 30 solves per IP in a rolling hour → 429 `{"status":"LIMIT","message":"Llegaste al límite de horarios por hora. Intenta de nuevo en un rato."}`. IP = last value of `X-Forwarded-For` (the one Google's front end appends), else `request.client.host`. In-memory dict, per instance.
  - Any other exception → 500 `{"status":"ERROR","message":"No se pudo generar el horario. Intenta de nuevo."}` (same idea as `app.py:70-72`).
- `GET /livez` → 200 `{"status":"ok"}`.
- CORS: `CORSMiddleware` with origins from env `CORS_ORIGINS` (comma list), methods GET and POST, header Content-Type; env unset → no middleware. The middleware also covers 413, 429 and 500 bodies.
- Static mount of `web/dist` stays only if it exists.

## Web (`web/`)

- Mode flag: `const ONLINE = import.meta.env.VITE_ONLINE === "1"`; `const API = import.meta.env.VITE_API_URL || ""` (in `store.js`).
- Example: `import example from "../../example.workspace.json"` bundled in every build; `loadExample` uses it, no fetch. `App.jsx` effect wraps load in try/finally so `hydrated` is always set.
- Workspace: ONLINE → `localStorage["hs_workspace"]` (save and load, JSON); else `/api/workspace` as today, and `saveWorkspace` shows «Guardado» only if `r.ok`.
- Solve: `fetch(API + "/api/solve")`. New branch `data.status === "LIMIT"` → `set({ error: data.message, solving: false })`, `result` untouched. Network error message: ONLINE → «No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.»; else today's text.
- Texts that say «Todo corre en tu computador, sin internet» (`sections.jsx:50`, `Tutorial.jsx:7`): ONLINE → «Funciona en el navegador, sin instalar nada. Tu trabajo se guarda en este navegador.»; else unchanged.
- Report link (`store.js:4-6`): add `&m=online` or `&m=exe`.
- `APP_VERSION` → `"1.0.2"` in `store.js:3` and `app.py:18` (the v1.0.2 release still says 1.0.1).

## Local development

- README: local dev runs the offline server `uvicorn app:app --port 8000` (it keeps `/api/workspace`); `api.main:app` is the online service and is run with `VITE_ONLINE=1`.

## Landing (`landing/`)

- `config.ts`: add `onlineUrl: 'https://school-scheduler.geosdata.com'`.
- `index.astro`: header button and hero: primary «Úsalo en línea» → `onlineUrl`, secondary «Descárgalo gratis» → `downloadUrl`. Eyebrow (`:63`) «Gratis · En línea o sin internet». Badge (`:74`) «En línea o sin internet». Card (`:163`) title «En línea o en tu computador», text «Úsalo en el navegador sin instalar nada, o descárgalo y trabaja sin internet: en el descargable, los datos del colegio nunca salen de tu equipo.» Final CTA (`:198-200`): both buttons. FAQ «¿Necesito internet?» (`:10`): «Para la versión en línea, sí; tu trabajo se guarda en tu navegador y el servidor no guarda los datos. El descargable funciona sin conexión y los datos nunca salen de tu equipo.» FAQ «En Windows» (`:15`): «La versión en línea funciona en cualquier sistema con navegador. El descargable es para Windows.»
