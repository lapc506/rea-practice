# 16 — Dogfood de la API documentada: Playwright + Newman + Dart/test_api (subagents-opencode/herdr)

> Pregunta del usuario: «¿cómo está seguro de que todos los métodos funcionan tal como están
> documentados?» Respuesta honesta: **no lo estaba** — la mayoría venía de strings con método
> inferido. Este finding es la verificación ejecutada, con subagentes en paralelo vía herdr
> (controller + 3 workers TUI + review/fix-loop + retire), cada uno con su packet en
> `labs/api-testing/packets/` y evidencia en su carpeta.

## Workers y resultados

| Worker | Herramienta | Resultado |
|---|---|---|
| `playwright-worker` | Playwright `APIRequestContext` (`playwright-core`), `labs/api-testing/playwright/` | **13/13 PASS**, exit 0 |
| `newman-worker` | Newman 6.2.3 + `newman-reporter-htmlextra`, colección Postman v2.1 generada (`labs/api-testing/newman/`, con `report.html`) | **29 assertions PASS / 0 FAIL**, 15 requests, exit 0 |
| `dart-worker` | Dart `test_api`/`package:test` + **Dio** (mismo stack que la APK), `labs/api-testing/dart/` | **7/7 PASS**, `dart analyze` limpio |

Alcance ético en los 3 packets: solo GET de lectura, endpoints públicos y chequeo de
«sin token ⇒ 401» en 3 rutas. **Cero POSTs, cero credenciales, cero datos privados.**

## Verificado en vivo (lo que el spec ahora puede afirmar)

- **Catálogos (200, formas exactas):** Category 59 (`id_Category/name/isActive`, 23=Apartamento),
  Amenity 9, LandUse 18, Service 6, PropertyStatus 6 (`{id,name,isActive}`),
  Mode 2 (`Venta/Alquiler`), provincias 7 (Heredia: 10 cantones), tipo de cambio (439.93/445.67 ese día).
- **`catalog-counts` global:** `all=5897, featured=10, new=2385, promotion=11`.
- **`active/categories` (HELCOR·Heredia·Alquiler):** `total=107`, `23:11, 24:13, 29:53, 71:1, 74:1, 76:8, 77:20` — idéntico en las 3 herramientas.
- **`smart-search` (forma descubierta):** `{items[11], totalCount, currentPage, pageSize, totalPages,
  hasZoneResults, locationName:"Heredia", fallback:null, alsoLike{items[8], totalCount}}` y llaves del
  ítem (`id, brokerExternalId, visibility, property{id_Property, code:"IMP-468-26"}, status, createdDate,
  expirationDate, isExpired, daysRemaining, isFeatured`, …). Volcado al spec como `SmartSearchResponse`/`PropertyAdItem`.
- **`brands/public`:** `{items[4], total, page, pageSize}` — otra convención de paginación (`total`
  vs `totalCount` de smart-search). Volcado como `BrandsPublicResponse`.
- **Gate de auth:** `/brokers/me`, `/users/me`, `/crm/deals` sin token ⇒ **401**
  `{"message":"Unauthorized","statusCode":401}` (sin campo `error`, a diferencia del 404).
  Agregado `401`+`UnauthorizedResp` al spec en el fix-loop.
- **404 Express:** `{"message":"Cannot GET /api/<ruta>","error":"Not Found","statusCode":404}` ✔.

## Lo que sigue SIN verificar (el spec lo marca, nadie lo afirma)

De las **117 operaciones**, verificado en vivo a nivel respuesta-200 hay **13**; verificadas a
nivel «rechaza sin token» hay **3 más**. El resto permanece `detected-strings`/`inferred`:

- Todo POST: login/registro/OTP/social, crear oferta/contraoferta, citas, publicación,
  importación, analytics (omitido a propósito para no contaminar métricas), marcar leídas.
- GETs autenticados en sus formas 200 (perfil, CRM completo, chats, detalle de propiedad…)
  — requieren token de cuenta propia; se verificarán en Fase 2 con SSL en claro ejercitando
  la app, no con clientes sintéticos a ciegas.
- Rutas de acción de ofertas (`…/accept|reject|cancel|counteroffer`): siguen inferidas de verbos UI.

## Sobre `flutter_test` (referencia aportada por el usuario)

`flutter_test`/`integration_test` exigen el código fuente de la app (widgets importables);
con una APK cerrada no aplican (ver `website/docs/labs/api-testing/04-notas-flutter-testing.md`).
El equivalente válido hoy fue el worker Dart: mismo Dio/transporte que la APK, sin su UI.
La capa UI black-box (Maestro) queda como track futuro sobre el teléfono.

## Correcciones aplicadas al spec (fix-loop del controller)

1. `SmartSearchResponse` + `PropertyAdItem` con la forma real (antes: objeto abierto).
2. `BrandsPublicResponse {items,total,page,pageSize}` (antes: genérico).
3. Respuesta **401 `UnauthorizedResp`** en toda operación con `BearerAuth`.
Regenerado `openapi.json` → `gen-api-docs` → build de Docusaurus **SUCCESS** (118 páginas md).
