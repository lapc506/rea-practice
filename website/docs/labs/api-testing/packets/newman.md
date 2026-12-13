# Packet — Worker B: Newman + Postman collection (dogfood)

## Objetivo
Generar una colección Postman desde la API reconstruida (`website/openapi.json`), ejecutarla
contra `https://cccbr-prod-api.azurewebsites.net/api` con **Newman**
(https://github.com/postmanlabs/newman) y producir el reporte HTML con
**newman-reporter-htmlextra** (https://github.com/DannyDainton/newman-reporter-htmlextra).
Determinar con evidencia qué endpoints públicos responden como se documentó.

## Alcance (restricciones duras)
- **Solo** podés crear/modificar archivos bajo `website/docs/labs/api-testing/newman/`.
- Solo peticiones **GET de lectura** listadas abajo (nada de POST de auth/ofertas/analytics,
  sin credenciales). Node: `export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"`.
- Instalá localmente: `newman` y `newman-reporter-htmlextra`.

## Colección a crear (`cccbr-public.postman_collection.json`, v2.1)
Carpeta «Catálogos públicos» (tests: status 200 + forma básica):
- GET `{{baseUrl}}/Category/get-all` (array; existe id 23)
- GET `{{baseUrl}}/Amenity/get-all`, `/LandUse/get-all`, `/Mode/get-all` (contiene Alquiler), `/Service/get-all`, `/PropertyStatus/get-all`
- GET `{{baseUrl}}/exchange-rate/current` (buyRate/sellRate numéricos)
- GET `{{baseUrl}}/location/provinces` (7 provincias)
Carpeta «PropertyAd web» (tests: status 200 + claves):
- GET `{{baseUrl}}/PropertyAd/catalog-counts`
- GET `{{baseUrl}}/PropertyAd/active/categories?brandIds=1&province=Heredia&typeOperation=Alquiler` (counts["23"] ≥ 1; registrá el valor real)
- GET `{{baseUrl}}/PropertyAd/smart-search?page=1&pageSize=15&sortBy=price-low&typeOperation=Alquiler&categoryIds=23&brandIds=1&province=Heredia` (200; registrá claves top-level e items)
- GET `{{baseUrl}}/brands/public?page=1&pageSize=100`
Carpeta «Auth requerida (esperado 401/403)» (test: status ∈ {401,403}, FAIL si 200):
- GET `{{baseUrl}}/brokers/me`, GET `{{baseUrl}}/users/me`, GET `{{baseUrl}}/crm/deals`
Environment (`cccbr.postman_environment.json`): `baseUrl = https://cccbr-prod-api.azurewebsites.net/api` (sin secrets).

## Ejecución
```sh
npx newman run cccbr-public.postman_collection.json -e cccbr.postman_environment.json \
  --reporters cli,htmlextra --reporter-htmlextra-export report.html
```

## Entregables
- Colección + environment + `report.html` generado + salida de consola guardada en `newman-run.log`.
- `website/docs/labs/api-testing/newman/RESULTADOS.md`: tabla request → esperado vs real (status), conteos
  de assertions pass/fail de Newman, divergencias con `website/openapi.json`
  (p. ej. forma real de smart-search) y cualquier error de ejecución literal.
- Al terminar, respondé con resumen de 5 líneas: requests totales, assertions pass/fail, divergencias.
