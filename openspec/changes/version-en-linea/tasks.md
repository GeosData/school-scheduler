## 1. API online

- [ ] 1.1 `api/main.py`: drop `/api/workspace` routes and the `store_db` import; `/api/example` returns `example.workspace.json`; clamp `_timeLimit` to [5, 60]; add `/livez`; CORS from env `CORS_ORIGINS`. Verify: `python -m pytest -q api/test_main.py` (new, with fastapi TestClient: 404 on workspace, example has `levels`, clamp observed by monkeypatching `solve`).
- [ ] 1.2 `api/main.py`: per-IP limit 20 solves per rolling hour, 429 body as in design.md. Verify: test in `api/test_main.py` with 21 calls and `solve` monkeypatched.
- [ ] 1.3 `Dockerfile` and `.dockerignore` at repo root (python:3.12-slim, install `api/requirements.txt` pinned, copy `engine.py`, `api/`, `example.workspace.json`, `config.example.json`; `uvicorn api.main:app --host 0.0.0.0 --port $PORT`); pin versions in `api/requirements.txt` to the ones installed locally. Verify: `gcloud builds submit` is not run here; `python -c "import api.main"` from repo root works.

## 2. Web online mode

- [ ] 2.1 `web/src/store.js`: prefix the 4 fetches with `import.meta.env.VITE_API_URL || ""`; with `VITE_ONLINE === "1"` save and load the workspace in `localStorage["hs_workspace"]`; show the 429 message as a toast. Verify: `cd web && npm run build` and `VITE_ONLINE=1 VITE_API_URL=http://127.0.0.1:8080 npm run build`.

## 3. Landing

- [ ] 3.1 `landing/src/pages/index.astro` and `landing/src/config.ts`: add `onlineUrl: 'https://school-scheduler.geosdata.com'`; hero and final CTA show «Úsalo en línea» and «Descárgalo»; the FAQ «¿Necesito internet?» explains both forms; claims «sin internet» apply only to the download. Verify: `cd landing && npm run build`.

## 4. Deploy and Makefile

- [ ] 4.1 Makefile targets `deploy-api` (gcloud run deploy as design.md, `MSYS2_ARG_CONV_EXCL` for path args) and `deploy-web` (build web online, `wrangler pages deploy web/dist --project-name school-scheduler`). Verify: `make -n deploy-api deploy-web`.
