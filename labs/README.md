---
id: labs-index
slug: /
title: Labs — research navegable
sidebar_position: 1
---

# Labs — research navegable

Esta carpeta es la **única fuente** de los laboratorios del repo y Docusaurus la publica
tal cual (instancia de docs `labs`, ruta `/labs/`). Todo markdown bajo `labs/` es navegable
desde el sidebar **Labs** del sitio: PRM, competidores, crawl WASI, API-testing y Socket.IO.

## Índices principales

- [PRM research — síntesis](./prm-research/SINTESIS.md)
- [WASI crawl — resultados](./wasi-crawl/RESULTADOS.md)
- [Competidores — Chozi búsqueda](./competitors-research/chozi-search/RESULTADOS.md)
- [Competidores — Lendara](./competitors-research/lendara/RESULTADOS.md)
- [Competidores — Grok Bot Directory](./competitors-research/grok-bot/RESULTADOS.md)
- [API testing (Newman) — resultados](./api-testing/newman/RESULTADOS.md)
- [API testing (Playwright) — resultados](./api-testing/playwright/RESULTADOS.md)
- [API testing (Dart) — resultados](./api-testing/dart/RESULTADOS.md)
- [Socket.IO lab](./socketio-lab/README.md)

## Regla de navegación

- Cada `RESULTADOS.md` es la evidencia de su slice; los `packets/` son el contrato de delegación.
- Los artefactos `raw/` (HTML/JSON/PDF) quedan como archivos del repo, no como páginas.
- La pestaña **Gap Analysis** del sitio sintetiza WASI→CCCBR + PRM + competidores;
  esta sección Labs es la evidencia cruda navegable detrás de esa síntesis.
