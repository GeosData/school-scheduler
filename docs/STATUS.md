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
- status: open
- owner: claude
- verified: 2026-12-18
- evidence: `validate()` acepta un docente con 20 h en 20 espacios al que no le caben sus bloques dobles, y con límite corto el motor responde «vuelve a generar» (docs/medicion-2026-12-18.md)
- plan: en `validate()`, por docente, comparar los bloques que necesita con los que caben por segmento entre descansos; agregar la config grande como prueba de regresión
- verify: `python -c "import json,engine;print(engine.validate(json.load(open('config.big.json',encoding='utf-8'))))"` nombra a Mat-3 y Mat-4
