# CCCBR API — sitio de documentación (Docusaurus + OpenAPI)

Referencia de API **reconstruida** de `https://cccbr-prod-api.azurewebsites.net/api`
(desde la APK Flutter, la web Nuxt y sondas públicas — ver `../docs/journal/findings/`).

## Desarrollo local

```sh
export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"   # Node 24
cd website
npm install
npm start        # dev server (con playground de la API)
```

## Regenerar la referencia desde el OpenAPI

La fuente de verdad es **`openapi.json`** (en esta carpeta). Cada operación lleva la
extensión `x-evidence` (`observed-*` | `probed-public` | `detected-strings` | `inferred`).

```sh
# tras editar openapi.json:
npx docusaurus gen-api-docs cccbr     # regenera docs/api/*.api.mdx + sidebar
npm run build                         # build estático (salida en build/)
npm run serve                         # servir el build en local
```

Notas de configuración que fueron necesarias (verificado 2026-12-13):

- Stack: `@docusaurus/core` + `preset-classic` **3.10.2**, `docusaurus-plugin-openapi-docs` +
  `docusaurus-theme-openapi-docs` **5.3.0**, `@docusaurus/faster` 3.10.2, React 19.
- `future: { faster: true, v4: true }` en `docusaurus.config.js` (sin esto, el bundle del
  cliente del theme falla con errores `__esModule`).
- `docusaurus-plugin-sass` debe estar en `plugins` (peer requerido por el theme).
- Layout `classic` + `sidebarMethodBadges: true` en `themeConfig.api`.

El generador del OpenAPI es `build_openapi.py` en esta carpeta: `python3 build_openapi.py` regenera `openapi.json`.

Tras editar el spec: `npx docusaurus gen-api-docs cccbr` y `npm run build`.
