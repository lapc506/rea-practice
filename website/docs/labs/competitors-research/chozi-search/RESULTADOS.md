# Chozi — búsqueda por mapa (API calls en vivo)

Fecha: 2026-12-13 · Fuente única: `https://chozi.com/search?lng=-84.083429&lat=9.935342&z=12.49`
Alcance: solo GETs públicos y navegación/filtros sin datos personales. Sin login, sin cuenta,
sin POSTs iniciados por mí (los POST de búsqueda son los que la propia SPA emite al cargar;
se inspeccionó su forma por DevTools, no se replicaron ni forzaron endpoints).

## 1. Resumen ejecutivo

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

## 2. Fuentes / método

| Técnica | Evidencia | Qué se obtuvo |
|---|---|---|
| Chrome DevTools MCP `new_page` + `list_network_requests` (286 reqs., 3 págs.) | Network panel, pageId 10 | Endpoints, métodos, status; orden de carga (API propia antes que Mapbox) |
| Chrome DevTools MCP `get_network_request` (reqid 56, 57, 58, 89, 90, 91, 204, 236, 237) | Headers/body guardados en `/tmp` (fuera del repo) | Forma (claves/tipos) de request y response; headers/cookies redactados en este informe |
| `evaluate_script`: `performance.getEntriesByType('resource')` | 250 resources; filtrados por `api|graphql|.json|public-search…` | Corrobora XHR/fetch: `public-search` 682 ms y 593 ms (2ª), `public-search-markers` 1346 ms / 1139 ms, `communities.json` 41.6 KB transfer / 157.7 KB decoded |
| `evaluate_script` DOM + `take_snapshot` (a11y) | Cards, pins, paginación, diálogos | Pins con precio abreviado, cards (20), paginación `Anterior 1 2 3 … 47 Siguiente` |
| Clicks públicos en filtros (sin enviar) | Botones header `Tipo`/`Precio` (snapshot) | Taxonomía completa de filtros (§4); no se aplicó ningún filtro ni se envió formulario |
| Scrapling (`work/scrapling-venv/bin/python`, Fetcher) | `raw/search.html` (89.1 KB, HTTP 200), `raw/ld-json-0.json`, `raw/next-f-*.txt` (18 chunks), `raw/scrape-summary.json` | SSR es solo shell: sin `__NEXT_DATA__`, sin listings en HTML; `ld+json` es Organization/WebSite/Country, sin propiedades |

## 3. API calls observadas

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

## 4. Modelo de búsqueda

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

## 5. Campos expuestos vs gap CCCBR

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

## 6. Features visibles en la UI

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

## 7. Límites y veredicto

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
