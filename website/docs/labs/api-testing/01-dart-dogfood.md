# RESULTADOS — Worker C: Dart `test_api` + Dio (dogfood)

- **Packet:** `website/docs/labs/api-testing/packets/01-dart-test-api.md`
- **Ámbito:** solo archivos bajo `website/docs/labs/api-testing/dart/`; solo GET públicos/de lectura, sin credenciales, sin POST/escrituras.
- **Fecha de ejecución:** 2026-12-13
- **Base URL:** `https://cccbr-prod-api.azurewebsites.net/api`
- **SDK / deps resueltas (`dart pub get`):** Dart SDK 3.13.4 (`~/flutter/bin/dart`); `dio` 5.11.1 (directa), `test` 1.34.0 (dev; re-exporta `test_api` 0.7.16)

## Ejecución

```bash
export PATH="$HOME/flutter/bin:$PATH"
dart pub get
dart analyze        # -> "No issues found!" (ver analyze.log)
dart test --reporter expanded > dart-test.log 2>&1   # exit 0; log completo en dart-test.log
```

`--reporter expanded` es solo el formato de salida de `dart test`, usado para que los `print()` de descubrimiento queden en `dart-test.log`. **Resultado: 7 tests — 7 PASS, 0 FAIL** (`00:01 +7: All tests passed!`).

## Tabla test → esperado vs real

| # | Check (`test/api_dogfood_test.dart`) | Esperado (packet / `website/openapi.json`) | Real observado | Veredicto |
|---|---|---|---|---|
| 1 | `GET /Category/get-all` | 200, lista de 59, `CategoryOption.fromJson` (`id_Category`/`name`/`isActive`), Apartamento con id 23 | 200 `List<dynamic>`, `length=59`; primera/única con id 23: `CategoryOption(id_Category: 23, name: Apartamento, isActive: true)`; 59/59 mapeadas sin error de tipos | **PASS** |
| 2 | `GET /Mode/get-all` | 200, descripciones contienen `Venta` y `Alquiler` | 200 `[{"id_Mode":1,"description":"Venta"},{"id_Mode":2,"description":"Alquiler"}]` (claves item0: `id_Mode`, `description`) | **PASS** |
| 3 | `GET /exchange-rate/current` | 200, `buyRate`/`sellRate` > 0 | 200 `{"id":74,"date":"2026-12-13","buyRate":439.93,"sellRate":445.67,"createdAt":"2026-12-13T06:00:02.216Z"}` → buy 439.93 > 0, sell 445.67 > 0 (valores puntuales del día; el test solo verifica `> 0`) | **PASS** |
| 4 | `GET /PropertyAd/active/categories?brandIds=1&province=Heredia&typeOperation=Alquiler` | 200, `counts["23"]` presente ≥ 1 | 200 `{"total":107,"counts":{"23":11,"24":13,"29":53,"71":1,"74":1,"76":8,"77":20}}` → `counts["23"]=11`, `total=107` | **PASS** |
| 5 | `GET /PropertyAd/smart-search?page=1&pageSize=15&sortBy=price-low&typeOperation=Alquiler&categoryIds=23&brandIds=1&province=Heredia` | 200; registrar claves top-level y cantidad de items (descubrimiento, no asumir esquema) | 200 `Map` con claves `[items, totalCount, currentPage, pageSize, totalPages, hasZoneResults, locationName, fallback, alsoLike]`; `items` **len=11**, `totalCount=11`, `currentPage=1`, `pageSize=15`, `totalPages=1`, `hasZoneResults=true`, `locationName="Heredia"`, `fallback=null`, `alsoLike: Map[items, totalCount]`; item0 claves: `[id, brokerExternalId, visibility, property, status, createdDate, updatedDate, expirationDate, reactivatedDate, publishedDateIso, expirationDateIso, isExpired, isDeleted, canBeReactivated, expiredDate, permanentDeletionDate, deletedDate, deletionReason, daysRemaining, isFeatured]` | **PASS** (discovery) |
| 6 | `GET /brokers/me` sin token | `DioException` 401 o 403; si 200 → FAIL de seguridad | `DioException` `type=DioExceptionType.badResponse`, status **401**, body `{"message":"Unauthorized","statusCode":401}`; no hubo respuesta 200 | **PASS** (sin FAIL de seguridad) |
| 7 | `GET /ruta-no-existe-dogfood` | 404 con body `{message, statusCode}` | `DioExceptionType.badResponse`, status **404**, body real `{"message":"Cannot GET /api/ruta-no-existe-dogfood","error":"Not Found","statusCode":404}` (claves: `message`, `error`, `statusCode`) | **PASS** |

Detalle completo (salidas `[1]`…`[7]`) en `dart-test.log`.

## Divergencias con `website/openapi.json`

**Ninguna divergencia bloqueante en status ni en campos de los 7 checks:** coinciden `Category` (59, id 23=Apartamento), `Mode` (`id_Mode`/`description` = Venta/Alquiler), `ExchangeRate` (`id`/`date`/`buyRate`/`sellRate`/`createdAt`), `ActiveCategories` (`total`/`counts`, con `counts["23"]=11` igual al ejemplo del schema para este contexto) y `ErrorResp` (`message`/`error`/`statusCode`).

Matices / huecos menores de la spec reconstruida (no fallan ningún test):

1. **`/PropertyAd/smart-search` — spec abierta vs forma real precisa:** `openapi.json` declara `additionalProperties: true` ("forma exacta por confirmar Fase 2"). La forma real descubierta es el objeto paginado de la fila 5 (`items`/`totalCount`/`currentPage`/`pageSize`/`totalPages`/`hasZoneResults`/`locationName`/`fallback`/`alsoLike`). Es una *precisión* pendiente de volcar a la spec, no una contradicción.
2. **`/brokers/me` — 401 real no documentado:** la operación declara `security: BearerAuth` pero solo documenta respuestas 200/400/404. El 401 real (`{"message":"Unauthorized","statusCode":401}`) es el comportamiento correcto sin token; la spec debería agregar la respuesta 401.
3. **404 con `error`:** el body real incluye `"error":"Not Found"` además de `message`/`statusCode`. No es divergencia: `ErrorResp` en `openapi.json` ya incluye los tres campos; el packet abrevió el body como `{message, statusCode}`.

## Parecido del cliente de prueba con el de la app

- **Igual familia/transporte que la app:** una única instancia `Dio` compartida creada en `setUpAll` con `Dio(BaseOptions(baseUrl: …, headers: {'Accept': 'application/json'}))`, llamada con `dio.get(...)` + `queryParameters`, decodificación JSON automática y `validateStatus` por defecto (los no-2xx lanzan `DioException.badResponse` con `e.response.statusCode`/body, igual que le llegaría a la app). No se usó `dart:io HttpClient` directo: en la VM de Dart pura, Dio usa por debajo su adapter basado en `HttpClient` (`IOHttpClientAdapter`), es decir el mismo stack de transporte/TLS que usa Dio en Flutter, pero pasando por la misma capa Dio de query-encoding, transformadores y manejo de errores.
- **Diferencias respecto de la app** (según los `x-codeSamples` de `openapi.json`, que describen `core/network/dio_client.dart` con interceptores de `Authorization` + `X-CCCBR-Client/Session/Visitor`): este cliente **no** tiene interceptor de auth/token, ni headers `X-CCCBR-*`, ni refresh de sesión, ni interceptores de logging/retry de la app, y agrega timeouts explícitos (connect/send 15 s, receive 60 s). Por lo tanto prueba con la misma confianza de transporte Dio que la APK los endpoints públicos y el rechazo sin token, pero **no** reproduce el comportamiento de sesión/autenticación de la app.

## Archivos creados (solo bajo `website/docs/labs/api-testing/dart/`)

| Archivo | Descripción |
|---|---|
| `pubspec.yaml` / `pubspec.lock` | Package Dart puro; `dio` + `test` (dev) |
| `test/api_dogfood_test.dart` | Los 7 checks con `test()`/`expect()` de `package:test`, modelo `CategoryOption.fromJson` e instancia `Dio` compartida |
| `dart-test.log` | Salida completa de `dart test --reporter expanded` (7 PASS) |
| `pub-get.log`, `analyze.log` | Evidencia de `dart pub get` y `dart analyze` ("No issues found!") |
| `dart-dogfood.md` | Este documento |
