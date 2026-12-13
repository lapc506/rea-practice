# 21 — Competidores con API calls inspeccionadas + reestructura del sitio (Gap Analysis en subpáginas, Labs navegable)

> Delegado con /subagents-opencode a 4 workers (`comp-chozi-search`, `comp-chozi-rent`,
> `comp-lendara`, `comp-grok-bot`; packets/ledger en `labs/competitors-research/`).
> Síntesis del controlador: `website/docs/labs/competitors-research/index.md`.
> Solo tráfico público del navegador (DevTools MCP + Scrapling), sin login, sin mutaciones
> iniciadas por los workers, sin credenciales; datos de contacto redactados.
> Árbol del sitio **validado por el usuario**: A competidores adentro del Gap Analysis,
> B todos los PRM también como «vs», C profundidad de categorías aprobada.

## Hallazgos por competidor

- **Chozi (rival directo)**: mapa por bbox (`lng/lat/z` → `swlat/swlng/nelat/nelng`) con
  `POST /api/public-search` (cards, 20/pág.) y `POST /api/public-search-markers`
  (cap 1000, `truncated`) en `api.chozi.com`; respuesta GeoJSON con
  `prices{crc,usd}` (`rent_*`, `sale_*`, `deposit`, min/max), catálogo de 11 tipos y
  `communities.json` (164 zonas). **Dual confirmado**: `price_type:"both"` con
  `rent_price`+`sale_price` simultáneos (9/24 en la landing SEO). La landing
  `for-rent/apartamentos` no tiene API de listado: SSR/RSC + `ld+json`
  (24 items/página, 384 declarados, 16 páginas); el detalle tampoco expone
  `/api/properties/{id}`. Gana el gap dual/depósito/doble moneda, pero comparte las
  pérdidas de CCCBR (área única sin unidad —0 en ~50 %—, sin `private_area`, sin
  `for_transfer`, 371/371 fotos `image` sin 360, sin owner/comisión/id externo) y
  expone más contacto en SSR (redactado, nunca usado).
- **Lendara (adyacente)**: SDK/protocolo de inversión on-chain en **testnet**
  (ejemplo `real-estate-rental`: 12 unidades, 100.000 USDC, escrow por hitos
  70/20/10 + retornos trimestrales, `platformFee` 2 %, `token_sale.buy()` →
  `vault.claim()`). Sin endpoints HTTP de negocio observados en la carga documental
  (68 requests, todo GitBook), sin marketplace ni contrato con inquilino.
  Aprovechable como patrón escrow-por-hitos + vault; no cierra contrato/pago/depósito
  de alquiler ni ningún campo del gap WASI.
- **Grok Bot Directory (señal)**: ficha SSR de un bot comunitario de pricing nightly
  para Airbnb (min/max del host + target de ocupación, «13 adds», `offers.price 0 USD`).
  Sin API de contenido separada, sin menciones a calendar/API/canales/min-stay,
  enlace `x.ai` registrado y **no seguido** (prohibido interactuar). Sirve solo el
  patrón min/max+objetivo a granularidad mensual; no es competidor de alquiler mensual CR.

## Reestructura del sitio (Docusaurus)

- **Gap Analysis en subpáginas** (antes: página única): `gap-analysis/index` (Resumen) +
  categoría **WASI → CCCBR** (mapa, áreas, operación, fotos-owner-identidad,
  evidencia-faltante) + **PRM del mercado** (homónimos, capacidades, gap-por-capas) +
  **Competidores** (8 páginas «CCCBR vs XYZ»: Chozi, Lendara, Grok Bot, PriceLabs,
  Cloudbeds, Webprop, xAmplify, Property PMS).
- **Navbar replanteado**: `API Reference | Docs | Arquitectura | Flujos |
  Gap Analysis (sidebar propia) | Competidores ▾ (dropdown a las mismas rutas del Gap) |
  Labs`. Competidores vive **adentro** del Gap (fuente única, sin sidebar duplicada).
- **`labs/*` navegable**: segunda instancia de docs (`path: ../labs`, ruta `/labs/**`,
  sidebar autogenerada por carpeta; excluye `node_modules`). Los 32+ markdown de labs
  (packets, RESULTADOS, síntesis, raw `.md`) son páginas del sitio sin copiarlos.
  Correcciones MDX mínimas en origen: escapar `{message, statusCode}`/`{url,…}` en
  packets y autolinks `<https://…>` → links markdown en 2 RESULTADOS.
- **Build verde** (`pnpm exec docusaurus build`, Node 24.24.0): 17 rutas
  `/docs/gap-analysis/**` + 34 rutas `/labs/**` + API Reference intacta.

## Pendiente (no cambió en este slice)

Cerrar la Fase 2 autenticada de CCCBR (login/contacto/ofertas con captura Frida v2 ya
validada en público) y el payload real de `publication-import`. Nada de credenciales
por chat: el ingreso es solo en el teléfono, con la usuaria presente.
