- request: 2026-12-23 · Josse · «mmm aunque podemos ofrecer ambas, asi no tiene que instalar nada, puede ser» + «esa es la línea de productos en el sector educacion que quiero ofrecer, que respondan a necesidades online y offline»
- plan: 2026-12-23 · plan-goldfish · ok, corregido en 32c1f92 antes de implementar: 7 graves (429 como éxito, ejemplo dependía del servidor, build online pisaba el del exe, flujo local, textos falsos online, CORS sin valor, pruebas que no tocaban lo que cambia) y 5 menores (concurrencia, tope de cuerpo y errores, IP, textos de landing, --branch main)

- tests: b6f1fa7f · python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider · ok exit 0 en 9.1 s · run

- checks: b6f1fa7f · engine-tests ok, web-build ok · ok exit 0 en 24.1 s · run

- tests: 17fa057c · python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider · ok exit 0 en 4.3 s · run

- checks: 17fa057c · engine-tests ok, web-build ok · ok exit 0 en 7.2 s · run

- tests: 86ca5191 · python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider · ok exit 0 en 4.5 s · run

- checks: 86ca5191 · engine-tests ok, web-build ok · ok exit 0 en 8.7 s · run
- review: 86ca519 · solution-reviewer x2 (17fa057 y fix posterior) · ok, sin graves abiertos, control 8/15; aceptado: XFF real, pruebas de la web y revisión de UI se comprueban en QA (accept con navegador y ui-reviewer); solve sin cota total de memoria más allá de los topes de tamaño (riesgo estimado, se mide en QA)

- tests: 25f2483b · sh -c python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider && cd web && npm test · ok exit 0 en 73.5 s · run

- checks: 25f2483b · engine-tests ok, web-build ok · ok exit 0 en 51.3 s · run
- ui: 2026-12-23 · ui-reviewer sobre 86ca519 · 2 bloqueantes y 5 altas; corregidas en 25f2483 (estado de guardado, banner cerrable arriba, elección clara en línea/descargable, CTA final, títulos)

- tests: 999c4963 · sh -c python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider && cd web && npm test · ok exit 0 en 13.1 s · run

- checks: 999c4963 · engine-tests ok, web-build ok · ok exit 0 en 12.7 s · run
- walkthrough: b01a293 · playwright sin ventana sobre build VITE_ONLINE=1 + API local · ok primer uso con guía y textos en línea; Generar con el ejemplo: óptimo en 20,2 s, 0 huecos, «Horario listo»; recarga conserva y «Guardado ✓»; hs_workspace dañado: aviso, copia apartada, botón de descarga y «Copia dañada» persistente tras Cerrar; 0 errores de consola en escritorio y móvil. Capturas: F:/scratch/2026-12-23-t003/walk/. Fuera: en móvil el menú ocupa la pantalla (ya pasaba antes)

- tests: b01a2933 · sh -c python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider && cd web && npm test · ok exit 0 en 23.3 s · run

- checks: b01a2933 · engine-tests ok, web-build ok · ok exit 0 en 19.3 s · run

- tests: b230ec5d · sh -c python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider && cd web && npm test · ok exit 0 en 9.7 s · run

- checks: b230ec5d · engine-tests ok, web-build ok · ok exit 0 en 7.3 s · run
- ui: 2026-12-23 · ui-reviewer sobre b01a293 con capturas del recorrido · sin bloqueantes; medias (pie 10 px, toast sobre Guía, «Guardar copia» del ejemplo con proyecto dañado) corregidas en 51762eb con prueba
- deploy-api: 51762eb · make deploy-api a Cloud Run (run.app, revisión 00001) · ok /livez 200, /api/workspace 404, solve config.example 200 en 30,8 s, traceback del 500 en el log; tarea 1.3 comprobada por Cloud Build
