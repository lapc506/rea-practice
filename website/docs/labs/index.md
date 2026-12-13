---
id: labs-index
title: Labs — research navegable
sidebar_position: 1
---

# Labs — research navegable

Esta carpeta (`website/docs/labs/`) es la **única fuente** navegable de los laboratorios
del repo (ruta `/docs/labs/`): todo su markdown ya vive dentro de Docusaurus, con sidebar
propia autogenerada por carpeta (PRM, competidores, crawl WASI, API-testing, Socket.IO,
Fase 2 Frida). Los artefactos no-markdown (scripts, `raw/`) quedan fuera del sitio.

## Índices principales

- [PRM research — síntesis](./prm-research/index.md)
- [WASI crawl — resultados](./wasi-crawl/01-crawl-resultados.md)
- [Competidores — Chozi búsqueda](./competitors-research/02-chozi.md)
- [Competidores — Lendara](./competitors-research/03-lendara.md)
- [Competidores — Grok Bot Directory](./competitors-research/04-grok-bot.md)
- [API testing (Newman) — resultados](./api-testing/02-newman.md)
- [API testing (Playwright) — resultados](./api-testing/03-playwright.md)
- [API testing (Dart) — resultados](./api-testing/01-dart-dogfood.md)
- [Socket.IO lab](./socketio-lab/index.md)

## Regla de navegación

- Cada archivo-tema (p. ej. `chozi-search.md`) es la evidencia de su slice; los `packets/` son el contrato de delegación.
- Los artefactos `raw/` (HTML/JSON/PDF) quedan como archivos del repo, no como páginas.
- La pestaña **Gap Analysis** del sitio sintetiza WASI→CCCBR + PRM + competidores;
  esta sección Labs es la evidencia cruda navegable detrás de esa síntesis.
