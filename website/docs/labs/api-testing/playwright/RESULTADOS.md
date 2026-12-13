# RESULTADOS — Playwright API testing (dogfood)

- **Packet:** `website/docs/labs/api-testing/packets/playwright.md` (Worker A)
- **Target:** `https://cccbr-prod-api.azurewebsites.net/api` (server declarado en `website/openapi.json`)
- **Método:** Playwright `APIRequestContext` vía `request.newContext()` de `playwright-core@1.66.0`, sin browsers, solo GET de lectura, sin credenciales ni header `Authorization`.
- **Script:** `api-check.mjs` (en esta carpeta) · **Corrida:** `node api-check.mjs` → salida completa en `salida.txt`, evidencia estructurada en `results.json`.
- **Corrida final:** 2026-12-13T21:19:49.919Z → 2026-12-13T21:19:51.632Z · Node v24.24.0 · **exit code 0**.
- **Totales:** 13 aserciones (10 checks numerados; el #2 se desglosa en 4 catálogos) → **13 PASS / 0 FAIL**.

## Tabla check → esperado vs real

| # | Check | Esperado (packet / spec) | Real (status + valores clave) | Veredicto |
|---|-------|--------------------------|-------------------------------|-----------|
| 1 | `GET /Category/get-all` | 200, array len 59, contiene `{id_Category:23, name:Apartamento}` | 200, array len **59**; ítem 23 = `{"id_Category":23,"name":"Apartamento","isActive":true}` (es además el primer ítem) | **PASS** |
| 2a | `GET /Amenity/get-all` | 200, array len 9 | 200, array len **9**; nombres: Cine, Coworking, Fogata, Gimnasio, Piscina, Ranchos, Sala de estimulación temprana, Sala de juegos, Terraza. Ej.: `{"id":5,"name":"Cine","isActive":true}` | **PASS** |
| 2b | `GET /LandUse/get-all` | 200, array len 18 | 200, array len **18**; ej.: `{"id":18,"name":"Agrícola","isActive":true}` | **PASS** |
| 2c | `GET /Service/get-all` | 200, array len 6 | 200, array len **6**; ej.: `{"id":7,"name":"Agua por Pozo Perforado","isActive":true}` | **PASS** |
| 2d | `GET /PropertyStatus/get-all` | 200, array len 6 | 200, array len **6**; nombres: Alquiler, Amoblado Full (100%), Inmueble Nuevo, Inmueble Usado, Semi amoblado, Sin amoblar | **PASS** |
| 3 | `GET /Mode/get-all` | contiene Venta y Alquiler | 200, array len 2: `[{"id_Mode":1,"description":"Venta"},{"id_Mode":2,"description":"Alquiler"}]` | **PASS** |
| 4 | `GET /exchange-rate/current` | 200, `buyRate`/`sellRate` numéricos > 0 | 200: `{"id":74,"date":"2026-12-13","buyRate":439.93,"sellRate":445.67,"createdAt":"2026-12-13T06:00:02.216Z"}` | **PASS** |
| 5 | `GET /location/provinces` | 200, 7 provincias, una Heredia con cantones no vacío | 200, array len **7**: San José, Alajuela, Cartago, Heredia, Guanacaste, Puntarenas, Limón. Heredia: claves `name,cantons`, **10 cantones**; primer cantón `{"name":"Heredia","districts":["Heredia","Mercedes","San Francisco","Ulloa","Varablanca"]}` | **PASS** |
| 6 | `GET /PropertyAd/catalog-counts` (sin params) | 200, claves `all/featured/new/promotion` numéricas | 200: `{"all":5897,"featured":10,"new":2385,"promotion":11}` | **PASS** |
| 7 | `GET /PropertyAd/active/categories?brandIds=1&province=Heredia&typeOperation=Alquiler` | 200, `counts["23"]` presente ≥ 1 | 200: `{"total":107,"counts":{"23":11,"24":13,"29":53,"71":1,"74":1,"76":8,"77":20}}` → `counts["23"]` = **11** (7 claves) | **PASS** |
| 8 | `GET /PropertyAd/smart-search?page=1&pageSize=15&sortBy=price-low&typeOperation=Alquiler&categoryIds=23&brandIds=1&province=Heredia` | 200; registrar claves top-level e ítems (descubrimiento de forma) | 200. Claves top-level: `items, totalCount, currentPage, pageSize, totalPages, hasZoneResults, locationName, fallback, alsoLike`. `items` = **11** ítems; `totalCount=11, currentPage=1, pageSize=15, totalPages=1, hasZoneResults=true, locationName="Heredia", fallback=null`; `alsoLike` = objeto con claves `items,totalCount` y `alsoLike.items` = 8 ítems. Claves del primer ítem de `items`: `id,brokerExternalId,visibility,property,status,createdDate,updatedDate,expirationDate,reactivatedDate,publishedDateIso,expirationDateIso,isExpired,isDeleted,canBeReactivated,expiredDate,permanentDeletionDate,deletedDate,deletionReason,daysRemaining,isFeatured` (primer ítem: `id=461`, `property.id_Property=468`, `property.code="IMP-468-26"`) | **PASS** |
| 9 | `GET /brokers/me` sin token | 401 o 403 (FAIL si 200) | **401**: `{"message":"Unauthorized","statusCode":401}` | **PASS** |
| 10 | `GET /ruta-no-existe-dogfood` | 404 con forma `{message, statusCode}` | **404**: `{"message":"Cannot GET /api/ruta-no-existe-dogfood","error":"Not Found","statusCode":404}` | **PASS** |

## Conteos observados (resumen)

- Catálogos: Category **59** · Amenity **9** · LandUse **18** · Service **6** · PropertyStatus **6** · Mode **2** · Provincias **7** (Heredia: 10 cantones).
- `catalog-counts`: all=**5897**, featured=**10**, new=**2385**, promotion=**11** (sin params).
- `active/categories` (brandIds=1, Heredia, Alquiler): total=**107**, 7 categorías, `counts["23"]=11`.
- `smart-search` (mismos filtros + categoryIds=23, pageSize=15): `items`=**11** (= totalCount; por eso menos que pageSize), `alsoLike.items`=**8**.
- `exchange-rate/current`: buyRate=**439.93**, sellRate=**445.67** (id 74, date 2026-12-13).

## Divergencias con `website/openapi.json`

1. **`smart-search` — forma real ahora conocida (spec incompleta, no contradictoria).** El spec declara `200` como objeto con `additionalProperties: true` y aclara "forma exacta por confirmar Fase 2". La forma real es la detallada en la fila #8: paginación `items/totalCount/currentPage/pageSize/totalPages` más `hasZoneResults`, `locationName`, `fallback` y `alsoLike{items,totalCount}`. No es un FAIL: es descubrimiento que el spec dejaba abierto.
2. **`/brokers/me` — falta el 401 en el spec.** La operación documenta solo 200/400/404 (con `security: BearerAuth`). Sin token el server responde **401** `{"message":"Unauthorized","statusCode":401}`, que no está documentado. Además, este body de error **no** incluye el campo `error` que sí trae `ErrorResp` (`message/error/statusCode`) y que el 404 real (#10) sí cumple; o sea, la forma de error 401 difiere de `ErrorResp`.
3. **Sin divergencias en el resto.** Coinciden con sus schemas: `Category{id_Category,name,isActive}`, `NamedCatalog{id,name,isActive}` (ids no correlativos, p. ej. Amenity arranca en id 5 — compatible con el schema), `Mode{id_Mode,description}` con enum Venta/Alquiler, `ExchangeRate{id,date,buyRate,sellRate,createdAt}`, `Province{name,cantons[{name,districts[string]}]}`, `CatalogCounts{all,featured,new,promotion}`, `ActiveCategories{total,counts}` — incluso `counts["23"]=11`, `"24":13`, `"29":53` reproducen el `example` del schema para estos filtros — y `ErrorResp` en el 404 (su ejemplo `"Cannot GET /api/docs"` calza con el `"Cannot GET /api/ruta-no-existe-dogfood"` real).

## Nota metodológica (pitfall de cliente, no divergencia del server)

En la primera corrida, pasar paths con `/` inicial (`/Category/get-all`) contra un `baseURL` terminado en `/api` hizo que Playwright resolviera contra el origen y descartara el segmento `/api` → todo 404 con mensajes tipo `Cannot GET /Category/get-all` (sin `/api`). Se corrigió usando `baseURL` con `/` final y paths relativos (ver `api-check.mjs`); la corrida final —la reportada arriba— confirma el prefijo correcto porque hasta el 404 expone `Cannot GET /api/ruta-no-existe-dogfood`.

## Cómo reproducir

```sh
export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"
cd website/docs/labs/api-testing/playwright
npm install   # instala playwright-core desde package.json (sin browsers)
node api-check.mjs   # exit != 0 si algun check FAIL; escribe results.json
```

Archivos de esta carpeta: `package.json`, `package-lock.json`, `api-check.mjs`, `salida.txt` (salida de la corrida final), `results.json` (evidencia estructurada), `RESULTADOS.md` (este archivo). No se tocó ningún archivo fuera de `website/docs/labs/api-testing/playwright/`.
