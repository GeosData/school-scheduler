# Estado — school-scheduler

perfil: app
ciclo: activo

Protocolo: `docs/status-protocol.md` del vault. Origen: triage de proyectos `F:\PROYECTOS-TRIAGE.md` (2026-11-18).

## T-001 · Commitear cambios pendientes
- status: done
- owner: claude
- verified: 2026-11-19
- evidence: Commits empujados 2026-11-18; quedan 2 cambios sin commitear; sin URL. 2026-11-19: commit 9059d39 pusheado (reglas de diseño, .wrangler/ ignorado)
- verify: `git -C F:/products/geosdata/school-scheduler status --porcelain`

## T-002 · Contar visitas en jotive_fleet_pageviews (señal por frente)
- status: open
- owner: claude
- verified: 2026-12-11
- evidence: auditoría 2026-12-11 (Core/reports/audits/2026-12-11-auditoria-modo-trabajo.md): este frente está publicado y no envía visitas; Pheme lo muestra como "sin medir"
- plan: copiar functions/_middleware.ts y el binding ANALYTICS de wrangler.toml de F:\internal\tools\validation-landing (commit e748b2a; filtra bots) con PRODUCT_SLUG = school-scheduler; si no es Cloudflare Pages, enviar POST https://analytics.geosdata.com/events con name pageview; poner project_id en Pheme config/distribution.json → fronts
- verify: `make fronts` en F:\internal\consoles\internal-console muestra visitantes para school-scheduler en vez de "sin medir"

## T-003 · Validar bloques y no solo horas antes de generar
- status: done
- owner: claude
- verified: 2026-12-23
- pedido: Josse 2026-12-23: «entonces genera un plan y procede» (paso 1 del plan: arreglar T-003)
- sesion: claude 845529f8
- evidence: 6f46403 y bfcd23f en la rama fix/t003-validar-bloques: `validate()` cuenta por docente y por largo de bloque los huecos entre descansos dentro de su tope; config.big.json ahora nombra a Mat-3 y Mat-4 (8 bloques de 2, caben 5), config.example.json sigue sin problemas; pytest test_engine.py 9 de 9 (2 pruebas nuevas, la de rechazo vista fallar antes). Revisión independiente codex: condición necesaria confirmada, mensaje corregido. Publicado en la release v1.0.2 (2026-12-23, c6f7161): el .exe genera la config de ejemplo (FEASIBLE) y rechaza la grande nombrando a Mat-3 y Mat-4; /descargar de la landing entrega v1.0.2. La receta de empaquetado no incluía example.workspace.json (el botón de ejemplo fallaba en el .exe); corregido en el README.
- verify: `python -c "import json,engine;print(engine.validate(json.load(open('config.big.json',encoding='utf-8'))))"` nombra a Mat-3 y Mat-4
