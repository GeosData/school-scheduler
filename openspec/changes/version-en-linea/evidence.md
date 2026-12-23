- request: 2026-12-23 · Josse · «mmm aunque podemos ofrecer ambas, asi no tiene que instalar nada, puede ser» + «esa es la línea de productos en el sector educacion que quiero ofrecer, que respondan a necesidades online y offline»
- plan: 2026-12-23 · plan-goldfish · corregido: 7 graves (429 como éxito, ejemplo dependía del servidor, build online pisaba el del exe, flujo local, textos falsos online, CORS sin valor, pruebas que no tocaban lo que cambia) y 5 menores (concurrencia, tope de cuerpo y errores, IP, textos de landing, --branch main)

- tests: b6f1fa7f · python -m pytest -q api/test_main.py test_engine.py -p no:cacheprovider · ok exit 0 en 9.1 s · run

- checks: b6f1fa7f · engine-tests ok, web-build ok · ok exit 0 en 24.1 s · run
