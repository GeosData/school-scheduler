## Why

Josse 2026-12-23 (D-20261223-edu): every education product ships in two forms the user chooses, online (nothing to install) and downloadable without internet. Today the Generador de horarios ships only as a Windows .exe. A coordinator on a school computer where installing is not allowed, or on a Mac, cannot use it.

request: 2026-12-23 · Josse · «mmm aunque podemos ofrecer ambas, asi no tiene que instalar nada, puede ser» + «esa es la línea de productos en el sector educacion que quiero ofrecer, que respondan a necesidades online y offline»

## What Changes

- `api/main.py` becomes the online service: no shared workspace endpoints, example returns the 3-level workspace, solve time capped, per-IP limit, CORS for the online web.
- `web/` gains an online mode chosen at build time: workspace kept in the browser (localStorage), API calls go to `VITE_API_URL`.
- Dockerfile for Cloud Run; Makefile targets to deploy the API and the web.
- Landing offers both: «Úsalo en línea» and «Descárgalo (sin internet)», each with its own promise.

## Out of scope

- English interface (separate change `interfaz-es-en`).
- Accounts, server-side storage, payments.
- Changes to the .exe (`app.py`) behaviour.

## Discarded

- Solving inside the browser (OR-Tools in WASM): unverified, would delay the online form.
- Keeping `/api/workspace` online: one global row with no auth; schools would overwrite each other.
