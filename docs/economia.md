---
producto: Horarios
slug: school-scheduler
estado: gancho
precio: 0
moneda: COP
cobro: gratis
clientes_pagos: 0
mrr: 0
costo_fijo_mes_usd: 1.0
primer_salto: "10000 usuarios activos (Cloud Run solver)"
revisado: 2026-12-08
---

# Economía — Horarios (school-scheduler)

- Estado: funcional como gancho SEO gratis; no es producto de pago
- Decisión vigente y fecha: queda como gancho SEO gratis, sin esperar ingreso (demand-miner y plan maestro, 2026-12-08); pendiente de aprobación de Josse
- Última revisión: 2026-12-08 · verify: `curl -s -o /dev/null -w "%{http_code}" https://horarios-escolares.geosdata.com`

## 1. Demanda (señal pública)
- Fuente: demand-miner 2026-12-08 (`demanda-demand-miner.md`), país co y us. Semillas del catálogo: `school timetable generator online free`, `generador de horarios escolares`. Una corrida (hor-es2, país `es`) terminó en excepción y no se reintentó.
- Veredicto: **débil** como producto de pago; hay búsqueda abundante, pero la intención es gratuita y DIY, y los buscadores son estudiantes o docentes, no quien paga. Validación negativa confirmada en lo esencial.
- Señales textuales: "school timetable generator online free", "timetable generator ai", "app para hacer horarios escolares", "como hacer horarios en asc", "generador de horarios docentes".
- Competencia: Smart Timetable (4,73), School Timetable (4,2), aSc Timetables como incumbente.

## 2. Panel sintético (Probeta)
- Sin panel Probeta.

## 3. Precio
| Plan | Precio | Moneda | Cobro | Qué incluye |
|---|---|---|---|---|
| Generador gratis | 0 | COP | n/a | gancho SEO "school timetable generator ai free" |

## 4. Costo fijo mensual
| Servicio | Plan o tier | Uso actual frente al límite | Costo/mes | Fuente y fecha |
|---|---|---|---|---|
| Cloudflare Pages `horarios-escolares` (`horarios-escolares.geosdata.com`) | free | 41 proyectos | USD 0 | INVENTARIO-PLATAFORMA.md, 2026-11-21 |
| Dominio geosdata.com prorrateado | ~USD 12/año | flota; no es suma | USD 1,0 | UNIT-ECONOMICS.md, 2026-05-07 (supuesto) |
| **Total fijo** | | | **USD 1,0 (COP 4.000)** | |

- El solver en Cloud Run (2 vCPU, `--cpu-boost`, concurrency 1) es una recomendación de `infra-herramientas-lanzamiento.md` (2026-12-07), no algo desplegado en las fuentes leídas. Si se despliega, Cloud Run con 2 vCPU consume el free tier más rápido: **supuesto**, sin medir.

## 5. Costo variable por cliente activo al mes
| Concepto | Supuesto de uso | Costo unitario | Costo/cliente |
|---|---|---|---|
| LLM (generador "con IA") | sin medir | sin tarifa consultada | **supuesto**, sin medir |
| Cómputo del solver | corre en el navegador o en Cloud Run según versión | free tier | **supuesto** ~0 |

## 6. Cobro e impuestos
- Sin precio, no hay cobro. Si lo hubiera: persona natural sin empresa; MercadoPago por link de pago (3,29 % + IVA sobre la comisión; mercadopago.com.co/herramientas-para-vender/link-de-pago, consultada 2026-12-08, página sin fecha) o Nequi/Bre-B. Cobro en USD: pendiente.
- Impuestos: **supuesto** persona natural no responsable de IVA bajo el tope del art. 437 par. 3 del Estatuto Tributario (3.500 UVT; UVT 2026 = COP 52.374, unos COP 183 millones al año; por confirmar con un contador).

## 7. Margen y punto de equilibrio
- Costo de mantenerlo vivo al mes: **USD 1,0 (COP 4.000)**.
- Sin precio no hay punto de equilibrio: su retorno es tráfico hacia otros productos, no ingreso.
- Clientes y MRR actuales: 0 de pago.

- Lectura: el primer salto de costo aparece con 10.000 usuarios activos (Cloud Run (solver)); sin ingresos no hay margen y el soporte no se estima.

## 7b. Escala
Los free tiers son de la flota, no del producto: los límites y saltos de plan salen de
`projects/geosdata/infra/COSTOS-COMPARTIDOS.md` (consultado 2026-12-08). Producto congelado o sin precio: tabla solo de costo, sin ingresos, por usuarios activos al mes. Se calcula solo, con el resto de la flota en su nivel actual.

| Usuarios activos | Consumo mensual | Costo infra/mes (con saltos de plan) | Qué se activa |
|---|---|---|---|
| 100 | 2.000 pedidos, 0 correos | USD 0,4 (COP 1.466) | nada (todo dentro del free tier) |
| 1.000 | 20.000 pedidos, 0 correos | USD 0,4 (COP 1.466) | nada (todo dentro del free tier) |
| 10.000 | 200.000 pedidos, 0 correos | USD 16,6 (COP 66.259) | Cloud Run (solver) |

- Supuestos: Pages gratis y solver en Cloud Run (recomendado, no desplegado): 2 resoluciones por usuario al mes de 40 vCPU-s y 40 GiB-s cada una. Consumo por usuario activo: 20 pedidos y 0 correos al mes; fijo prorrateado de la flota USD 0,37. Sin ingresos no hay margen ni horas de soporte.

## 8. Apuesta o corte
- Métrica: visitas y usos del generador con páginas SEO indexadas; sin umbral de pago.
- Qué lo convertiría en producto: un comprador institucional con señal de compra (hoy no hay).
- Costo de la apuesta: ~USD 1,0 al mes.
- Si el tráfico no llega: dejarlo como está; no invertir más.
