# RESULTADOS — Newman + Postman collection (dogfood)

- **Packet:** `website/docs/labs/api-testing/packets/newman.md` (Worker B)
- **Base URL:** `https://cccbr-prod-api.azurewebsites.net/api` (environment `cccbr.postman_environment.json`, sin secrets)
- **Alcance respetado:** solo GET de lectura listados en el packet, sin credenciales; archivos creados/modificados solo bajo `website/docs/labs/api-testing/newman/`.
- **Versiones:** Node `v24.24.0` (`$HOME/.nvm/versions/node/v24.24.0/bin`), `newman 6.2.3`, `newman-reporter-htmlextra 1.23.1` (instalados localmente en esta carpeta).
- **Colección:** `cccbr-public.postman_collection.json` (Postman v2.1, 3 carpetas, 15 requests GET).

## Ejecución

```sh
export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"
npx newman run cccbr-public.postman_collection.json -e cccbr.postman_environment.json \
  --reporters cli,htmlextra --reporter-htmlextra-export report.html
```

Salida de consola guardada en `newman-run.log`; reporte HTML en `report.html` (426702 bytes).
Exit code de Newman: **0**. Duración total: 2.1s; datos recibidos: 99.98kB (approx);
tiempo promedio de respuesta: 130ms [min: 80ms, max: 392ms, s.d.: 94ms].

## Conteos de assertions (Newman)

| Métrica | Ejecutados | Fallidos |
|---|---:|---:|
| iterations | 1 | 0 |
| requests | 15 | 0 |
| test-scripts | 15 | 0 |
| prerequest-scripts | 0 | 0 |
| **assertions** | **29** | **0** |

Resumen: **29 assertions pass / 0 fail** (29 marcas `✓` y 0 `✗` en `newman-run.log`).
Distribución: 12 requests públicos con `200 OK` + 3 de auth con `401 Unauthorized`.

## Tabla request → esperado vs real (status)

| # | Request | Esperado (packet) | Real | Valor observado registrado en el test |
|---|---|---|---|---|
| 1 | `GET /Category/get-all` | 200, array, existe id 23 | **200** ✓ | count=59; `found23=true`; claves `["id_Category","name","isActive"]`; `id_Category 23 = "Apartamento"` |
| 2 | `GET /Amenity/get-all` | 200, forma básica (array) | **200** ✓ | count=9; claves `["id","name","isActive"]` |
| 3 | `GET /LandUse/get-all` | 200, forma básica (array) | **200** ✓ | count=18; claves `["id","name","isActive"]` |
| 4 | `GET /Mode/get-all` | 200, contiene `Alquiler` | **200** ✓ | count=2; body `[{"id_Mode":1,"description":"Venta"},{"id_Mode":2,"description":"Alquiler"}]` |
| 5 | `GET /Service/get-all` | 200, forma básica (array) | **200** ✓ | count=6; claves `["id","name","isActive"]` |
| 6 | `GET /PropertyStatus/get-all` | 200, forma básica (array) | **200** ✓ | count=6; claves `["id","name","isActive"]` |
| 7 | `GET /exchange-rate/current` | 200, `buyRate`/`sellRate` numéricos | **200** ✓ | topKeys `["id","date","buyRate","sellRate","createdAt"]`; `buyRate=439.93`, `sellRate=445.67`, `id=74`, `date="2026-12-13"` |
| 8 | `GET /location/provinces` | 200, 7 provincias | **200** ✓ | array, count=7; nombres `["San José","Alajuela","Cartago","Heredia","Guanacaste","Puntarenas","Limón"]` |
| 9 | `GET /PropertyAd/catalog-counts` | 200 + claves | **200** ✓ | topKeys `["all","featured","new","promotion"]`; body `{"all":5897,"featured":10,"new":2385,"promotion":11}` |
| 10 | `GET /PropertyAd/active/categories?brandIds=1&province=Heredia&typeOperation=Alquiler` | 200, `counts["23"] ≥ 1` | **200** ✓ | **`counts["23"]=11`**; `total=107`; `counts={"23":11,"24":13,"29":53,"71":1,"74":1,"76":8,"77":20}` |
| 11 | `GET /PropertyAd/smart-search?page=1&pageSize=15&sortBy=price-low&typeOperation=Alquiler&categoryIds=23&brandIds=1&province=Heredia` | 200; registrar claves top-level e items | **200** ✓ | topKeys `["items","totalCount","currentPage","pageSize","totalPages","hasZoneResults","locationName","fallback","alsoLike"]`; `itemsCount=11` (pese a `pageSize=15` pedido); tipos `items=array[11]`, `totalCount/currentPage/pageSize/totalPages=number`, `hasZoneResults=boolean`, `locationName=string`, `fallback=object`, `alsoLike=object`. Claves del primer item: `["id","brokerExternalId","visibility","property","status","createdDate","updatedDate","expirationDate","reactivatedDate","publishedDateIso","expirationDateIso","isExpired","isDeleted","canBeReactivated","expiredDate","permanentDeletionDate","deletedDate","deletionReason","daysRemaining","isFeatured"]` |
| 12 | `GET /brands/public?page=1&pageSize=100` | 200 + claves | **200** ✓ | topKeys `["items","total","page","pageSize"]`; `itemsCount=4` (pese a `pageSize=100`); tipos `items=array[4]`, `total/page/pageSize=number`; primer item `id=1`, `name="HELCOR Real Estate"` |
| 13 | `GET /brokers/me` | 401/403 (FAIL si 200) | **401** ✓ | body `{"message":"Unauthorized","statusCode":401}` |
| 14 | `GET /users/me` | 401/403 (FAIL si 200) | **401** ✓ | body `{"message":"Unauthorized","statusCode":401}` |
| 15 | `GET /crm/deals` | 401/403 (FAIL si 200) | **401** ✓ | body `{"message":"Unauthorized","statusCode":401}` |

## Divergencias con `website/openapi.json`

1. **`PropertyAd/smart-search` — forma real concretada (hueco del OpenAPI).** El OpenAPI lo declara como `{"type":"object","additionalProperties":true,"description":"Listado paginado de anuncios (forma exacta por confirmar Fase 2)"}`. La forma real observada es: `items` (array), `totalCount`, `currentPage`, `pageSize`, `totalPages`, `hasZoneResults`, `locationName`, `fallback` (objeto, no array), `alsoLike` (objeto, no array). En esta corrida `items` trae 11 elementos aunque se pidió `pageSize=15`. La estructura interna de `fallback`/`alsoLike` no quedó detallada en el log (solo su tipo `object`).
2. **`brands/public` — forma real concretada (hueco del OpenAPI) + inconsistencia de nombres.** El OpenAPI lo declara genérico (`additionalProperties:true`, sin propiedades). La forma real es `{"items":[...],"total":N,"page":N,"pageSize":N}` con `items=4` pese a `pageSize=100`. Además usa `total` donde `smart-search` usa `totalCount` + `totalPages`: dos convenciones de paginación distintas en la misma API.
3. **Sin divergencia en catálogos públicos:** los conteos reales coinciden con los summaries del OpenAPI — Category 59, Amenity 9, LandUse 18, Service 6, PropertyStatus 6 — y las claves coinciden con los schemas (`NamedCatalog: id/name/isActive`; `Category: id_Category/name/isActive`, o sea el id 23 vive en `id_Category`, no en `id`; `Mode: id_Mode/description` con enum `Venta`/`Alquiler`).
4. **Sin divergencia en `exchange-rate/current`, `location/provinces`, `PropertyAd/catalog-counts` ni `PropertyAd/active/categories`:** `ExchangeRate` trae exactamente `id/date/buyRate/sellRate/createdAt`; `location/provinces` es un array de 7 provincias; `CatalogCounts` trae exactamente `all/featured/new/promotion`; `ActiveCategories` trae `total` + `counts`, y `counts["23"]=11` coincide con el ejemplo documentado en el OpenAPI (`{"23":11,"24":13,"29":53}`) — el valor real agrega además `71/74/76/77` y `total=107`.
5. **Auth requerida — sin divergencia:** `/brokers/me`, `/users/me` y `/crm/deals` responden `401 {"message":"Unauthorized","statusCode":401}` sin credenciales, consistente con `security: BearerAuth` del OpenAPI; ningún endpoint filtró un 200. Los schemas 200 de esos endpoints no son verificables sin credenciales (fuera de alcance del packet).

## Errores de ejecución (literales)

- Newman terminó con exit code **0**, 0 requests fallidos y 0 assertions fallidas: no hubo errores de ejecución en la corrida.
- Único warning literal al inicio de `newman-run.log` (de Node/Newman, sin impacto en los resultados):
  ```
  (node:107862) [DEP0176] DeprecationWarning: fs.F_OK is deprecated, use fs.constants.F_OK instead
  (Use `node --trace-deprecation ...` to show where the warning was created)
  ```
- Nota de instalación (no presente en `newman-run.log`): `npm install` completó con warnings de paquetes deprecados (`har-validator`, `uuid` ×3, `@faker-js/faker`) y reportó `21 vulnerabilities (7 moderate, 13 high, 1 critical)` sobre el árbol de dependencias de desarrollo.

## Entregables en esta carpeta

- `cccbr-public.postman_collection.json` — colección v2.1 (15 GET, 3 carpetas).
- `cccbr.postman_environment.json` — environment con `baseUrl` (sin secrets).
- `report.html` — reporte generado con `newman-reporter-htmlextra`.
- `newman-run.log` — salida de consola completa de la corrida.
- `RESULTADOS.md` — este archivo.
- `package.json` / `package-lock.json` / `node_modules/` — instalación local de `newman` y `newman-reporter-htmlextra`.
