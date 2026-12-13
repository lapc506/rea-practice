# RESULTADOS — Crawl Scrapling guía WASI + mapeo a CCCBR

- **Packet:** `website/docs/labs/wasi-crawl/packets/wasi-crawl.md` (Worker D)
- **Alcance respetado:** solo GET de lectura a `https://api.wasi.co/docs/guide/**` (nunca `api.wasi.co/v1/*`);
  escritura solo bajo `website/docs/labs/wasi-crawl/` y `work/wasi-docs-mirror/`.
- **Crawler:** `website/docs/labs/wasi-crawl/crawl_wasi.py` (Scrapling `Fetcher`, venv `work/scrapling-venv`, Python del venv).
  BFS desde `https://api.wasi.co/docs/guide/` siguiendo `a[href]` del mismo host bajo `/docs/guide/`
  (`p.links` viene vacío, según sonda del packet), máx. 120 págs., delay 0,3 s, reintento ×2.
- **Espejo:** `work/wasi-docs-mirror/` — **43 páginas visitadas / 43 OK / 0 fallidas**
  (18 de guía + 25 de `fields/*`; cola vacía al terminar, no se alcanzó el límite de 120).
  Por página: `<slug>.html` (crudo, `p.html_content`) + `<slug>.txt` (texto limpio de `<main>`, sin nav/script)
  e `work/wasi-docs-mirror/index.json` `{url, file, title, status, len, sha256}` (43 entradas, 1.247.354 bytes HTML).
  Log de corrida: `website/docs/labs/wasi-crawl/crawl.log`.

## 1. Inventario de endpoints WASI documentados

Extraídos por regex sobre los 43 `.txt` del espejo y normalizados (`/{id}` por id de ejemplo/`#param`):
**90 rutas con host literal + 2 de comisión sin host = 92 menciones**, de las cuales al menos 3 son
duplicadas/typos de la propia doc (`/v1/cotent/get`, `/v1/propiedad/label/update`, `/v1/user/{id}` vs
`/v1/user/get/{id}`) → **≈89 endpoints lógicos documentados**. Método según la doc: `GET` en lecturas
(search/get/all/rangos — la guía no siempre antepone el verbo, se infiere por semántica);
`GET|POST` en add/update (nota repetida: «los parámetros pueden enviarse vía GET o vía POST»);
`POST` donde la doc lo indica expresamente («la solicitud solo puede enviarse vía POST»).

### Propiedades (núcleo, `properties.html`)

| Método | URI | Para qué |
|---|---|---|
| GET | `/v1/property/search` | Listado/búsqueda de propiedades (filtros documentados, paginación `skip`/`take`) |
| GET | `/v1/property/get/{id_property}` | Detalle de una propiedad |
| GET\|POST | `/v1/property/add` | Crear propiedad |
| GET\|POST | `/v1/property/update/{id_property}` | Modificar propiedad (admite `features[]`, `portals[]`) |
| POST | `/v1/property/upload-image/{id_property}` | Subir imagen |
| POST | `/v1/property/remove-image/{id_property}?id={id_image}` | Quitar imagen |
| GET | `/v1/property/highlighted` | Propiedades destacadas |
| GET | `/v1/property/owner/{id_property}` | Propietario/cliente dueño (ver §4) |
| GET | `/v1/property/clients/{id_property}` | Clientes asociados a la propiedad |
| GET | `/v1/property/social-sharing/{id_property}` | Compartir en redes (`twitter`, `facebook`) |
| GET | `/v1/property/make-pdf/{id_property}` | Generar PDF de la propiedad |
| GET | `/v1/property/price-range` | Rango de precios (facet de búsqueda) |
| GET | `/v1/property/area-range` | Rango de áreas (facet) |
| GET | `/v1/property-business-type/quantity` | Conteo por tipo de negocio (venta/renta/permuta, facet) |
| GET | `/v1/property-type/all` | Catálogo de tipos de propiedad (acepta `quantity=true` + filtros geo/`for_sale`) |
| GET | `/v1/property/energy-certificate/get/{id_property}` | Certificado energético |
| GET\|POST | `/v1/property/energy-certificate/update/{id_property}` | Actualizar certificado |
| GET | `/v1/property/get-commission/{id_property}` | Comisión (`commission_*`, `external_commission_*`, exclusividad) |
| POST | `/v1/property/update-commission/{id_property}` | Actualizar comisión |
| GET | `/v1/property/{id}/documents/all` | Documentos de la propiedad |
| POST | `/v1/property/{id}/documents/upload` | Subir documento |
| POST | `/v1/property/{id}/documents/{id_file}/delete` | Borrar documento |
| POST | `/v1/property/change-label/{id_property}` | Asignar etiqueta (`label`) |
| POST | `/v1/property/remove-label/{id_property}` | Quitar etiqueta |
| POST | `/v1/portal/send-property/{id_property}` | **Push a un portal aliado** (clave para §7) |
| GET | `/v1/gallery/all/{id_property}` | Galerías de imágenes de la propiedad |
| GET | `/v1/gallery/image/all/{id_gallery}` | Imágenes de una galería |
| GET\|POST | `/v1/gallery/image/update-data/{id_image}?id_property=` | Metadatos de imagen (posición, descripción/360) |
| GET | `/v1/feature/all` | Catálogo de características (internas/externas) |
| GET | `/v1/portal/all` | Portales aliados de la empresa |
| GET | `/v1/portal/property/{id_property}` | Portales activos de una propiedad |

### Etiquetas, ubicación, monedas

| Método | URI | Para qué |
|---|---|---|
| GET | `/v1/property/label/all` · `/v1/property/label/get/{id_label}` | Listar / obtener etiqueta |
| POST | `/v1/property/label/add` · update · `/v1/property/label/delete/{id_label}` | CRUD de etiquetas (doc escribe `/v1/propiedad/label/update/…`, typo) |
| GET | `/v1/location/all-countries` · `/v1/location/country/{id_country}` | Países (ejemplo canónico de *Primeros pasos*) |
| GET | `/v1/location/regions-from-country/{id}` · `/v1/location/region/{id}` | Regiones |
| GET | `/v1/location/cities-from-region/{id}` · `/v1/location/city/{id}` · `/v1/location/cities-with-property` | Ciudades |
| GET | `/v1/location/locations-from-city/{id}` · `/v1/location/location/{id}` | Localidades |
| GET | `/v1/location/zones-from-city/{id}` · `/v1/location/zones-from-location/{id}` · `/v1/location/zone/{id}` | Zonas |
| GET | `/v1/property/currency-all` | Monedas soportadas |

### Usuarios, clientes, agenda, contenido

| Método | URI | Para qué |
|---|---|---|
| GET | `/v1/user/all-users` · `/v1/user/get/{id_user}` (doc también `/v1/user/{id}`) | Usuarios de la empresa |
| GET | `/v1/client/search` · `/v1/client/get/{id_client}` · `/v1/client/properties/{id_client}` | Clientes y sus propiedades |
| GET\|POST | `/v1/client/add` · `/v1/client/update/{id_client}` | Alta/edición de cliente |
| POST | `/v1/client/{id_client}/add-property/{id_property}` · `update-property/…` · `remove-property/…` | Vincular cliente↔propiedad |
| GET | `/v1/client-type/all` · `/v1/client-origin/all` | Catálogos de cliente |
| GET\|POST* | `/v1/client/contact` · `/v1/client/offer` · `/v1/client/contact-friend` | Formularios de contacto/oferta/recomendación (*método no antepuesto en la doc) |
| GET | `/v1/management/tasks` · `/v1/management/get/{id_task}?date=` | Agenda/tareas |
| GET\|POST | `/v1/management/add` · `update/{id}?date=` | Alta/edición de tarea |
| POST | `/v1/management/delete/{id_task}?date=` | Borrar tarea |
| GET...POST | `/v1/banner/\|news/\|content/\|service/{search,get/{id},add,update/{id},delete/{id}}` | CRUD patrón idéntico ×4 (search/get = GET; add/update = GET\|POST; delete = POST). La doc de contenidos escribe `/v1/cotent/get/…` (typo) |
| GET | `/v1/vocabulary/all` | Vocabulario interno |

## 2. Modelo de autenticación (en 5 líneas)

1. Requiere plan **Pro o Enterprise**; soporte entrega `id_company` + `wasi_token` (formato `XXXX_XXXX_…`).
2. En **GET** van como query (`?id_company=…&wasi_token=…`); la doc recomienda enviarlos por **POST** body.
3. **HTTPS obligatorio**; sin credenciales válidas ninguna petición prospera.
4. Toda respuesta trae envoltorio `status: success|error`; si error, `code` + `message` (ej. `id_company or wasi_token is wrong`).
5. Errores: `0`=credenciales, `1`=permisos/plan (mensaje tipo *The company plan does not include the Wasi API…*), `2`=validación; hay cache de minutos en peticiones clave.

## 3. Campos de propiedad (de `fields/property.html`, espejo `fields__property.txt`)

| Campo | Tipo | Modif. | Oblig. | Significado |
|---|---|---:|---:|---|
| `id_property` | Number | No | No | Identificador único de la propiedad |
| `id_company` | Number | No | Sí | Empresa propietaria (propia o aliada) |
| `id_user` | Number | Sí | Sí | Usuario asociado (ver Usuarios) |
| `for_sale` / `for_rent` / `for_transfer` | Boolean | Sí | Sí* | Disponible para venta / renta / permuta (*al menos uno en `true`) |
| `id_property_type` | Number | Sí | No | Tipo de propiedad (ver §6) |
| `id_country`/`country_label`, `id_region`/`region_label`, `id_city`/`city_label` | Number/String | Sí/No | Sí | Geografía: id + etiqueta legible |
| `id_location`/`location_label`, `id_zone`/`zone`/`zone_label` | Number/String | Sí/No | No | Localidad y zona (si no hay `id_zone`, `zone` crea una nueva) |
| `id_currency` / `iso_currency` / `name_currency` | Number/String | Sí/No | No | Moneda: id, ISO-3, nombre |
| `title` · `address` | String | Sí | Sí / No | Título y dirección |
| `area`, `built_area`, `private_area` + `id_unit_*` + `unit_*_label` (×3) | Number | Sí/No | No | Ver §5 (terreno / construida / privada, c/u con unidad) |
| `maintenance_fee` + `id_currency_maintenance_fee` | Number | Sí | No | Cuota de administración y su moneda |
| `sale_price`/`sale_price_label`, `rent_price`/`rent_price_label` | Number | Sí/No | No | Precios crudo y formateado con símbolo (la doc tipa `*_label` como Number, probable errata) |
| `bedrooms` (0–29) · `bathrooms` (0–9) · `garages` (0–29) | Number | Sí | No | Habitaciones, baños, garajes |
| `half_bathrooms` | Number | Sí | No | `1` si tiene medio baño |
| `floor` | Number | Sí | No | Piso o nº de niveles (vacío o 1–60) |
| `stratum` | Number | Sí | No | Estrato social (Colombia) |
| `observations` · `comment` · `reference` | String | Sí | No | Observaciones, comentario interno, referencia interna |
| `video` | URL | Sí | No | Video YouTube/Vimeo |
| `id_property_condition`/`property_condition_label` | Number/String | Sí/No | Sí | Condición de la propiedad |
| `id_status_on_page`/`status_on_page_label` | Number/String | Sí/No | Sí | Estado web: 1 Activo, 2 Inactivo, 3 Destacado, 4 Eliminado (5 = filtro «Activo o Destacado») |
| `id_availability`/`availability_label` | Number/String | Sí/No | Sí | Disponibilidad: 1 Disponible, 2 Vendido, 3 Alquilado |
| `id_publish_on_map`/`publish_on_map_label`, `map`, `latitude`, `longitude` | Number/String | Sí/No | Sí/No | Publicación en Google Maps y coordenadas |
| `building_date` | Number | Sí | No | Año de construcción |
| `network_share` · `tv_share` | Boolean | Sí | No | Compartir en red inmobiliaria / publicación TV |
| `visits` | Number | No | No | Nº de visitas |
| `created_at` · `updated_at` | Date | No | No | Alta y modificación |
| `id_rents_type`/`rents_type_label` | Number/String | Sí/No | No | Tipo de renta |
| `zip_code` · `registration_number` | String | Sí | No | Código postal · matrícula/registro |
| `main_image` · `galleries` | Array | No | No | Imagen principal; galerías: cada foto `id?`, `url` sí, `description?` (`spherical`=360), `position?` |
| `features` | Array | Sí | No | Características `internal`/`external`: `id`, `nombre` (ES), `name` (EN, futuro), `own` |
| `portals` | Array | Sí | No | Portales de sincronización activos |
| `label` | String | Sí | No | Etiqueta personalizada (vacío si no tiene) |

### Áreas (`fields/areas.html`, espejo `fields__areas.txt`)

WASI guarda **tres** superficies, cada una con valor + unidad + etiqueta (9 campos):
`area` (terreno/superficie), `built_area` (construida), `private_area` (privada) —
ejemplo de la doc: 1000 m² de terreno, 100 m² construidos, 90 m² privados.
Unidades posibles (`id_unit_area`/`id_unit_built_area`): `1`=m² (`M2`), `2`=Cuadras (`Blocks`),
`3`=Hectáreas (`Hectares`), `4`=Varas (`Varas`).

## 4. Mapeo WASI → CCCBR

Evidencia local cruzada: payload Nuxt (`__NUXT_DATA__`, deserializado: objeto anuncio → `property` con **77 claves**)
en `work/marketplace/3464.html` y `5306.html`; ítem `smart-search` en `website/docs/labs/api-testing/newman/RESULTADOS.md`
(claves del anuncio: `id, brokerExternalId, visibility, property, status, createdDate, … isFeatured` — `property` anidado,
forma interna no detallada allí; en `related-*` el `property` de listado usa `descriptionExcerpt` en vez de `description`,
o sea DTO de listado ≠ DTO de detalle); `logs/category_getall.json` (59 categorías); catálogos Newman
(Category 59, Mode = `[{1,Venta},{2,Alquiler}]`, Amenity 9, Service 6).

Nota de muestra: **3464 y 5306 son el mismo inmueble físico publicado dos veces**
(mismo título/dirección/coordenadas/precio ₡385.000 y mismos hashes de foto), pero con
`id_Property` 3522 vs 5365, códigos `IMP-3522-26` vs `IMP-5365-26` y broker distinto —
o sea, en CCCBR cada publicación importada es un registro `IMP-*` propio.

| Campo WASI | ¿Equivalente CCCBR? | Nombre CCCBR | Evidencia |
|---|---|---|---|
| `id_property` | Ambiguo | `id_Property` (3522/5365) dentro de `code` `IMP-<id>-26` | Payload `property-code/id_Property`; **no existe** clave `externalPropertyId` entre las 77. Las fotos viven en `storage/imported/wasi/properties/<id_Property>/…`, lo que sugiere id ya reasignado por CCCBR — no verificable si coincide con el id WASI (Fase 2) |
| `id_company` | No directo | — (sin clave; lo más cercano: `brandId=1` HELCOR Real Estate) | Ausencia en las 77 claves de ambos payloads. `brandId` es marca CCCBR, no probado = empresa WASI |
| `id_user` | Probable | `brokerExternalId` (ad y property: 155 / 1101) + `userFullName`, `brokerPhone/Email/Photo` | Payload: mismo valor en anuncio y propiedad; el nombre «ExternalId» y el endpoint CCCBR `publication-import` (envía `brokerExternalId`) apuntan a id externo. No probado que sea el `id_user` WASI tal cual |
| `for_sale` / `for_rent` | Sí, colapsado | `typeOperation` (`Alquiler`) + `salePrice/rentPrice(NoFormatted)` | Payload: `rentPrice='₡385 000,00'`, `rentPriceNoFormatted=385000`, `salePrice=null`. WASI permite venta **y** renta a la vez; CCCBR guarda un solo `typeOperation` (Mode: solo Venta/Alquiler) → se pierde el dual |
| `for_transfer` | No | — | Mode CCCBR solo tiene 2 valores (Newman: 59/2 catálogos); sin equivalente a permuta |
| `id_property_type` | Sí, doble | crudo: `externalPropertyType=2`; traducido: `categoryId=23`, `propertyType='Apartamento'` | Payload 3464 y 5306. Ver §6 |
| `rent_price` / `sale_price` | Sí | `rentPrice`+`rentPriceNoFormatted` / `salePrice`+`salePriceNoFormatted`, `currency='CRC'` | Payload; `currency` string ISO ≈ `iso_currency` WASI (sin `id_currency` numérico) |
| `bedrooms`/`bathrooms`/`garages` | Sí | Mismo nombre, pero **string** (`'1'`) | Payload WASI los tipa Number (rangos 0–29/0–9/0–29); CCCBR los expone como texto |
| `area` / `built_area` | Sí, sin unidad | `landArea` / `constructionArea` (string `'48'`) | Payload + web: «Área terreno 48 m²», «Construcción 48 m²». Ver §5 |
| `private_area` (+ unidades `id_unit_*`, `unit_*_label`) | **No** | — | Sin `privateArea` ni campos de unidad en las 77 claves: CCCBR asume m² y no expone el área privada |
| `main_image` / `galleries[].{url,position,description}` | Parcial | `featuredImageUrl` + `photos[]` (URLs planas) | Payload: URLs reescritas a `cccbr-prod-api…/storage/imported/wasi/properties/<id>/<hash>.jpeg`. Se pierden `position`, `description=360` y el id de galería/foto WASI |
| `features{internal,external}` | No concluyente | `services[]`, `amenities[]` (vacíos en ambos ejemplos) | Payload: `[]`/`[]`. Catálogos CCCBR propios: Amenity 9, Service 6 (Newman). Con muestras vacías no hay mapeo observable |
| `owner` (vía `GET /v1/property/owner/{id}`: `id_client`, nombre, contacto…) | No | — (el broker visible es el agente, no el dueño) | Sin clave owner en CCCBR: el propietario (`id_client` WASI) no se expone — coherente con no filtrar PII del dueño |
| `id_status_on_page` / `id_availability` | Sí, crudo+etiqueta | `externalStatusOnPage=1`/`…Label='Activo'`; `externalAvailability=1`/`…Label='Disponible'` | Coincide **exacto** con las tablas WASI de estados/disponibilidad (1=Activo, 1=Disponible): CCCBR conserva el código fuente y su etiqueta |
| `id_property_condition` | Sí (propio) | `propertyConditionId=2`, `propertyCondition='Usado'` | Payload; tabla de equivalencia de códigos no contrastada en esta muestra |
| Geografía `id_country/region/city/location/zone` + `*_label` | Solo etiquetas | `province`/`county='Heredia'`, `district=null`, `zone='Lagunilla'`, `address_Description` | Payload: nombres legibles, sin ids numéricos WASI. ≈ `*_label` WASI |
| `latitude`/`longitude`/`map` | Sí | `latitude`, `longitude`, `google_Maps='lat,lon'` (strings) | Payload; tipos string en ambos sistemas |
| `title` / `observations` / `video` | Sí | `title`, `description` (HTML con precio y «Mide: 48 m²»), `videoUrl=null` | Payload; `description` CCCBR embebe texto que en WASI iría repartido |
| `created_at`/`updated_at` | Parcial | `createdDate`/`updatedDate` texto localizado en detalle; `externalSyncedAt` ISO (`2026-12-12T16:31:19.776Z`) | Payload: fechas de detalle en español («24 de noviembre de 2026»); listados usan ISO (`publishedDateIso`). `externalSyncedAt` es metadato de sincronización CCCBR, no dato WASI |
| `label` | Probable | `label=null` | Payload: clave presente y vacía ≈ «string vacío si no tiene» de WASI |
| `floor` / `building_date` / `half_bathrooms` / `stratum` / `maintenance_fee` / `portals` / comisión | No / parcial | `floors='0'`, `constructionYear=null`; el resto ausente | Sin claves en las 77. `stratum` es de Colombia (no aplica CR); comisión y portales son conceptos internos WASI no expuestos por CCCBR |

## 5. Foco: áreas

- **WASI mide tres cosas**: terreno (`area`), construcción (`built_area`) y privada (`private_area`),
  cada una con unidad propia (m², cuadras, hectáreas o varas).
- **CCCBR muestra dos**: `landArea` → «Área terreno» y `constructionArea` → «Construcción» en la web,
  siempre con sufijo `m²` y sin unidad declarada en el payload.
- **Muestra actual no discrimina**: en el apartamento de Torres Bambú ambos valores son 48 (y la descripción
  dice «Mide: 48 m²»), así que no se puede saber si CCCBR copió `built_area` a ambos campos o si WASI
  traía ambos en 48. Solo un lote/finca con terreno ≠ construcción lo resuelve (Fase 2).
- **`private_area` no tiene dónde ir**: ninguna de las 77 claves la expone; si el backend la guarda,
  el DTO web la descarta. Las unidades tampoco se preservan (un terreno en hectáreas/varas se mostraría como m²).

## 6. Foco: tipos de propiedad (WASI 31 vs CCCBR 59)

- **WASI**: endpoint `GET /v1/property-type/all` + tabla `fields/property-types.html` con **31 tipos**
  (ids 1–32, falta el 9): Casa, Apartamento, Local comercial, Oficina, Lote/Terreno, Finca, Bodega, Chalet,
  Casa de Campo, Hoteles, Aparta-Estudio, Consultorio, Edificio, Lote de Playa, Hostal, Condominio, Duplex,
  Ático, Bungalow, Galpón Industrial, Casa de Playa, Piso, Garaje, Cortijo, Cabañas, Isla, Nave Industrial,
  Campos/Chacras/Quintas, Terreno…
- **CCCBR**: `GET /Category/get-all` = **59 categorías** con `id_Category` **23–91 dispersos**
  (faltan 42, 44, 54–60, 62…), p. ej. `23=Apartamento`, `24=Casa Independiente`, `29=Local Comercial`.
- **Cruce por nombre exacto: solo 15 de 31 coinciden** (Apartamento, Local comercial, Oficina, Lote Comercial,
  Finca, Bodega, Finca-Hoteles, Consultorio, Edificio, Hostal, Condominio, Casa de Playa, Cortijo, Cabañas, Isla)
  y **con ids distintos en todos los casos** (WASI 2=Apartamento → CCCBR 23). Casos límite: WASI 1=Casa no existe
  tal cual en CCCBR (se desglosa en Casa Independiente 24, Casa en Condominio 27, Casa en Residencial 34,
  Casa de Lujo 69…); Terreno/Hoteles/Nave Industrial solo tienen equivalentes aproximados
  (Lote en Residencial 25, Hotel 40, Bodega Industrial (Nave) 32). Hay incluso una categoría con nombre
  snake_case legacy: `lote_residencial_/_comercial` (id 72).
- **Conclusión**: las 59 **no salen tal cual de `property-type/all`** (eso daría 31 tipos con ids 1–32).
  CCCBR guarda el tipo WASI crudo (`externalPropertyType` + etiqueta) y lo **traduce por nombre/tabla propia**
  a su taxonomía expandida (`categoryId`). Colisión de espacios de ids: WASI 23 = Galpón Industrial,
  CCCBR 23 = Apartamento → los ids solo tienen sentido prefijados por fuente.
- **Falta** la tabla exacta 31→59: se puede construir empíricamente cruzando
  `externalPropertyType → categoryId` en muchas fichas CCCBR (Fase 2).

## 7. Implicación para pull-vs-push (finding 14) y evidencia faltante

Finding 14 (`docs/arquitectura.md`): la app no habla con WASI (0 strings); la ingesta sería servidor-a-servidor,
pull (`property/search|get`) **o** push como portal aliado (`portal/send-property`), inferido y no observado en vivo.

**Lo que este crawl + payloads aportan:**

- **A favor del pull**: CCCBR conserva códigos WASI crudos con etiqueta (`externalPropertyType/StatusOnPage/Availability`)
  y un `externalSyncedAt` por registro — patrón típico de un sincronizador que descarga y guarda el código fuente;
  las fotos se **copian** a storage CCCBR (`imported/wasi/properties/…`, mismos hashes en los duplicados);
  `importSource='WASI'` con `isWasiAlly=False` en ambas fichas sugiere ingesta con credenciales propias
  (`id_company`+`wasi_token` de la agencia), no la red de aliados de WASI; y el endpoint CCCBR
  `PropertyAd/publication-import` (el cliente envía `brokerExternalId`, sin credenciales) encaja con
  «disparar la descarga en el servidor».
- **Contra el push como portal**: en el DTO CCCBR no hay concepto de portal WASI (sin `portals`, sin `network_share`),
  y la doc WASI describe `portals[]`/`send-property` como envío *desde* WASI hacia portales — si CCCBR fuera
  portal aliado veríamos normalmente otra huella (p. ej. `isWasiAlly=true`).
- **Veredicto**: la evidencia **inclina pull server-to-server** (descarga programática o disparada por
  `publication-import`), sin descartar push. Sigue sin estar observado en vivo: ningún payload dice
  *quién inició* la transferencia.

**Evidencia que falta (Fase 2):**

1. Una muestra real de la API WASI (requiere credenciales Pro/Enterprise) de una propiedad cuyo `IMP-*` se conozca:
   resuelve si `id_Property` = `id_property` WASI, qué traen `private_area`/unidades/`owner`/`features` y
   si `brokerExternalId` = `id_user`.
2. Fichas CCCBR con terreno ≠ construcción, venta+renta simultáneas y `for_transfer`, para cerrar áreas y operación.
3. Censo CCCBR por categoría extrayendo pares `externalPropertyType → categoryId` (tabla 31→59 completa).
4. Correlación temporal `externalSyncedAt` vs requests a `publication-import` (logs del backend o del endpoint).
5. Ejemplos no vacíos de `services`/`amenities` para mapear `features{internal,external}` ↔ catálogos Amenity/Service.
6. Confirmar en los schemas del backend CCCBR si existen campos no expuestos por la web (`privateArea`, `id_company`, owner).

## Divergencias/resumen

- Duplicados: el mismo inmueble existe como `IMP-3522-26` (broker 155) e `IMP-5365-26` (broker 1101).
- Pérdidas de la traducción WASI→CCCBR: `private_area` y unidades, `for_transfer` y el dual venta+renta,
  posición/descripción-360 de fotos, ids geográficos, `owner`, comisión y portales (conceptos no expuestos).
- Tipos: doble representación (crudo `external*` + traducido `categoryId`) con taxonomía propia de 59.
- Erratas de la doc WASI: `/v1/cotent/get`, `/v1/propiedad/label/update`, `sale_price_label` tipado Number;
  tablas de referencia (`areas`, `property-types`) fechadas 2020 frente a `property` actualizada en 2026.
