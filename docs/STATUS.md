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
