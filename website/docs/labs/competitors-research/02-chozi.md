# Chozi — búsqueda por mapa y landing for-rent (API calls)

> Un solo archivo por competidor: fusiona los slices `chozi-search` (mapa) y
> `chozi-rent` (landing SEO + detalle SSR) de la misma inspección 2026-12-13.
> Los packets originales quedan en `packets/chozi-search.md` y
> `packets/chozi-rent.md` como contratos de origen.

## Parte A — Búsqueda por mapa

## Chozi — búsqueda por mapa (API calls en vivo)

Fecha: 2026-12-13 · Fuente única: `https://chozi.com/search?lng=-84.083429&lat=9.935342&z=12.49`
Alcance: solo GETs públicos y navegación/filtros sin datos personales. Sin login, sin cuenta,
sin POSTs iniciados por mí (los POST de búsqueda son los que la propia SPA emite al cargar;
se inspeccionó su forma por DevTools, no se replicaron ni forzaron endpoints).

### 1. Resumen ejecutivo

- La búsqueda por mapa **no es GET**: la SPA emite dos POST públicos en paralelo,
  `POST /api/public-search` (cards paginadas) y `POST /api/public-search-markers` (pins),
  ambos con el mismo body de bbox+filtros y `data_type:"map"`; el resto de la API pública
  observada sí es GET.
- El modelo espacial es **bbox del viewport** (`swlat/swlng/nelat/nelng`), derivado en cliente
  del `lng/lat/z` de la URL (San José centro, z=12.49). No se observó `place query` en el body
  de esta carga: `province_ids/city_ids/district_ids` viajaron vacíos.
- Dual venta+alquiler confirmado en datos: `price_type:"both"` con `rent_price` **y**
  `sale_price` > 0 a la vez, en CRC y USD (6/20 en la 1ª página; 37/1000 markers).
- Respuesta tipo GeoJSON (`Feature`/`Point` [lng,lat]) con precios separados por operación y
  moneda, `galleries[]` solo en `public-search` (en markers viene vacía), `units`, `views`,
  `shares`, `whatsapp`; sin rastro de `for_transfer`, comisión ni fotos 360 en el payload de
  búsqueda (ver §5).
- Markers se trunca a 1000 (`truncated:true` con total 1565 en el bbox inicial); la 2ª llamada
  automática, con bbox más ajustado, bajó a 926 sin truncar — coherente con la paginación UI
  de 47 páginas (926/20).

### 2. Fuentes / método

| Técnica | Evidencia | Qué se obtuvo |
|---|---|---|
| Chrome DevTools MCP `new_page` + `list_network_requests` (286 reqs., 3 págs.) | Network panel, pageId 10 | Endpoints, métodos, status; orden de carga (API propia antes que Mapbox) |
| Chrome DevTools MCP `get_network_request` (reqid 56, 57, 58, 89, 90, 91, 204, 236, 237) | Headers/body guardados en `/tmp` (fuera del repo) | Forma (claves/tipos) de request y response; headers/cookies redactados en este informe |
| `evaluate_script`: `performance.getEntriesByType('resource')` | 250 resources; filtrados por `api|graphql|.json|public-search…` | Corrobora XHR/fetch: `public-search` 682 ms y 593 ms (2ª), `public-search-markers` 1346 ms / 1139 ms, `communities.json` 41.6 KB transfer / 157.7 KB decoded |
| `evaluate_script` DOM + `take_snapshot` (a11y) | Cards, pins, paginación, diálogos | Pins con precio abreviado, cards (20), paginación `Anterior 1 2 3 … 47 Siguiente` |
| Clicks públicos en filtros (sin enviar) | Botones header `Tipo`/`Precio` (snapshot) | Taxonomía completa de filtros (§4); no se aplicó ningún filtro ni se envió formulario |
| Scrapling (`work/scrapling-venv/bin/python`, Fetcher) | `raw/search.html` (89.1 KB, HTTP 200), `raw/ld-json-0.json`, `raw/next-f-*.txt` (18 chunks), `raw/scrape-summary.json` | SSR es solo shell: sin `__NEXT_DATA__`, sin listings en HTML; `ld+json` es Organization/WebSite/Country, sin propiedades |

### 3. API calls observadas

Solo endpoints efectivamente emitidos por la página. Tamaños = bytes del body de respuesta
guardado por DevTools (aprox. cuando es transferido).

| Método + path (host) | Params / body relevantes | Status | Forma de la respuesta (solo claves/tipos) | Tamaño aprox. |
|---|---|---|---|---|
| `GET api.chozi.com/api/conversion-rate` | — | 200 | `{success:bool, rate:float}` (CRC→USD, ej. 445.67 al momento de la corrida) | 30 B |
| `GET api.chozi.com/api/me` | cookie `chozi_lang` (+ analytics) | **401** | `{success:false, message:str}` — sin sesión; no es login wall de la búsqueda | 85 B* |
| `GET api.chozi.com/api/properties/types` | — | 200 | `{success:bool, results:[{id:int, category:str, name:{en,es}, icon:str}]}` — 11 tipos (ver §4) | 1.1 KB |
| `GET api.chozi.com/api/announcements/public/today` | — | 200 | `{success:bool, message:str, results:[], status:int}` — vacío ese día | 85 B |
| `POST api.chozi.com/api/public-search` (×2 en la carga) | Body JSON 562 B: `data_type:"map"`, bbox `swlat/swlng/nelat/nelng`, `type:"both"`, `price_type:"both"`, `category_ids:[], province_ids/city_ids/district_ids:[]`, `min_price:0`, resto de filtros en `null`, `currency:"usd"`, `page:1` | 200 (preflight OPTIONS 204) | `{results:[Feature], pagination:{total:int, from:int, to:int, current:int}}` — 20 ítems/página. 1er bbox: total 1565 (from 1 to 20); 2º bbox: total 926 | ~111 KB |
| `POST api.chozi.com/api/public-search-markers` (×2) | Mismo body **sin** `page` (553 B) | 200 (preflight OPTIONS 204) | `{results:[Feature], total:int, truncated:bool}` — 1er bbox: 1000 ítems, `truncated:true`, total 1565; 2º bbox: 926 ítems, `truncated:false` | ~1.1 MB / ~0.9 MB |
| `GET chozi.com/data/communities.json` | — (fetch; header `sentry-trace` presente, redactado) | 200 | `{communities:[{slug, name, province, canton, lat, lng, bounds{nelat,nelng,swlat,swlng}, rings:[[[lng,lat]…]], logo}]}` — 164 comunidades | 41.6 KB transfer |
| `GET chozi.com/?_rsc=…`, `/specialists?_rsc=…`, `/signals?_rsc=…` | RSC prefetch de Next (Turbopack) | 200 | Payload RSC de las rutas del nav principal; confirma que «Señales» y «Especialistas» son rutas reales enlazadas | s/d |
| `GET api.mapbox.com/styles/v1/choziadmin/…`, tiles `…/12/1091/1934.vector.pbf`, fonts, `map-sessions` | `access_token=pk.…` (token público Mapbox en query — **redactado**, no reproducido) | 200 | Estilo/tiles vectoriales del mapa; SDK `js-3.25.0` | estilo 48 KB transfer |
| `GET chozi.com/_next/image?url=<externa>&w=640&q=75` e `img.chozi.com/image/fit-in/600x500/…` | Proxy de imágenes | 200 | Fotos de cards desde `image.wasi.co`, `neocasa.s3.amazonaws.com`, `prd-mls-photos.fastly.propertybase.com`, `polpo-assets.s3…` y `img.chozi.com/main/234/properties/{id}/…` | — |

\* El body de `/api/me` fue leído como texto corto `{success:false,message:"No se encontró el token"}`.

Ítem de propiedad (idéntico esqueleto en ambos POST de búsqueda):

- Raíz `Feature`: `{type:"Feature", id:int, geometry:{type:"Point", coordinates:[lng:float, lat:float]}, properties:{…}}`
- `public-search` → `properties` (28 claves): `id, category, sub_category_id, user_id, title, slug, address,
  price_type, property_area, beds, baths, units, restrooms, is_favorited, image, image_provider,
  galleries[], cluster, likes, sku, prices, rent_is_request, sale_is_request, views, shares, code, whatsapp`
- `public-search-markers` → `properties` (18 claves): subconjunto sin `user_id, code, sku, views, shares,
  likes, is_favorited, whatsapp`; y `galleries:[]` vacío en los 1000 ítems.
- `prices`: `{crc:{…}, usd:{…}}`, cada moneda con `{price_type, rent_price, rent_min_price, rent_max_price,
  deposit, sale_price, sale_min_price, sale_max_price, income, min_price, max_price}` (en la muestra,
  `min_price/max_price = null` en 20/20; `income = 0`). Tipos numéricos salvo `price_type:str`.
- `galleries[]` (solo `public-search`): `{id:int, category:str, type:str, media_source:str, media_provider:str}`;
  297 ítems en la muestra, todos `type:"image"`; categorías `others` (267), `bed_room`, `bath_room`,
  `living_room` (10 c/u).

### 4. Modelo de búsqueda

- **Viewport → bbox**: la URL trae `lng/lat/z`; el cliente traduce el viewport a bbox y lo manda en el
  body (`swlat 9.864… swlng -84.155… nelat 10.007… nelng -84.012…` en la 1ª llamada).
  Hubo una **2ª llamada automática** en la misma carga con bbox más chico
  (`sw 9.891/-84.136, ne 9.979/-84.031`), sin interacción registrada entre ambas: total 1565 → 926.
- **Doble canal**: `public-search` alimenta las cards (paginado) y `public-search-markers` los pins
  (sin paginar, cap 1000 con `truncated`). Mismo filtro, dos respuestas.
- **Paginación** (cards): `page` en el body, 20/página; UI muestra `Anterior 1 2 3 … 47 Siguiente`
  (47 = última página sobre total 926 del 2º bbox). Links de paginación son `href="#"`.
- **Place query**: el combobox «Dónde» (placeholder «Pueblo, zona o propiedad») existe en UI, pero en
  esta carga los ids de provincia/ciudad/distrito viajaron vacíos; el catálogo de zonas sería
  `communities.json` (164 comunidades con `bounds` y `rings`). No se escribió texto en el buscador.
- **Moneda**: el body pide `currency:"usd"`, pero la respuesta trae `prices` en **CRC y USD** y la UI
  muestra CRC (₡). El `conversion-rate` explica la doble cotización.

Taxonomía de filtros visible (diálogos `Tipo` y `Precio` del header + hoja «Buscá»):

| Grupo | Opciones constatadas |
|---|---|
| ¿Dónde? | Input «Pueblo, zona o propiedad»; `Cerca de mí`; `Explorá el mapa`; `Zonas populares`: Escazú, Santa Ana, Lindora, Rohrmoser; `Preguntale a CAMI` — «Describilo con tus palabras» |
| Uso | Residencial · Comercial · Ambos (mapea a `type` en el body: `both`) |
| Operación | Cualquiera · En venta · En alquiler (mapea a `price_type`: `sale/rent/both`) |
| Tipo de propiedad | Residencial: Casa (Independiente), Condominio, Residencial Privado, Terreno — Comercial: Industrial, Local Comercial, Oficina, Multifamiliar, Finca, Bodega, Hospitalidad |
| Habitaciones | Todas · 1 · 2 · 3 · 4 · 5 · 6 · 7+ |
| Baños | Todas · 1 · 2 · 3 · 4 · 5 · 6 · 7+ |
| Precio | Toggle ₡ Colón / $ Dólar; Mínimo ₡; Máximo ₡ |
| Tamaño | Área del terreno mín/máx (m²); Área de construcción mín/máx (m²) |

Acciones de los diálogos: `Limpiá` / `Limpiá todo` y `Mirá las propiedades` (no ejecutadas).
Tipos vía API (`/properties/types`, 11): ids 1–4 `residential` (Casa, Condominio, Residencial cerrado,
Terrenos) e ids 5–11 `commercial` (Industrial, Local comercial, Oficina, Multifamiliar, Finca, Bodega,
Hotelería — la UI dice «Hospitalidad»; `name` trae `{en, es}` e `icon`).

En el body del POST hay además campos **sin control visible** en los diálogos abiertos:
`min_units/max_units`, `min_restrooms/max_restrooms`, `min_rate/max_rate`, `min_income/max_income`
(todos `null` en esta carga). No se afirma que no tengan UI en otra vista; solo que no aparecieron aquí.

### 5. Campos expuestos vs gap CCCBR

| Campo / capacidad (contexto CCCBR del packet) | Chozi en búsqueda/mapa (constatado) | Lectura vs CCCBR |
|---|---|---|
| Dual venta + alquiler | **Sí**: `price_type:"both"` (6/20 cards; 3 solo alquiler, 11 solo venta) con `rent_price` y `sale_price` simultáneos en CRC y USD; la card muestra ambas líneas («Precio de Alquiler» + «Precio de Venta») | Gap cerrado por Chozi; CCCBR no lo expone así en discovery |
| Precios separados por moneda/operación | `prices{crc,usd}` con `rent_*`, `sale_*`, `deposit`, `income`, `min/max_price` | Más granular que un precio único; `deposit` e `income` viajan pero no se ven en cards |
| Áreas y unidades | `property_area:int` único (0 en 12/20 de la muestra); `units:int` (cards: siempre 1; markers: 899×1, 99×0, 1×14, 1×18). Filtros: terreno y construcción separados | `units` existe en API pero **no se renderiza en la card**; sin campo `private_area` ni área de construcción en el ítem (solo en el filtro) |
| `for_transfer` (transferencia/traspaso) | **No observado**: `price_type` solo admite `rent/sale/both` en la muestra (1037 ítems entre ambas respuestas) | CCCBR tampoco lo tiene de WASI; Chozi no lo cubre en búsqueda pública |
| Fotos / 360 | `image` + `galleries[]` (solo `public-search`); las 297 fotos de la muestra son `type:"image"`, sin 360/video | Sin evidencia de foto 360 en discovery; carrusel de hasta «foto 1 de 5» por card |
| Owner / agente / comisión | Sin nombre de owner/agente ni comisión. Solo `user_id:int`, flags `rent_is_request/sale_is_request`, y `whatsapp:str` presente en 20/20 cards (valor no reproducido) | El contacto público es WhatsApp por card (botón «Mensaje»), sin directorio del dueño en el payload |
| Identidad externa | Propio: `id:int` + `slug` → `/property/{id}/{slug}`. Genérico: `code:str`, `sku:"enterprise"` (20/20). Origen externo solo insinuado por `image_provider/media_provider` (`external`/`s3`) y URLs `image.wasi.co` | No hay `id_property` externo explícito en el ítem de búsqueda |
| Coordenadas | `geometry.coordinates:[lng,lat]` en cada Feature; `cluster:bool` (false en 1020/1020 ítems) | Pins, no clusters, al menos a este zoom |
| Social en la card | API: `views:int` (51–235), `shares:int` (0–5), `likes:null` en 20/20, `is_favorited:false` 20/20 | La UI no muestra conteos (ver §6); los datos existen pero no se exhiben |
| Habitaciones/baños | `beds:int`, `baths:int|float`, `restrooms:int`; la card omite la línea cuando es 0 (ej. Terreno sin hab/baños) | Filtros hasta 7+ en UI |

### 6. Features visibles en la UI

- **Mapa con pins de precio**: Mapbox GL (`js-3.25.0`, estilo `choziadmin/…`); 24 marcadores en el DOM,
  16 con precio abreviado en CRC (ej. `₡184.5M`, `₡512.5K`) y el resto como `Map marker` genérico.
- **Cards de propiedad** (20 en la página): carrusel de fotos con botón «Imagen siguiente»,
  botón corazón «Agregar a favoritos» (SVG, **sin número de favoritos visible** en texto ni en
  `innerText`; el conteo `likes` viene `null` en la API), botón «Mensaje» desplegable, precio(s)
  venta/alquiler, título, dirección, habitaciones/baños y etiqueta de tipo
  (ej. «Residencial Privado», «Casa (Independiente)», «Condominio», «Terreno»).
- **Nav principal**: `Propiedades` (`/`), `Señales` (`/signals`, con prefetch RSC), `Especialistas`
  (`/specialists`, con prefetch RSC), selector `Idioma` (Español) y `Menú de cuenta`. Las rutas
  existen y precargan; no se navegaron en este slice.
- **Buscador «Buscá»**: hoja con ¿Dónde? (ver §4), atajo `Cerca de mí`, `Explorá el mapa`,
  zonas populares y el acceso conversacional `Preguntale a CAMI` («Describilo con tus palabras»).
- **Meta del sitio** (vía Scrapling): «Explora propiedades, conecta con agentes y gestiona anuncios
  en un solo ecosistema…». El `ld+json` público solo declara Organization/WebSite/Country.

### 7. Límites y veredicto

Límites: sin login (por diseño; `/api/me` 401 no bloquea la búsqueda pública); SPA Next/Turbopack —
el HTML inicial no contiene listings (Scrapling solo rescata shell + RSC chunks + ld+json de
organización), por lo que la evidencia útil vive en las XHR; los POST de búsqueda, aunque públicos y
de solo lectura semántica, se observaron tal como los emite la SPA, sin replicarlos por fuera;
tamaños y conteos corresponden a esta corrida (bbox San José) y pueden variar por viewport/moneda.

Veredicto: Chozi resuelve el mapa con dos canales públicos —cards paginadas y markers con tope de
1000— sobre un bbox derivado de `lng/lat/z`, con dual venta/alquiler y doble moneda ya en el payload.
Su gap frente a CCCBR no está en el precio sino en la presentación: `units`, `views/shares` y la
galería completa viajan en la API pero la card muestra solo foto, precio, título, dirección y
hab/baños. `for_transfer`, owner/comisión, área privada/construcción por ítem y foto 360 no aparecen
en la búsqueda pública observada.

CHOZI_SEARCH_DONE

## Parte B — Landing for-rent/apartamentos (SSR) y detalle

## Chozi Rent — landing `for-rent/apartamentos`: API calls + SSR (packet chozi-rent)

> Fuente única: [https://chozi.com/properties/for-rent/apartamentos](https://chozi.com/properties/for-rent/apartamentos) · Inspección 2026-12-13 ·
> Sin login/registro, sin contacto, sin formularios ni POSTs mutantes. Máx. página inicial + 1 detalle público.
> Datos de contacto y tokens/cookies redactados en este reporte y en las copias compartibles de `raw/`
> (valores `whatsapp`, teléfono de Organization en `ld+json`, nombre/slug de agente del detalle: `[REDACTED]`).

### 1. Resumen ejecutivo

- No hay API JSON de listado observable en la landing: los 24 listings vienen **SSR/RSC** en el documento
  (`self.__next_f`, sin `__NEXT_DATA__`) y en `ld+json` `ItemList`; las únicas APIs `api.chozi.com` son
  catálogo/tasa de cambio/sesión anónima. El detalle tampoco expone `/api/properties/{id}`: es otro documento SSR.
- El payload SSR por listing (29 claves) **sí preserva operación dual**: `price_type` es `rent` (15/24) o
  `both` (9/24), con `prices.{crc,usd}` que traen a la vez `rent_price` y `sale_price` (más min/max y `deposit`).
- Áreas pobres, igual que el gap CCCBR: un único escalar `property_area` **sin unidad en el JSON**
  (12/24 valen `0`), sin área privada/de terreno/de construcción separadas y sin garajes ni amenidades
  estructuradas en la card; en el detalle la unidad `MTK` (m²) solo aparece en `ld+json`, no en el objeto RSC.
- Fotos: `galleries[]` ordenado con `id` propio (371 medios en 24 cards, 1–20 por card, todos `type=image`);
  **cero evidencia de 360/video** en la muestra y sin campo de posición/orden explícito más allá del array.
- Contacto expuesto por diseño en SSR (a diferencia del payload público CCCBR): `whatsapp` (str, 24/24) y
  `user_id` en la card, y un objeto `contact` completo con email/teléfono en el detalle — todo redactado acá,
  no se usó para contactar a nadie. SEO fuerte: 384 ítems declarados, 16 páginas, facetas por tipo/provincia/zona/precio enlazadas.

### 2. Método y fuentes

| Técnica | Evidencia | Artefacto |
|---|---|---|
| Chrome DevTools MCP: `new_page` aislado → landing, `list_network_requests` (156 reqs: 1 document, 24 XHR/fetch), `get_network_request` reqid 1 (documento), 77 (`conversion-rate`), 79 (`properties/types`), 78 (`me` 401), 105 (`announcements/public/today`) | Headers/body de forma; cookies presentes y redactadas; documento con `x-nextjs-cache: HIT`, `x-nextjs-prerender: 1`, `x-middleware-rewrite: /es/properties/for-rent/apartamentos`, `cache-control: s-maxage=3600, stale-while-revalidate=31532400` | Resumen en §3; body completo del documento no se copia entero |
| Chrome DevTools MCP: 1 sola navegación de detalle (`/property/8060/...dual...`), `list_network_requests` (161 reqs), `get_network_request` reqid 158 (documento) y 249 (prefetch RSC de agente, redactado) | Detalle también SSR: `cache-control: private, no-store`, sin `x-nextjs-cache`; sin endpoint JSON de detalle | §3, §4 (detalle); body guardado fuera del repo y parseado a copias redactadas |
| Scrapling (`work/scrapling-venv/bin/python`, `Fetcher.get`, 200, 379.899 bytes, sha256 `a4066ab4…2e984018b7412a19`) | HTML + texto + JSON embebido de la landing | `raw/landing.html` (gitignored por `*.html`), `raw/landing.txt`, `raw/ld-json-0.json`, `raw/ld-json-1.json`, `raw/next-f-0..19.txt`, `raw/scrape-summary.json` |
| Parseo RSC (`self.__next_f.push`) + `ld+json` con scripts en `/tmp/opencode/chozi-rent/` (no versionados) | Fila `2d:` de `next-f-16.txt` con `items[24]`; fila de paginación `page=1, pages=16` en `next-f-17.txt`; sin `__NEXT_DATA__` | `raw/parsed-summary.json`, `raw/items-sample-redacted.json` |
| Parseo del detalle (mismo método sobre el body del reqid 158) | Objeto `result{property, info, description, contact, galleries}` en el estado dehydrated RSC + `ld+json` `RealEstateListing/Accommodation` | `raw/detail.txt`, `raw/detail-summary.json`, `raw/detail-result-redacted.json`, `raw/detail-ldjson-redacted.json` |

Límites de método aplicados: no se paginó (solo página 1), no se abrieron más detalles (los `?_rsc=` de
`/property/<id>/...` vistos en red son prefetch del propio navegador, no navegaciones), no se hizo clic en
«Mensaje»/WhatsApp ni en ningún formulario, y no se forzaron endpoints de `api.chozi.com`.

### 3. API calls observadas

#### 3.1 Landing (página inicial, 6 GETs propios; el resto es `_next/static`, imágenes, analytics)

| Método y path | Params | Status | Forma del body (claves/tipos, sin valores sensibles) |
|---|---|---|---|
| `GET chozi.com/properties/for-rent/apartamentos` (documento) | — (rewrite interno a `/es/...`) | 200 | HTML App Router SSR: scripts `self.__next_f` (20 scripts, 196.907 chars) + 2 `ld+json`. Sin `__NEXT_DATA__` |
| `GET chozi.com/property/<id>/<slug>?_rsc=<hash>` | prefetch RSC al entrar las cards en viewport (p. ej. el detalle elegido y otro id) | 200 | Payload RSC `text/x-component` (mismo modelo de detalle de §4.2) |
| `GET chozi.com/{specialists,signals,?_rsc=}` | prefetch de navegación | 200 | RSC de layout/secciones |
| `GET api.chozi.com/api/conversion-rate` | — | 200 | `{"success":bool,"rate":float}` → `445.67` observado |
| `GET api.chozi.com/api/properties/types` | — | 200 | `{"success":bool,"results":[{id:int, category:str, name:{en,es}, icon:str}]}` — 11 tipos (1 Casa … 11 Hotelería); no trae el `sub_category_id=12` que usan 2 listings |
| `GET api.chozi.com/api/me` | — (anónimo) | 401 | `{"success":false,"message":"No se encontró el token"}` (cookie presente, redactada) |
| `GET api.chozi.com/api/announcements/public/today` | — | 200 | `{"success":bool,"message":str,"results":[],"status":200}` |

POSTs vistos fueron solo de analytics de terceros (GA/Amplitude/Facebook/TikTok): no se replicaron ni usan acá.

#### 3.2 Detalle público único (id 8060, dual alquiler+venta)

| Método y path | Status | Forma |
|---|---|---|
| `GET chozi.com/property/8060/alquiler-y-venta-de-apartamento-tipo-loft-en-santa-ana-zg3rg` (documento) | 200 | HTML SSR dinámico (`private, no-store`): `result{property, sku, info, description, description_translations, contact, galleries}` embebido en RSC + `ld+json` con 4 `Offer` (venta/alquiler × CRC/USD) |
| `GET chozi.com/specialists/agent/[REDACTED]?_rsc=<hash>` | 200 | Prefetch RSC del agente (slug redactado) |
| `GET api.chozi.com/api/{conversion-rate, properties/types, announcements/public/today, me}` | 200/200/200/401 | Idénticas a la landing; **no** aparece ningún `GET /api/properties/<id>` |

#### 3.3 JSON embebido (donde vive la data, porque no hay API de listado)

- **RSC landing**: `next-f-16.txt`, fila `2d:[…{"items":[…24 objetos…]}]`; `next-f-17.txt` aporta `page`/`pages` (1/16).
- **`ld+json` landing (2 bloques)**: ① `@graph` Organization/WebSite/Country (con `contactPoint.telephone`, redactado en la copia de `raw/`); ② `BreadcrumbList` (Inicio › Propiedades › Alquileres › Apartamentos) + `ItemList numberOfItems=24` cuyos `item` son solo `@id …/property/<id>/<slug>#listing`. Ojo: 24 = tamaño de página, no total (el meta dice 384).
- **`ld+json` detalle**: `RealEstateListing` (offers venta `Sell` CRC/USD + alquiler `LeaseOut` CRC/USD con `UnitPriceSpecification unitText=MONTH`, `datePosted`, 9 imágenes) + `Accommodation` (`address` PostalAddress, `geo`, `floorSize{value:62, unitCode:MTK}`, `numberOfBedrooms/Rooms(ROM)/BathroomsTotal`, `yearBuilt`) + `RealEstateAgent` (redactado) + 2 `AdministrativeArea`.

### 4. Schema de listing de alquiler

Universo: 24 items RSC de la página 1 (`pages=16`, meta total 384). Ejemplos recortados de 3 listings:
**A** = 11929 (solo alquiler CRC), **B** = 8060 (dual, el detalle abierto), **C** = 10245 (precio solo USD).

| Campo | Tipo / presencia (24) | Ej. A (11929) | Ej. B (8060) | Ej. C (10245) |
|---|---|---|---|---|
| `id` | int 24/24 | `11929` | `8060` | `10245` |
| `slug` / URL | str 24/24 → `/property/<id>/<slug>` | `apartamento-en-alquiler-en-cedros-…-cvgqa` | `alquiler-y-venta-…-santa-ana-zg3rg` | `recientemente-renovado-…-salitral-…` |
| `code` | str 24/24 (id + sufijo) | `11929mv0oo4` | `80600f5a4s` | (presente, trunc.) |
| `title` | str 24/24 | «Apartamento en Alquiler en Cedros de Montes de Oca, PJG10578496» | «ALQUILER Y VENTA DE APARTAMENTO TIPO LOFT EN SANTA ANA» | «Recientemente renovado apartamento de 2 dormitorios…» |
| `address` | str libre 24/24 (sin provincia/cantón/distrito estructurados en card) | «125 metros al este de Bar Alo y Alo, Apartamento #1 San Pedro Montes de Oca…» | «Pozos, San José Province, Santa Ana, Costa Rica» | «Salitral de Santa Ana, Santa Ana, San José» |
| `category` / `sub_category_id` | str/int 24/24; subcat `2`×22, `12`×2 | `residential` / `2` | `residential` / `2` | `residential` / `2` |
| **Operación** `price_type` | str 24/24: `rent`×15, `both`×9 (sin `sale` solo ni `transfer` en esta página SEO de alquiler) | `rent` | **`both`** | `rent` |
| **`prices.crc`** | objeto 23/24 (ausente en C) | `rent_price 250000` | `rent 490237` + `sale 68633180` | — (sin clave `crc`) |
| **`prices.usd`** | objeto 24/24 | `rent_price 560.95` (derivado ÷445.67) | `rent 1100` + `sale 154000` (redondos USD) | `rent_price 1000` (única moneda) |
| `prices.<mon>.{rent_min_price,rent_max_price,sale_min_price,sale_max_price}` | number/null; igualan al precio o `null` si la operación no aplica | min=max=`250000`; venta `0/null` | min=max en ambas operaciones | min=max=`1000` |
| `prices.<mon>.deposit` | number; CRC: `==rent_price`×7, `0`×18 (ej. id 3766: depósito 1.671.262,5 ≠ alquiler 1.492.994,5) | `0` | `490237` (= 1 mes) | `0` |
| `prices.<mon>.income` / `min_price` / `max_price` | `0` / `null` / `null` en los 24 | `0/null/null` | `0/null/null` | `0/null/null` |
| `rent_is_request` / `sale_is_request` | bool 24/24, **los 48 en `false`** — pero 2 cards (2711, 3209) renderizan «Solicitar» con `rent_price=0` y min/max `null`: la UI deriva de precio 0, el flag no se setea | `false/false` | `false/false` | `false/false` |
| **`property_area`** | int×23 + float×1 (74,62), **escalar sin unidad en JSON**; `0` en 12/24 | `240` | `62` (UI/`ld+json`: 62 m², `MTK`) | `90` |
| (sin campos) | **no existen** en card ni detalle: área privada, área de terreno, área construida separadas, unidad de área, garajes/parqueos | — | — | — |
| `beds` | int 24/24 (0×2, 1×6, 2×5, 3×5, 4×5, 7×1) | `2` | `1` | `2` |
| `baths` | int×23 + float×1 (`2.5`, id 4129) | `1` | `1` | `1` |
| `restrooms` | int 24/24 (medio baño: `1`×17, `0`×7) | `1` | `1` | `0` |
| `units` | int 24/24 (`1`×22, `0`×2) — **unidades declaradas**: entero pelado, sin etiqueta ni unidad de superficie asociada | `1` | `1` | `0` |
| `lat` / `lng` | float/int 24/24 (coordenadas exactas en la card SSR) | `9.9330574 / -84.0557369` | `9.9579896 / -84.1960785` | (presentes) |
| `image` / `image_provider` | str 24/24; `external`×18, `s3`×6 | URL `image.wasi.co/…` (bucket WASI en la URL) | `img.chozi.com/…/main/<user>/properties/8060/…jpg` | (presente) |
| `galleries[]` | array 24/24, 1–20 ítems (371 total, prom. 15,5); ítem `{id:int, category:str, type:str, media_source:str, media_provider:str}` | 14 fotos (`others`×14 en A) | 8 fotos (`others`) + portada = 9 en `ld+json` | 3 fotos |
| `galleries[].category` | `others`×326, `bed_room`/`bath_room`/`living_room`×15 c/u en la página | — | — | — |
| **360 / video** | `type` siempre `image` (371/371); ningún `media_source` con 360/virtual/tour/video; sin campo `position` (orden = orden del array + `id` creciente) | — | «Explorar todas las fotos» (galería común) | — |
| `views` / `shares` / `likes` | int/int/null anónimo: `likes=null`×24, `is_favorited=false`×24, `cluster=false`×24 | `85 / 1` | `166 / 0` | (presentes) |
| `sku` | str 24/24 | `enterprise` | `enterprise` | `enterprise` |
| `user_id` / `whatsapp` | int×24 (13 usuarios distintos) / str×24 — **[REDACTED]** en este reporte y en `raw/items-sample-redacted.json` | presente | presente (34 en el path de imagen, redactado en detalle) | presente |
| Detalle: `status` / `created_at` / `availability` / `year_build` | solo en `result.property/info` del detalle | — | `active` / `2026-07-03T20:25:02+00:00` / `2026-07-04` / `2002` | — |
| Detalle: `description` + `description_translations{source_lang,en,es}` y `*_translations` de título/dirección | str/dict solo en detalle (refs RSC `$…` resueltas en la página) | — | descripción ES/EN (texto libre; amenidades solo narradas: piscina/gimnasio en prosa) | — |
| Detalle: `contact{id, first_name, last_name, email, phone, image, image_provider}` | objeto completo en SSR — **[REDACTED]** (solo forma) | — | presente | — |
| Agente/owner/broker/comisión | Sin `owner` ni `commission` como campos; el «agente» es el `user_id`/`contact` (y `RealEstateAgent`+`seller:@id` en `ld+json`); `prices.income=0` siempre | — | «Listado por: Por Agente [REDACTED]» (visible, sin clic) | — |
| Estado de publicación | Card: sin `status` (solo contadores). Detalle: `status:"active"`, `created_at`, `availability` (fecha), `views/shares` | — | ver arriba | — |

Notas de schema:

- La card **no muestra área ni garajes**: solo precio, título, dirección truncada, habitaciones/baños y botón «Mensaje».
- `property_area` es ambiguo (¿terreno o construcción?): en B la UI y el `ld+json` lo rotulan m²/`MTK`;
  en A vale 240 para 2 hab. y en C 90 con `units:0`. Tampoco hay provincia estructurada en la card
  (provincia/cantón viven en la URL SEO y en la dirección libre; solo el detalle la estructura en `PostalAddress`).
- Precios «a solicitar»: ids 2711 y 3209 traen `rent_price:0` en CRC y USD (min/max `null`) y la card pinta
  «Solicitar», pese a `rent_is_request:false` — inconsistencia flag vs. precio.
- La landing mezcla tipos pese al slug `apartamentos`: hay títulos de casas/villa y 2 items con
  `sub_category_id=12` (ausente del catálogo `/properties/types` de 11 ítems): el filtro SEO no es `subcat` puro.

### 5. Comparación directa vs CCCBR `smart-search`

Base CCCBR (de los packets/findings del repo): `GET PropertyAd/smart-search?page&pageSize&sortBy&typeOperation&categoryIds&brandIds&province`
con pérdida WASI→CCCBR documentada (`private_area`/unidades, `for_transfer`, dual colapsado a un solo
`typeOperation`, fotos sin posición/`description=360` ni ids de galería, owner/comisión e `id_property`
externo no expuestos; sí conserva códigos `externalPropertyType/externalStatusOnPage/externalSyncedAt`).

| Campo | Chozi (esta landing + detalle) | CCCBR `smart-search` | Lectura |
|---|---|---|---|
| Transporte | Documento SSR/RSC prerenderizado por URL SEO (sin API de listado pública); detalle idem | API JSON parametrizada (`typeOperation`, `sortBy`, `province`…) | CCCBR es más programable; Chozi más SEO/cacheable (HIT, `s-maxage`) |
| Operación dual venta+alquiler | **`price_type:"both"` + `rent_price` y `sale_price` simultáneos** en CRC y USD (9/24) | Colapsa `for_sale+for_rent` en un solo `typeOperation` | **Chozi expone lo que CCCBR pierde** |
| `for_transfer` (traspaso) | Sin evidencia: valores vistos `rent`/`both`; la venta aparece solo como precio dentro de `both` | `for_transfer` desaparece (Mode = Venta/Alquiler) | Paridad de ausencia en la muestra |
| Moneda/precio | Doble objeto `prices.{crc,usd}` **precalculado por el servidor** + `deposit` + min/max por operación; tasa pública en `/api/conversion-rate` (445.67) | Precio único en el DTO (según findings) | Chozi expone depósito y rango por moneda que CCCBR no declara |
| Áreas | 1 escalar `property_area` sin unidad en JSON; `0` en 50% | `landArea` + `constructionArea` como **strings con «m²» fijo** | CCCBR separa 2 superficies; ambos pierden `private_area` y la unidad real (Chozi solo la declara en `ld+json` del detalle) |
| Unidades declaradas | `units` entero (1/0) sin unidad asociada | Unidades m²/cuadras/ha/varas perdidas en la traducción | Ninguno resuelve el gap de unidades de WASI |
| Habitaciones/baños | `beds`, `baths` (admite 2.5), `restrooms` separados | Campos equivalentes en la card web (no re-verificado en este slice) | Comparable; Chozi separa medio baño en `restrooms` |
| Garajes/amenidades | **Ausentes** como campos (ni card ni detalle); amenidades solo en prosa de la descripción | No verificado en este slice | Sin ventaja Chozi; el `amenityFeature` de `ld+json` viene `$undefined` en RSC |
| Fotos | `galleries[]` con `id`, `category` (others/bed_room/bath_room/living_room), `type`, `media_provider`; 371 medios, todos imagen | Pierde `position`, marca 360 e ids de galería/foto (finding 19) | Chozi conserva id+categoría de medio; **360 sin evidencia en ambos** (0/371 acá) |
| Owner/agente/comisión | Expone `user_id`+`whatsapp` en card y `contact{email,phone,…}`+`seller` en detalle (redactado); comisión ausente (`income:0`) | Owner WASI no llega al payload público; comisión tampoco | Chozi expone **más** superficie de contacto (riesgo de scraping) |
| ID externo / procedencia | `id` propio + `code` (id+sufijo) + `slug`; procedencia WASI visible solo en URLs de imagen `external` (18/24) | Reasigna `IMP-<id>-26` y conserva códigos `external*`, sin `id_property` verificable | Ambos ocultan un id externo limpio; CCCBR al menos declara `importSource/externalSyncedAt` |
| Ubicación | `lat/lng` exactos y `address` libre en la card; provincia/cantón solo en URL SEO; detalle estructura `PostalAddress` | Filtro `province` por parámetro; mapa vía `smart-search/map` (strings de app) | Chozi trae coords en el listing SSR; granularidad provincia/cantón/distrito peor |
| Estado/contadores | `views/shares` en card; `status/created_at/availability/year_build` en detalle; `likes:null` anónimo | `PropertyAdLikes/summary`, `catalog-counts`, `active/categories` como endpoints | CCCBR expone facetas/conteos por API; Chozi contadores embebidos por documento |
| i18n | Detalle con `*_translations{en,es}` (título/dirección/descripción); landing `/es` con alternate `/en` | No evaluado en este slice | Chozi declara bilingüe en el payload de detalle |

### 6. SEO/UX de la landing

- **Encabezado**: `<title>` «Apartamentos en alquiler en Costa Rica | Chozi», meta description «384 apartamentos
  en alquiler en Costa Rica. Fotos, precio, ubicación en el mapa y contacto directo…», canonical a sí misma,
  breadcrumb `Inicio › Propiedades › Alquileres › Apartamentos`, paginación `1 2 3 … 16` + «Siguiente»
  (`/properties/for-rent/apartamentos/page/<n>`, no fetcheado por límite) y locale `/en/properties/for-rent/apartamentos`.
- **Faceta por tipo de propiedad** (footer): «Casas en alquiler» (`/properties/for-rent/casas`), «Locales
  comerciales en alquiler» (`/properties/for-rent/locales`), «Lotes en alquiler» (`/properties/for-rent/lotes`).
- **Faceta por provincia**: San José, Heredia, Alajuela, Cartago → `/properties/<provincia>/for-rent/apartamentos`
  (solo 4 de 7 provincias enlazadas desde esta página).
- **Venta o alquiler**: «Todas las propiedades en Costa Rica» (`/properties/for-rent` en el anchor «Alquileres» del
  breadcrumb y «Propiedades en alquiler» del footer) y «Propiedades en venta» (`/properties/for-sale`).
- **Zonas populares**: Escazú, Santa Ana, San José, Alajuelita, Garabito (Jacó), Puntarenas,
  Santa Cruz (Tamarindo), Alajuela, Carrillo, Osa (Uvita) → patrón `/properties/<provincia>/<zona>`
  (p. ej. `/properties/san-jose/escazu`, `/properties/puntarenas/garabito`). Sin facetas de precio en la landing.
- **Detalle (SEO interno)**: breadcrumb Inicio › San José › Santa Ana, «Propiedades cercanas» (5 cards),
  «Más propiedades en Lindora / Santa Ana / San José» y facetas combinadas: «Apartamentos en venta en Santa Ana»,
  «Apartamentos en alquiler en Santa Ana», **«Hasta $250,000 en Santa Ana»** (faceta de precio máximo anclada en USD)
  y «Alquileres en Santa Ana, San José».
- **UX de card**: precio de alquiler primero (y «Precio de Venta» debajo cuando `both`), título, dirección
  truncada, `N Habitaciones` / `N Baños`, CTA «Mensaje» (no clickeado) y foto única visible de la galería.
  Sin área, garajes ni agente visibles en la card.

### 7. Límites y veredicto

- Una sola página (24/384) y un solo detalle (8060): `for_transfer`, `sale` puros, áreas no-cero sistemáticas
  y el `unitText` de alquiler por noche (villa 3209 con precio 0 en payload) quedan fuera de muestra.
- La resolución de referencias RSC (`$35`, `$3f`…) no se hizo a mano: descripción/`amenityFeature` se leyeron
  por la página renderizada y el `ld+json`; los valores de contacto nunca se imprimieron (solo forma/presencia).
- `raw/landing.html` conserva la evidencia completa pero está fuera de git por diseño del repo (`*.html`);
  las copias `raw/*.json|txt` compartibles sí van redactadas, por lo que sus largos difieren del HTML crudo.
- CCCBR se compara desde findings/docs del repo, no con una captura nueva de `smart-search` en este slice.

**Veredicto:** Chozi gana el gap de operación dual (y depósito/doble moneda/contadores) frente a CCCBR, pero
reproduce sus pérdidas de áreas/unidades, 360 y traspaso, y expone más contacto en SSR.
Como fuente SEO es sólida (384 ítems, facetas provincia/zona/precio); como API pública de listings, no existe: es HTML/RSC.

CHOZI_RENT_DONE
