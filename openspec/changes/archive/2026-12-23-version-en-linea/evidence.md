- request: 2026-12-23 · Josse · «mmm aunque podemos ofrecer ambas, asi no tiene que instalar nada, puede ser» + «esa es la línea de productos en el sector educacion que quiero ofrecer, que respondan a necesidades online y offline»
- plan: 2026-12-23 · plan-goldfish · ok, corregido en 32c1f92 antes de implementar: 7 graves (429 como éxito, ejemplo dependía del servidor, build online pisaba el del exe, flujo local, textos falsos online, CORS sin valor, pruebas que no tocaban lo que cambia) y 5 menores (concurrencia, tope de cuerpo y errores, IP, textos de landing, --branch main)

- tests: b6f1fa7f · python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider · ok exit 0 en 9.1 s · run

- checks: b6f1fa7f · engine-tests ok, web-build ok · ok exit 0 en 24.1 s · run

- tests: 17fa057c · python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider · ok exit 0 en 4.3 s · run

- checks: 17fa057c · engine-tests ok, web-build ok · ok exit 0 en 7.2 s · run

- tests: 86ca5191 · python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider · ok exit 0 en 4.5 s · run

- checks: 86ca5191 · engine-tests ok, web-build ok · ok exit 0 en 8.7 s · run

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

- tests: 9b65f5e4 · sh -c python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider && cd web && npm test · falla exit 1 en 14.4 s · run

- checks: 9b65f5e4 · engine-tests ok, web-build ok · ok exit 0 en 10.8 s · run

- tests: e58dcf52 · sh -c python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider && cd web && npm test · ok exit 0 en 13.8 s · run

- checks: e58dcf52 · engine-tests ok, web-build ok · ok exit 0 en 9.8 s · run

- tests: 62e03693 · sh -c python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider && cd web && npm test · ok exit 0 en 20.3 s · run

- checks: 62e03693 · engine-tests ok, web-build ok · ok exit 0 en 13.2 s · run
- deploy: 9c71d7a · make deploy-api (revisión 00002-2dl) + make deploy-web a Pages school-scheduler (school-scheduler-4f4.pages.dev) · ok run.app /livez 200 y 400 con claves faltantes; pages.dev 200; dominios creados (CNAME api→ghs DNS-only + domain mapping; CNAME web→school-scheduler-4f4.pages.dev proxied + dominio Pages), certificados en emisión

- accept: 4ceab214 · b11c2cd9 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py workspace · ok exit 0 en 4.7 s · run

- accept: 4ceab214 · dbd380f5 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py blocks · ok exit 0 en 4.1 s · run

- accept: 4ceab214 · 9327f2fb · python -X utf8 F:/scratch/2026-12-23-t003/acc.py ui · ok exit 0 en 14.2 s · run

- accept: 4ceab214 · 481730f3 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py offline-example · ok exit 0 en 33.5 s · run

- accept: 4ceab214 · 8abcf3a6 · python -m pytest -q test_engine.py -p no:cacheprovider · ok exit 0 en 10.6 s · run

- accept: 4ceab214 · 6c480968 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py clamp · ok exit 0 en 58.7 s · run

- accept: 4ceab214 · 8abcf3a6 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py exe · ok exit 0 en 13.2 s · run

- accept: 4ceab214 · 7cd9da77 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py persist · ok exit 0 en 44.6 s · run

- accept: 4ceab214 · d8e8bb1d · python -X utf8 F:/scratch/2026-12-23-t003/acc.py generate · falla exit 1 en 151.2 s · run

- accept: 4ceab214 · d8e8bb1d · python -X utf8 F:/scratch/2026-12-23-t003/acc.py generate · ok exit 0 en 67.0 s · run

- accept: 4ceab214 · 51bd023c · sh -c python -X utf8 F:/scratch/2026-12-23-t003/acc.py limit-ui && python -X utf8 F:/scratch/2026-12-23-t003/acc.py limit · ok exit 0 en 26.2 s · run
- errors: 2026-12-23 · gcloud logging read revisión 00002-2dl, severity>=ERROR o status>=500 · ok 0 errores de la app; 1 solo 500 de Cloud Run («waiting too long for an available instance») provocado por la prueba de 3 solves simultáneos
- load: 2026-12-23 · F:/scratch/2026-12-23-t003/load.py en el dominio · 3 a la vez: 2 FEASIBLE (6,2 s y 16,7 s), el 3.º recibe un 500 de Cloud Run sin CORS a los 10,9 s, y la web muestra «servidor ocupado»; aceptado con max-instances 2 sin tráfico, subir si crece el uso. Límite: 32 pedidos con X-Forwarded-For falso contaron para la IP real; el contador es por instancia (tras el 429, otros pedidos dan 200 o 429 según la instancia), así que el tope real es de hasta 60 por hora; la spec se corrigió a eso
- validate: 62e0369 · validador independiente (Sonnet, solo lectura) con el pedido, la spec y QA · ok cumple en línea (32 s, recarga conserva, 0 choques) y el descargable sigue en /descargar; la spec no recogía el enlace al descargable desde la app ni el aviso de que generar necesita internet, y la landing decía ~80 MB (el exe pesa 112 MB): vuelta a implementar con 2 escenarios nuevos

- tests: 5f839b55 · sh -c python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider && cd web && npm test · ok exit 0 en 20.1 s · run

- checks: 5f839b55 · engine-tests ok, web-build ok · ok exit 0 en 10.6 s · run
- review: 5f839b5 · solution-reviewer (cierre sobre e58dcf5 + 62e0369, delta hasta 5f839b5) · ok, sin errores, control 15/15; acepta 1 · arreglo de moveClass, bug previo necesario; acepta 3 · defaults muertos en api/main.py:58; acepta 5 · nombres de pruebas en español; acepta 6 · XFF y memoria medidos en el dominio (líneas load y accept); acepta 14 · commits publicados que mezclan arreglos; 7 no aplica. El delta 5f839b5 es un enlace de texto y una frase, con prueba por modo

- accept: 55b6507c · 15d3473d · python -X utf8 F:/scratch/2026-12-23-t003/acc.py dl-link · falla exit 1 en 42.9 s · run

- accept: 55b6507c · 47c967a2 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py net-notice · ok exit 0 en 17.7 s · run
- deploy: 5f839b5 · make deploy-web (bcf9d5c9.school-scheduler-4f4.pages.dev → school-scheduler.geosdata.com); API sin cambios desde 62e0369 (revisión 00002-2dl) · ok dominio 200

- accept: 950d9ad8 · 15d3473d · python -X utf8 F:/scratch/2026-12-23-t003/acc.py dl-link · ok exit 0 en 25.1 s · run

- accept: 950d9ad8 · 47c967a2 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py net-notice · ok exit 0 en 25.7 s · run

- accept: 950d9ad8 · b11c2cd9 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py workspace · ok exit 0 en 1.5 s · run

- accept: 950d9ad8 · 7cd9da77 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py persist · ok exit 0 en 23.6 s · run

- accept: 950d9ad8 · 6c480968 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py clamp · ok exit 0 en 61.0 s · run

- accept: 950d9ad8 · d8e8bb1d · python -X utf8 F:/scratch/2026-12-23-t003/acc.py generate · ok exit 0 en 55.2 s · run

- accept: 950d9ad8 · dbd380f5 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py blocks · ok exit 0 en 3.1 s · run

- accept: 950d9ad8 · 9327f2fb · python -X utf8 F:/scratch/2026-12-23-t003/acc.py ui · ok exit 0 en 27.8 s · run

- accept: 950d9ad8 · 481730f3 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py offline-example · ok exit 0 en 13.5 s · run

- accept: 950d9ad8 · 8abcf3a6 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py exe · ok exit 0 en 16.0 s · run

- accept: 950d9ad8 · 51bd023c · sh -c python -X utf8 F:/scratch/2026-12-23-t003/acc.py limit-ui && python -X utf8 F:/scratch/2026-12-23-t003/acc.py limit · ok exit 0 en 31.1 s · run

- accept: 398f7d75 · e02164c6 · python -X utf8 F:/scratch/2026-12-23-t003/acc.py landing · ok exit 0 en 1.4 s · run
- deploy: 5f839b5 · make deploy (landing horarios-escolares, d972baa4) con el sí de Josse · ok accept e02164c6
- lesson: 2026-12-23 · el CNAME de Pages se apuntó a un subdominio supuesto, y la spec no pedía que la versión en línea enlazara al descargable ni avisara que necesita internet · ok regla en la skill cf-pages-deploy (agent-kit 1dac9bc); escenarios nuevos 15d3473d y 47c967a2 con prueba por modo en App.test.jsx
- validate: 5f839b5 · validador independiente (Sonnet, solo lectura) con el pedido, la spec y el dominio en vivo, tras las correcciones · ok cumple: landing con los dos caminos, en línea OPTIMAL en 29,8 s y conserva al recargar sin /api/workspace, enlace al descargable, aviso de internet, ~110 MB, /descargar 206 de 112.130.571 bytes. Fuera del alcance: renombrar un docente no actualiza sus cargas (T-011)
