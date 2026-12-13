# 15 — API Schema completo reconstruido + documentación OpenAPI en Docusaurus (estilo Holocron)

> Pregunta: ¿cómo es todo el API Schema de `cccbr-prod-api`? ¿Se puede ver como la referencia de
> Holocron (`holocron.so/api/<metodo>-<ruta>`: sidebar con badges, schema campo por campo, ejemplo cURL)?
> Hallazgo del usuario: `PaloAltoNetworks/docusaurus-openapi-docs` genera exactamente eso dentro de Docusaurus.

## Entregable: `website/openapi.json` (117 operaciones, 20 schemas)

Especificación OpenAPI 3.0.3 reconstruida (servidor único `https://cccbr-prod-api.azurewebsites.net/api`),
generada por `work/build_openapi.py`. Cada operación lleva **`x-evidence`**:

- `probed-public-200` — catálogos verificados con respuesta real (Category 59, Amenity 9, LandUse 18,
  Mode 2, Service 6, PropertyStatus 6, exchange-rate, location/provinces).
- `observed-web-*` — capturado con Chrome DevTools MCP (`smart-search`, `active/categories`,
  `catalog-counts`, `PropertyAdLikes/summary`, `marketplace/presence`, `brands/public`, `analytics/*`).
- `detected-strings` — rutas presentes en `libapp.so` (método inferido, por confirmar en Fase 2).
- `inferred-action-path` — solo las acciones de ofertas (accept/reject/cancel/counteroffer),
  derivadas de verbos de UI; marcadas como no observadas.

Grupos: **Catalogs · PropertyAd · PropertyListing · Auth · Chat · CRM · Offers · Brokers · Publication · Analytics · System**.
Seguridad: `BearerAuth` + `ApiKeyAuth` (`X-API-Key`, del preflight CORS observado).
Schemas clave: `Category`, `ActiveCategories`, `CatalogCounts`, `PropertyOffer` (reconstruido en finding 13:
`offeredAmount/currentAmount/agreedAmount/expirationDate/status/history`), `ErrorResp` (forma real del 404 Express).

## Render estilo Holocron dentro de Docusaurus

Pila instalada y verificada (**build estático SUCCESS** + smoke test sirviendo en local):

- `@docusaurus/core`/`preset-classic` **3.10.2** + `@docusaurus/faster` (el combo exacto del demo oficial).
- `docusaurus-plugin-openapi-docs` + `docusaurus-theme-openapi-docs` **5.3.0**.
- Configuración necesaria (documentada también en `website/README.md`):
  `future: { faster: true, v4: true }`, plugin `docusaurus-plugin-sass` presente,
  `docItemComponent: "@theme/ApiItem"`, `layout: "classic"`, `sidebarMethodBadges: true`,
  spec `cccbr` → `docs/api` agrupado por tag. Sin `faster+v4`, el bundle del cliente falla
  con errores `__esModule` en componentes del theme (verificado empíricamente).
- Generación: `npx docusaurus gen-api-docs cccbr` → 113 páginas `.api.mdx` + sidebar por tags +
  **118 páginas markdown exportadas** en el build. Smoke test: `GET /docs/api/post-property-offers` → 200,
  con `offeredAmount` en el HTML estático.

Flujo de trabajo: editar `website/openapi.json` → `gen-api-docs cccbr` → `npm run build`.

**Corrección de navegación (pedida por el usuario):** la navbar/sidebar iniciales apuntaban a las
páginas *narrativas* (`/docs/endpoints/…`, tablas planas sin panel). Se reordenó: la referencia
generada (`/docs/api/…`, con sidebar por tags + badges de método, schema campo por campo y **panel
derecho de request/response con samples cURL/Dart/Go y botón Send**, layout `classic`) va primero
tanto en sidebar como en navbar; la narrativa quedó como sección secundaria. Verificado con
screenshot (Chrome DevTools MCP) en `GET /docs/api/get-category-get-all`.

**Ajustes pedidos sobre el panel derecho (verificados con screenshot en `POST /property-offers`):**
1. **Dart primero:** `themeConfig.languageTabs` empieza con `{language:"dart", variant:"dio"}` —
   el theme fusiona esa lista sobre la suya y la usa como orden y default.
2. **REQUEST encima de las opciones:** CSS en `src/css/custom.css` reordena los hijos de
   `.openapi-right-panel__container` con flexbox (`request-form` 1º, tabs de código 2º, response 3º;
   la caja de Authorization queda arriba por defecto).
3. **Samples estilo-app:** el spec incluye `x-codeSamples` Dart «Dio (app)» por operación
   (instancia compartida + Bearer + `X-CCCBR-*`). **Limitación verificada:** el plugin 5.3 los
   descarta al generar el MDX (no aparecen en el blob serializado de la operación, con o sin
   `externalJsonProps`), así que hoy se ven los samples generados (Dart→DIO sí existe como
   sub-tab); los custom quedan en el `openapi.json` para renderers que sí los honren, sin inventar
   que la app usa exactamente ese código (el patrón real de `dio_client.dart` se confirma en Fase 2).
La Fase 2 (Frida Gadget) actualizará los métodos/payloads hoy marcados `detected/inferred`
directamente sobre el spec, y un `x-evidence` pasará a `observed-app`.

**Refactor DRY de `build_openapi.py`:** los bloques repetitivos por grupo (catálogos, PropertyListing,
perfiles/brokers, chat, CRM, broker/misc y la asignación de schemas por prefijo) pasaron a
**tablas de datos + un solo loop por grupo** (una sola definición de método/seguridad/evidencia
por defecto). Verificación: tras el refactor, `website/openapi.json` regenerado es
**byte-idéntico** (sha256 `d68d58bc…` antes y después; deep-equal True). Lo que queda como
literales son los datos propios de cada endpoint (resumen/evidencia), que no son duplicación
de lógica sino el registro declarativo en sí.

**Mermaid con Pele (pedido por el usuario):** los bloques ```mermaid se renderizan con
`pele@1.13.0` (renderer síncrono de Obsidian) en lugar de `mermaid.js`: se instaló vía
`pnpm add pele @docusaurus/theme-mermaid@3.10.2` (el sitio migró de npm a **pnpm**,
`pnpm-lock.yaml`) y se swizzleo `@theme/Mermaid` en `src/theme/Mermaid/index.js`
(misma prop `{value}`, `render(value).svg` con fallback a `<pre>`), con variables
`--pele-*` mapeadas a Infima en `custom.css`. Verificado con screenshot en `/docs/flows`
(diagrama de secuencia completo) y página `arquitectura` agregada al sitio.
Nota operativa: no regenerar `docs/api/` con el dev server vivo (registry de chunks stale →
`ChunkLoadError` / `Cannot find module '@site/docs/api/…'` en el navegador).

## Nota Holocron

Se evaluó Holocron (plugin de Vite open-source, compatible Mintlify; verificado en su README):
es una alternativa válida y su sitio oficial usa este mismo estilo. Se adoptó Docusaurus +
el plugin de Palo Alto Networks porque el usuario lo propuso como solución y ya teníamos el
sitio Docusaurus compilando; el contenido (OpenAPI) es portable entre ambos.
