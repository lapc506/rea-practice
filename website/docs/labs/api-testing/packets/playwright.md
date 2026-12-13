# Packet — Worker A: Playwright API testing (dogfood)

## Objetivo
Verificar en vivo, con Playwright APIRequestContext (docs: https://playwright.dev/docs/api-testing),
los endpoints públicos documentados en `website/openapi.json` contra
`https://cccbr-prod-api.azurewebsites.net/api`. Determinar con evidencia qué afirmaciones del
spec son ciertas hoy y cuáles fallan.

## Alcance (restricciones duras)
- **Solo** podés crear/modificar archivos bajo `website/docs/labs/api-testing/playwright/`.
- Solo peticiones **GET de lectura** a la lista de abajo. Sin credenciales, sin POST/PUT/PATCH/DELETE,
  sin tocar el teléfono, sin tocar otros directorios del repo.
- Node: `export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"` en cada shell.
- Instalá `playwright-core` (sin descargar browsers: es API testing, no UI).

## Checks a implementar (script `api-check.mjs` con `request.newContext()`)
1. `GET /Category/get-all` → 200, array, len 59, contiene `{id_Category:23, name:Apartamento}`.
2. `GET /Amenity/get-all` (9), `/LandUse/get-all` (18), `/Service/get-all` (6), `/PropertyStatus/get-all` (6) → 200 array con ese largo (si el largo difiere, reportalo, no fuerces el assert: registrá PASS/FAIL real).
3. `GET /Mode/get-all` → contiene Venta y Alquiler.
4. `GET /exchange-rate/current` → 200, buyRate/sellRate numéricos > 0.
5. `GET /location/provinces` → 7 provincias, una llamada Heredia con cantones no vacío.
6. `GET /PropertyAd/catalog-counts` (sin params) → 200, claves all/featured/new/promotion numéricas.
7. `GET /PropertyAd/active/categories?brandIds=1&province=Heredia&typeOperation=Alquiler` → 200, counts["23"] presente ≥1 (registrá el valor real; puede variar si cambia el inventario).
8. `GET /PropertyAd/smart-search?page=1&pageSize=15&sortBy=price-low&typeOperation=Alquiler&categoryIds=23&brandIds=1&province=Heredia` → 200; registrá las claves top-level de la respuesta y cuántos items trae (descubrimiento de forma, no asumas el esquema).
9. `GET /brokers/me` sin token → registrar status real (esperado 401/403): PASS si es 401/403, FAIL si 200.
10. `GET /ruta-no-existe-dogfood` → 404 con forma `{message, statusCode}` (registrá el body real).

## Entregables
- `website/docs/labs/api-testing/playwright/package.json` + script ejecutable y su salida corrida (`node api-check.mjs`).
- `website/docs/labs/api-testing/playwright/RESULTADOS.md`: tabla check → esperado vs real (status, valores clave),
  conteos, y cualquier divergencia con lo documentado en `website/openapi.json`
  (p. ej. forma real de smart-search). Exit code no-cero si algún check FAIL.
- Al terminar, respondé con resumen de 5 líneas: checks totales/pass/fail y divergencias encontradas.
