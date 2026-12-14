# PriceLabs — RESULTADOS (slice prm-pricelabs)

Fecha de captura: 2026-12-13. Método: Scrapling (`work/scrapling-venv/bin/python`,
`Fetcher.get`) para las 8 páginas HTML; `curl` para el JSON OpenAPI, descargado tal
cual y parseado localmente. Sin credenciales: no se llamó a la API real
(`https://api.pricelabs.co`). Artefactos en `raw/` (HTML + texto por página,
`customer-api.json`, `customer-api.headers.txt`, `fetch-log.json`).

## 1. Resumen ejecutivo

- PriceLabs **sí cubre estadías medias/mensuales**, no solo cortas: producto dedicado
  «Alquileres de Media Estancia» (descuentos semanales/mensuales y **precios por
  duración** arbitraria), recomendaciones de min-stay `mid_term`, modelo LOS
  (length-of-stay) en la API y blogs que definen la mediana estadía en 30 días–12 meses.
- La Customer API publicada tiene **37 paths / 47 operaciones** (24 GET, 21 POST,
  2 DELETE), **321 esquemas**, servidor `https://api.pricelabs.co`, auth por header
  `X-API-Key` en las 47 operaciones (sin `securitySchemes` declarados).
- El modelo de precios es **calendario diario**: precios por fecha con min/max/base,
  descuentos semanales y mensuales aplicados por fecha, overrides por fecha (DSO),
  perfiles estacionales custom y ajustes por LOS. No hay un endpoint de «precio
  mensual» como tal: lo mensual entra como descuento % y como segmento LOS.
- MCP: `custom-clients` y `connectors-rm-partner/custom-clients` documentan **el
  mismo procedimiento OAuth** (máx. 3 clientes por cuenta); difieren solo en la
  audiencia (cuenta propia vs. RM Partner / PL Expert que opera cuentas ajenas).
  Las páginas no enumeran tools propias por tipo de conector.
- Relevancia CCCBR: el gap frente a un `rentPrice` fijo sería grande — calendario
  de precios, reglas de estadía mínima, descuentos por duración, datos de mercado
  y sync con PMS/canales — pero todo PriceLabs presupone inventario nocturno
  sincronizado con un PMS/channel manager, algo que CCCBR (alquiler/venta de largo
  plazo) no tiene.

## 2. Fuentes

| URL | Método | Estado | Fecha | Artefacto local |
|---|---|---|---|---|
| https://hello.pricelabs.co/es/integrations/ | Scrapling Fetcher.get | 200 | 2026-12-13 | `raw/integrations.html` / `.txt` |
| https://developers.pricelabs.co/openapi/customer-api.json | curl (descarga literal) | 200 (282 955 bytes, `application/json`) | 2026-12-13 | `raw/customer-api.json` (+ `.headers.txt`) |
| https://developers.pricelabs.co/customer-api/api-reference/overview | Scrapling Fetcher.get | 200 | 2026-12-13 | `raw/customer-api-overview.html` / `.txt` |
| https://developers.pricelabs.co/mcp/connectors/custom-clients | Scrapling Fetcher.get | 200 | 2026-12-13 | `raw/mcp-custom-clients.html` / `.txt` |
| https://developers.pricelabs.co/mcp/connectors-rm-partner/custom-clients | Scrapling Fetcher.get | 200 | 2026-12-13 | `raw/mcp-connectors-rm-partner.html` / `.txt` |
| https://hello.pricelabs.co/es/estancias-medias/ | Scrapling Fetcher.get | 200 | 2026-12-13 | `raw/estancias-medias.html` / `.txt` |
| https://hello.pricelabs.co/es/blog/rentas-mediana-estadia-gestion/ | Scrapling Fetcher.get | 200 | 2026-12-13 | `raw/blog-rentas-mediana-gestion.html` / `.txt` |
| https://hello.pricelabs.co/es/blog/rentas-mediana-estadia-amuebladas/ | Scrapling Fetcher.get | 200 | 2026-12-13 | `raw/blog-rentas-mediana-amuebladas.html` / `.txt` |
| https://hello.pricelabs.co/es/blog/alquileres-mensuales-tendencias-2026/ | Scrapling Fetcher.get | 200 | 2026-12-13 | `raw/blog-alquileres-mensuales-2026.html` / `.txt` |

Sin fallback: webfetch/Chrome MCP no fueron necesarios. Detalle de tamaños y
timestamps UTC por URL en `raw/fetch-log.json`. Nota: en la primera pasada el HTML
crudo quedó vacío por leer el atributo equivocado de la respuesta de Scrapling
(`content` en vez de `body`); se corrigió y se re-descargó — el log final registra
`ok: true` en las 8 páginas.

## 3. Customer API (parseo del `customer-api.json`)

OpenAPI 3.1.0, `info.title: "Customer API"`, `version: "1.0.0"`, único servidor
`https://api.pricelabs.co`. Totales parseados: **37 paths, 47 operaciones**
(GET 24, POST 21, DELETE 2), **321 esquemas** en `components/schemas`, códigos de
respuesta observados: 200×46, 400×39, 403×19, 401×16, 404×21, 422×2, 429×2,
500×6, 502×1, 503×1, 204×1, 409×1.

### Auth

- No hay `securitySchemes` ni `security` global. La autenticación se modela como
  **parámetro de header obligatorio `X-API-Key` (string) presente en las 47
  operaciones**. Varios endpoints documentan 401 «Missing/invalid X-API-KEY» y al
  menos uno restringe por rol: `GET /v1/reservation_data` devuelve 403
  «Superadmin API keys only. Sub-user API keys receive this response»; las
  customizaciones devuelven 403 `ERR-FEATURE-NOT-ENABLED` / `ERR-READ-DENIED` /
  `ERR-WRITE-DENIED` según permisos de la cuenta.

### Catálogo de endpoints (agrupado por tag)

| Tag | n.º | Operaciones (método + path) |
|---|---|---|
| listings | 5 | `GET /v1/listings`, `POST /v1/listings`, `GET /v1/listings/{listing_id}`, `GET /v1/listings_minimal`, `GET /v1/listing_metrics` |
| mappings | 2 | `POST /v1/mappings/map`, `POST /v1/mappings/unmap` |
| groups | 3 | `GET /v1/groups`, `POST /v1/groups`, `GET /v1/group_listings` |
| dateSpecificOverridesDso | 6 | `GET/POST/DELETE /v1/listings/{listing_id}/overrides`, `GET/POST/DELETE /v1/group_overrides` |
| prices | 5 | `POST /v1/listing_prices`, `POST /v1/refresh_listing`, `POST /v1/push_prices`, `GET /v1/push_price_status`, `GET /v1/fetch_rate_plans` |
| neighborhoodData | 4 | `GET /v1/neighborhood_data`, `GET /v1/neighborhood_data/fetch_sources`, `GET /v1/neighborhood_data/get_md_compsets`, `POST /v1/neighborhood_data/update_source` |
| reservations | 2 | `GET /v1/reservation_data`, `POST /v1/create_reservations` |
| bookingsReport | 1 | `POST /v1/bookings_report` |
| reportBuilder | 3 | `GET /v1/report_builder/templates`, `POST /v1/report_builder/data`, `POST /v1/report_builder/poll` |
| nudges | 2 | `GET /v1/nudges/available`, `POST /v1/nudges/accept` |
| actions | 1 | `GET /v1/actions` |
| customizations | 8 | `GET/POST /v1/customizations/listing`, `GET/POST /v1/customizations/group`, `GET/POST /v1/customizations/account`, `GET/POST /v1/customization_profiles` |
| listingOptimizer | 3 | `GET /v1/listing_optimizer/summary`, `GET /v1/listing_optimizer/report`, `GET /v1/listing_optimizer/ranking` |
| logs | 1 | `POST /v1/logs` |
| pmsSpecific | 1 | `POST /v1/add_listing_data` |

### Modelo de precios (daily / monthly / custom)

La unidad de precio es **la fecha dentro de un calendario**, no el mes:

- `POST /v1/listing_prices` («Get prices for listings»; «Returns the last-refreshed
  price information for each listing») devuelve por listing `id`, `pms`, `group`,
  `currency`, `last_refreshed_at`, `los_pricing` y `data[]` por día con campos
  `date`, `price`, `user_price`, `booked_price`, `uncustomized_price`, `min_stay`,
  `booking_status`, `ADR`, `occupancy`, `weekly_discount`, `monthly_discount`,
  `extra_person_fee`, `check_in`, `check_out`, `demand_color`, `demand_desc`,
  `reason`. Es decir: precio diario recomendado/final por fecha, con el descuento
  semanal y el mensual **ya aplicados** como campos numéricos.
- `GET /v1/listings` y `GET /v1/listings/{listing_id}` devuelven por listing
  «minimum price, base price, recommended base price and maximum price» más
  performance metrics del Pricing Dashboard / Multi-Calendar.
- **Monthly**: no existe precio mensual independiente; existe la customization
  `monthly_discount` (`CapiMonthlyDiscount`: toggle `monthly_discount_on` +
  entero `monthly_discount` 0–75 %, «percentage discount for monthly stays.
  Requires a PMS that supports weekly/monthly discounts»). En reservas/datos de
  mercado aparecen además «Median Booked Monthly Price (USD)» y KPIs agregados
  «at monthly level» en neighborhood data.
- **Custom / por duración (LOS)**: la respuesta de `/v1/listing_prices` incluye
  `los_pricing` («LOS pricing as defined in PL for the listing») con entradas
  `los_night` («Stay Length» en el modelo LOS), `min_price`, `max_price`,
  `los_adjustment`. El spec no enumera los valores posibles de `los_night` (string
  libre). El ranking de Listing Optimizer acepta segmentar por `los` y
  `guest_count` (`GET /v1/listing_optimizer/ranking`).
- **Custom estacional**: `CapiCustomSeasonalProfile` define estaciones
  (repetibles y no repetibles) con `price_type` `percentage` | `fixed` y herencia
  opcional de base/min-stay/check-in-check-out/pricing profile desde grupo/cuenta.
- Overrides por fecha (DSO): precio, min/max y min-stay por fecha con
  `price_type` `fixed` | `percent` | `percent_stacked` (listing) o
  `fixed` | `percent` | `percent_base` (grupo). Para precios fijos, `currency`
  debe coincidir exactamente con el PMS.
- Rate plans: `GET /v1/fetch_rate_plans` devuelve ajustes sobre el plan default de
  `/v1/listing_prices` para derivar precios de planes no-default.
- Min-stay como sistema de reglas (`CapiMinStay`): default, last-minute, far-out,
  adjacent before/after, orphan gaps, lowest, y modo **market-driven** con tipo
  `short_term` | `mid_term` (`CapiMinStayMarketDrivenType`). Valores de min-stay
  admitidos según el spec: 1–7, 14, 21, 28, 30, 45, 60, 75, 90 noches (truncado en
  la descripción del esquema `CapiMinStayOrphanRule`).

### Inventario / calendario

No hay CRUD de inventario propio: PriceLabs opera sobre listings que ya existen en
un PMS conectado (`POST /v1/add_listing_data` importa listings nuevos desde el
PMS; `POST /v1/listings` actualiza listings existentes). El «calendario» es la
serie diaria de `/v1/listing_prices` (por fecha: precio, ocupación, estado de
reserva, min_stay, check-in/out) y su recálculo se fuerza con
`POST /v1/refresh_listing` (equivalente a «Save & Refresh»; síncrono, devuelve el
calendario recién calculado). Mappings padre/hijo (`/v1/mappings/map|unmap`) y
grupos/subgrupos organizan inventario multicanal.

### Push de precios y rate limits

- `POST /v1/push_prices` («Sync prices for a listing with the PMS», equivalente a
  «Sync Now»; no enciende/apaga el sync) + polling con `GET /v1/push_price_status`
  (estados `SUCCESS`, `INITIAL`, `CURRENT`, `API_FAILED_SYNC`,
  `API_FAILED_TIMEOUT`, `API_FAILED_ERROR`). **Rate limit: 3 syncs por listing
  por día y 30 por período de facturación** (429 al superar 30 en el período;
  las llamadas fallidas también cuentan).
- `POST /v1/refresh_listing`: **rate limit de 3 calls por listing por 24 h y
  10 calls por cuenta por minuto** (429 documentado).
- Son los únicos dos 429 del spec; no figuran headers `X-RateLimit*` ni cuotas
  generales en el JSON.

### Paginación

Escasa y heterogénea (sin cursor en toda la API):

- `GET /v1/group_listings`: `page_size` + `page_number`.
- `GET /v1/reservation_data`: `limit` (default 100) + `offset` (default 0),
  iterando «until `next_page` is `false`».
- `POST /v1/bookings_report`: `limit` 1–500 (default 200) + `offset` (default 0)
  en el body; «paginated bookings/reservations report».
- El resto de listados (`/v1/listings`, customizaciones, etc.) no declara
  parámetros de paginación en el spec.

### Revenue management / reports

Sí, varios: `GET /v1/listing_metrics` (performance metrics), `GET
/v1/neighborhood_data` (datos del motor de pricing: percentiles de precio pasados
y futuros 180 días, KPIs de mercado mensuales, «Median LOS», «Median Lead
Time»), `POST /v1/bookings_report` (filtros por fecha de reserva/check-in,
tags, grupos, ciudades, bedrooms, sync status; default últimos 90 días),
Report Builder asíncrono (`/v1/report_builder/templates|data|poll`), Listing
Optimizer (`summary|report|ranking`, ranking con histórico de hasta 90 días),
reservas e ingreso por alquiler (`GET /v1/reservation_data` con
`weekly_discount`/`monthly_discount` aplicados), nudges, actions y logs de
actividad. La página overview lo resume: importar precios dinámicos a cualquier
sistema (actualizados cada 24 h), poblar webs de reserva directa, BI/archivo
histórico y automatizar ajustes por reglas.

## 4. MCP connectors: `custom-clients` vs `connectors-rm-partner`

Qué son (verificable en ambas páginas): un **custom client** es un cliente OAuth
creado por la cuenta para conectar el **MCP de PriceLabs** con plataformas de IA
externas a los conectores built-in. Procedimiento documentado (idéntico en ambas):

1. Como admin, ir a `Account Settings → AI Connector (MCP)` → `+ Add Custom Connector`.
2. Cargar `Name` y `Callback URL` (redirect URI de la plataforma).
3. PriceLabs genera `Client ID` + `Client Secret`, mostrados **una sola vez**.
4. Al completar el flujo OAuth desde la plataforma, la tarjeta muestra estado
   `Connected` y los scopes otorgados («Read, Write and Customization write»).

Plataformas soportadas según la página: ChatGPT, Gemini, Meta AI, Perplexity,
Cursor, Notion, n8n, Make, ClickUp, Langdock y agentes locales/CLI vía callback
`localhost` (p. ej. Claude Code); callbacks no habilitados se piden a soporte.
Límites: **máximo 3 custom clients por cuenta**; solo el superadmin gestiona
credenciales (los sub-users ven y se conectan, pero no administran); regenerar
revoca todas las conexiones del cliente; borrar es permanente; no hay dynamic
client registration.

Herramientas MCP: ninguna de las dos páginas enumera tools propias por tipo de
conector. La navegación de la sección «AI Connector (MCP)» visible en ambas
páginas lista las categorías de tools documentadas: Overview, Meta, Knowledge
Base, Feedback, Listings, Pricing, Customizations, Date Specific Overrides,
Reservations, Bookings Report, Market insights, Diagnostics and KPIs, PriceLabs
Agents, Listing Optimizer, Report Builder, Logs, Actions (y un Cookbook con
casos como «weekend premium check», «portfolio check», «owner one-pager»).
Cualquier asignación fina tool↔tipo de cliente **no** es verificable en estas
dos páginas.

Diferencia entre ambos (única verificable por diff de texto extraído): el cuerpo
de procedimientos es idéntico. Cambian el rótulo («Connectors» vs «Connectors
(RM Partner)») y el encuadre de audiencia: la página estándar trae un aviso
«RM Partner? Connecting as a Revenue Management Partner (PL Expert)? Head over
to the RM Partner Custom Clients guide», y la sección de partners incluye
entradas propias en la navegación («Enable MCP for RM team members»). Es decir:
**mismo mecanismo OAuth; `connectors-rm-partner` es la variante para Revenue
Management Partners que operan cuentas de clientes**, no un conjunto de tools
distinto documentado en estas páginas.

## 5. Ecosistema de integraciones (PMSs/canales)

La página afirma «200+ PMS y Channel Managers» y conexión directa a Airbnb,
Booking.com y Vrbo. El texto visible extraído no trae la grilla de logos; los
nombres están en el JSON embebido del HTML (`raw/integrations.html`), de donde se
extrajeron 243 entradas `name` (incluye ruido de navegación). Categorías
declaradas en ese payload: `short-term-rentals` (130), `hotels` (91), `hostels`
(5) y `mid-term-rentals` (4).

Muestra representativa (no exhaustiva): Hostaway, Guesty, Cloudbeds, Mews,
Smoobu, Lodgify, Hospitable (iGMS), OwnerRez, Uplisting, Zeevou, Avantio,
Escapia, Streamline, Rentals United, Beds24, Maxxton, Amenitiz, Apaleo,
Channex, STAAH, RoomRaccoon, eZVerb… más canales directos Airbnb / Booking.com /
Vrbo. Solo 4 integraciones están categorizadas como `mid-term-rentals` en el
payload: la cobertura declarada del ecosistema es abrumadoramente de corta
estadía y hoteles; la mediana estadía se atiende vía pricing/descuentos sobre
esas mismas conexiones, no vía un ecosistema PMS propio.

## 6. Relevancia CCCBR / gap

Contexto del packet: CCCBR es la app inmobiliaria CR de alquiler/venta de largo
plazo; el gap de fondo es la pérdida de campos WASI (`private_area`/unidades,
`for_transfer`, dual venta+alquiler, fotos 360, owner/comisión, `id_property`).
Este slice mide qué hace un RMS/PRM frente a ese gap, sin responderlo.

- **Precio fijo vs. calendario dinámico.** CCCBR muestra un `rentPrice` fijo por
  propiedad. PriceLabs modela precio **por fecha** (recomendado, user_price,
  mid/min/max, por ocupación y demanda) recalculado a diario y sincronizado al
  PMS/canales. Adoptar algo equivalente exigiría serie diaria de precios por
  unidad, motor de recomendación (base/min/max) y un canal de publicación
  (hoy CCCBR no tiene PMS ni channel manager detrás: la API entera presupone
  `listing_id` + `pms` ya conectados).
- **Duración como variable de precio.** PriceLabs segmenta por length-of-stay:
  descuentos semanales/mensuales (0–75 % el mensual), precios LOS por tramo,
  min-stay por reglas (weekday/weekend, last-minute, far-out, gaps huérfanos,
  market-driven `short_term`/`mid_term`) y perfiles estacionales custom. Para
  CCCBR, el equivalente mínimo sería: tiers de precio por plazo de contrato
  (p. ej. 6/12/24 meses), estadía mínima configurable y reglas anti-hueco —
  hoy inexistentes si el precio es un único monto fijo.
- **Datos de mercado.** PriceLabs vende compsets y KPIs por barrio (precios
  medianos diarios/semanales/mensuales, LOS mediano, lead time) vía
  neighborhood data y Market Dashboards. CCCBR no tiene, en la evidencia de
  este slice, ninguna fuente de mercado por zona que justifique un precio:
  le faltaría el dataset de comparables y su actualización.
- **Operación.** Sync/push con estados y límites (3 syncs/día/listing, 30 por
  período), refresh on-demand, reportes async con polling, nudges/actions y
  logs. Nada de eso existe en un modelo de publicación estática; implicaría
  colas de sincronización, auditoría de cambios de precio y alertas.
- **Ajuste al largo plazo CR.** El caso de uso PriceLabs sigue siendo
  hospitalidad (noches, check-in/out, huéspedes, canales OTA); su cobertura
  «mediana estadía» es 30 días–12 meses amueblado con rotación, no el
  arrendamiento largo plazo tradicional. Su valor para CCCBR es como
  referencia de mecanismos (descuento por duración, min-stay, comps de
  mercado), no como integración directa: sin inventario nocturno ni PMS,
  la Customer API no es consumible tal cual.

## 7. Límites de evidencia y veredicto

Límites:

- La Customer API se analizó **solo desde el spec publicado**; no se ejecutó
  ninguna llamada (sin credenciales, por diseño). Defaults, límites de
  paginación ausentes y valores de `los_night` quedan como «no declarados en el
  spec».
- Los blogs y la página de estancias medias son material de marketing/educativo:
  describen mecanismos (descuentos, min-stay 30 días, LOS) pero las cifras de
  rentabilidad (ADR, ocupación 85–90 % MTR vs. 55–65 % STR) son afirmaciones sin
  fuente metodológica en la página.
- La grilla de integraciones no viene en el texto visible: los nombres y
  conteos por categoría salen del JSON embebido en el HTML crudo; la cifra
  «200+» es del propio vendor.
- Las páginas MCP de `custom-clients` y `connectors-rm-partner` tienen cuerpo
  idéntico salvo encuadre; tools por tipo de conector y scopes diferenciales
  **no** son verificables en estas dos URLs (solo están las categorías de la
  navegación de docs).
- La descripción de valores de min-stay en `CapiMinStayOrphanRule` aparece
  truncada en el spec («…75 or 9…»); no se infirió el último valor.
- No se verificó nada fuera de las 9 URLs del packet (ni precios de planes, ni
  la Integration API/RM Partner API completas, ni documentación de tools MCP).

Veredicto: PriceLabs cubre estadías medias/mensuales con mecanismos reales y
documentados en API (descuento mensual 0–75 %, LOS pricing, min-stay
market-driven `mid_term`, perfiles custom), pero siempre sobre un calendario
diario sincronizado con PMS/canales de hospitalidad. Frente al `rentPrice`
fijo de CCCBR, el gap es estructural —calendario, reglas por duración, datos
de mercado y pipeline de sync— y no se cierra con un campo más.

PRM_PRICELABS_DONE

## Corrección 2026-12-13 — inventario exhaustivo de la lista

El conteo de §5 de este slice (243 entradas `name` y 4 membresías
`mid-term-rentals`) contaba ocurrencias de strings en todo el HTML. El
inventario exhaustivo posterior parsea el array `integrations` real:
**195 entradas / 191 nombres únicos**, con **0 membresías
`mid-term-rentals`** (las 4 ocurrencias son links de navegación) y
129 membresías `short-term-rentals` / 89 `hotels`. De 145 potenciales
según criterio documentado se scrapearon 134 homepages (58 con señales
de largo/mediano plazo). Detalle y CSV:
[PriceLabs — inventario exhaustivo](/docs/labs/competitors-research/pricelabs-inventory).
