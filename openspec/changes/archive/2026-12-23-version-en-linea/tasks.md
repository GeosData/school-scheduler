## 1. API online

- [x] 1.1 `api/main.py` as design.md «API contract» (routes, 413, clamp, 500, /livez, CORS). Add `api/requirements-dev.txt` with `httpx` and `pytest`. Tests in `api/test_main.py` with FastAPI TestClient: 404 on `/api/workspace` and `/api/example`; clamp observed by monkeypatching `api.main.solve` (600 → 60, "abc" → 30, null → 30); 413 with a 1.1 MB body; 500 JSON when solve raises; a blocked config (the one in `test_engine.py::test_validate_catches_blocks_that_do_not_fit_between_breaks`) returns `INVALID` naming the teacher; CORS header present on a 429 with `CORS_ORIGINS` set. Verify: `python -m pytest -q api/test_main.py`.
- [x] 1.2 Per-IP limit in `api/main.py` as design.md. Tests: 31st solve from the same last `X-Forwarded-For` → 429 `LIMIT`; a different IP passes; `INVALID` answers do not count. Verify: `python -m pytest -q api/test_main.py`.
- [x] 1.3 Root `Dockerfile` (python:3.12-slim; install `api/requirements.txt` with versions pinned to the local ones; copy `engine.py`, `api/`; `CMD uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-8080}`) and `.dockerignore` (web, landing, node_modules, build, dist, *.db, *.exe). Verify: Cloud Build builds the image in `make deploy-api` and `curl -s <run.app URL>/livez` answers 200 (local Docker daemon is off on this machine).

## 2. Web

- [x] 2.1 `web/src/store.js` and `web/src/App.jsx` as design.md «Web» (API prefix, bundled example, localStorage in ONLINE, `r.ok` check, LIMIT branch, network message, report `m=`, APP_VERSION 1.0.2; `app.py:18` too). Verify: `cd web && npm run build` and `VITE_ONLINE=1 VITE_API_URL=https://school-scheduler-api.geosdata.com npx vite build --outDir dist-online`; then `grep -c "hs_workspace" web/dist-online/assets/*.js` > 0 and `grep -c "school-scheduler-api" web/dist/assets/*.js` = 0.
- [x] 2.2 `web/src/sections.jsx:50` and `web/src/Tutorial.jsx:7` texts by mode as design.md. Verify: both builds; `grep -c "sin instalar nada" web/dist-online/assets/*.js` > 0 and = 0 in `web/dist`.

## 3. Landing

- [x] 3.1 `landing/src/config.ts` and `landing/src/pages/index.astro` texts exactly as design.md «Landing». Verify: `cd landing && npm run build` and `grep -c "Úsalo en línea" landing/dist/index.html` > 0.

## 4. Makefile and README

- [x] 4.1 Makefile targets `deploy-api` (gcloud run deploy as design.md, with `export MSYS2_ARG_CONV_EXCL := --startup-probe`, startup probe `/livez`) and `deploy-web` (online build into `web/dist-online`, `npx wrangler pages deploy web/dist-online --project-name school-scheduler --branch main`). README «Local» section as design.md. Verify: `make -n deploy-api deploy-web` prints the commands; real run happens in the deploy stage.
