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

## T-004 · Versión en línea además del descargable
- status: done
- owner: claude
- verified: 2026-12-23
- pedido: Josse 2026-12-23: «mmm aunque podemos ofrecer ambas, asi no tiene que instalar nada, puede ser»
- sesion: claude 845529f8
- evidence: change version-en-linea (openspec), rama feat/version-en-linea. Web 5f839b5 en school-scheduler.geosdata.com (Pages school-scheduler, subdominio school-scheduler-4f4.pages.dev); API Cloud Run school-scheduler-api (geosdata, us-east1, 2 vCPU, concurrencia 1, máx 2, revisión 00002-2dl de 62e0369) en school-scheduler-api.geosdata.com; landing horarios-escolares con los dos caminos (deploy d972baa4). Escenarios 12/12 en el dominio, revisión 15/15, validador independiente: cumple. Límite medido: hasta 60 solves por hora por IP (contador por instancia); el 3.er solve simultáneo recibe 500 de Cloud Run y la web dice «servidor ocupado».
- verify: `curl -s https://school-scheduler-api.geosdata.com/livez` da 200 y https://school-scheduler.geosdata.com carga

## T-005 · «Cargar ejemplo» reemplaza el proyecto sin confirmar
- status: open
- owner: claude
- verified: 2026-12-23
- evidence: existía antes de T-004; visto en la revisión de version-en-linea
- verify: el botón pide confirmación si hay datos propios

## T-006 · Dos pestañas en línea se pisan el proyecto
- status: open
- owner: claude
- verified: 2026-12-23
- evidence: localStorage hs_workspace compartido; la última que guarda gana
- verify: editar en dos pestañas no pierde cambios o avisa

## T-007 · En móvil el menú ocupa toda la pantalla
- status: open
- owner: claude
- verified: 2026-12-23
- evidence: captura walk-qa móvil; existía antes
- verify: en 390 px el contenido se ve sin abrir el menú

## T-008 · Copia dañada vieja con dos daños y sin cuota
- status: open
- owner: claude
- verified: 2026-12-23
- evidence: hs_workspace_corrupt guarda solo la primera si falla la cuota
- verify: la copia descargada es la del último daño

## T-009 · Dos botones primarios juntos en el banner
- status: open
- owner: claude
- verified: 2026-12-23
- evidence: web/src/App.jsx:120
- verify: el banner tiene un solo btn-primary

## T-010 · /api/example sin consumidor y JSON-LD con operatingSystem Windows
- status: open
- owner: claude
- verified: 2026-12-23
- evidence: api/main.py; landing/src/pages/index.astro:23
- verify: grep sin /api/example en api/ o con consumidor; JSON-LD incluye la versión web

## T-011 · Renombrar un docente deja sus cargas con el nombre viejo
- status: done
- owner: claude
- verified: 2026-12-23
- pedido: Josse 2026-12-23: «procede» (propuesta: seguir con T-011, lo que más confunde al coordinador)
- sesion: claude 845529f8
- evidence: 0cbb2e3 en main: renombrar un docente, una materia o un grupo actualiza sus cargas (sin mezclar si el nombre nuevo ya existe o queda vacío), y Generar bloquea y lista las cargas que usan un nombre que ya no existe. vitest 50 de 50 (3 pruebas nuevas, vistas fallar antes). Desplegado con make deploy-web (36cf03ec) y comprobado en school-scheduler.geosdata.com: renombrar Mat-1 a «Ana Mat» deja sus cargas en «Ana Mat» y el horario sale Óptimo en 16,6 s, sin errores de consola. 9456edd: el cambio a las cargas se aplica al salir del campo (onBlur/Enter, contra el nombre que tenía al enfocar), porque al aplicarlo con cada tecla borrar el nombre entero o pasar por un nombre existente (Mat-2 → Mat-10 pasa por Mat-1) dejaba cargas huérfanas; 4 pruebas nuevas vistas fallar, vitest 52/52; desplegado (22ee7c06) y comprobado tecleando en el dominio. El .exe recibe el arreglo en la próxima release (comparte la web). Fuera de alcance: renombrar un tipo de salón no actualiza allowedRoomTypes de las materias.
- antes: validación de version-en-linea: tras renombrar Mat-1 en Docentes, Generar dice «Todos caben» y el solve responde que una carga usa «Mat-1», que no está en Docentes. No se comprobó si el .exe hace lo mismo (comparte la web)
- verify: renombrar un docente actualiza sus cargas, o el chequeo previo a Generar lo avisa

## T-012 · Enlace a la guía de uso en el pie de la landing
- status: done
- owner: claude
- verified: 2026-12-26
- pedido: «procede con todo» (Josse, 2026-12-26), a la lista de pendientes de la sesión
- sesion: claude 4b4a23d4
- evidence: `36f0b56`, Pages `1a652d50`; el pie en vivo enlaza `docs.geosdata.com/w/horarios/empezar`, página que existe en el espacio, y `/descargar` sigue respondiendo 302.
- verify: `curl -s https://horarios-escolares.geosdata.com/` contiene `docs.geosdata.com/w/horarios/empezar`
