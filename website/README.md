# CCCBR API — sitio de documentación (Docusaurus + OpenAPI)

Referencia de API **reconstruida** de `https://cccbr-prod-api.azurewebsites.net/api`
(desde la APK Flutter, la web Nuxt y sondas públicas — ver `../docs/journal/findings/`).

## Desarrollo local

```sh
export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$HOME/.local/bin:$PATH"   # Node 24 + pnpm
cd website
pnpm install
pnpm exec docusaurus start --port 3100 --host 0.0.0.0   # dev server (ojo: sin `--` extra, pnpm lo pasa como siteDir)
```

Los diagramas Mermaid se renderizan con **Pele** (`pele@1`, el renderer síncrono de Obsidian)
en lugar de `mermaid.js`: el componente `@theme/Mermaid` está swizzled en
`src/theme/Mermaid/index.js` (misma API `{value}` → SVG). El paquete
`@docusaurus/theme-mermaid` se conserva para el transform MDX de bloques ```mermaid.

## Regenerar la referencia desde el OpenAPI

La fuente de verdad es **`openapi.json`** (en esta carpeta). Cada operación lleva la
extensión `x-evidence` (`observed-*` | `probed-public` | `detected-strings` | `inferred`).

```sh
# tras editar openapi.json:
pnpm exec docusaurus gen-api-docs cccbr     # regenera docs/api/*.api.mdx + sidebar
pnpm run build                              # build estático (salida en build/)
pnpm exec docusaurus serve --port 3100      # servir el build en local
```

> Ojo: si el dev server está corriendo, **no regeneres `docs/api/` con él vivo** (el registry
> de chunks queda inconsistente y el navegador muestra `ChunkLoadError`). Parar el server,
> regenerar, recompilar y volver a arrancar; en el navegador, hard refresh (Ctrl+Shift+R).

Notas de configuración que fueron necesarias (verificado 2026-12-13):

- Stack: `@docusaurus/core` + `preset-classic` **3.10.2**, `docusaurus-plugin-openapi-docs` +
  `docusaurus-theme-openapi-docs` **5.3.0**, `@docusaurus/faster` 3.10.2, React 19.
- `future: { faster: true, v4: true }` en `docusaurus.config.js` (sin esto, el bundle del
  cliente del theme falla con errores `__esModule`).
- `docusaurus-plugin-sass` debe estar en `plugins` (peer requerido por el theme).
- Layout `classic` + `sidebarMethodBadges: true` en `themeConfig.api`.

El generador del OpenAPI es `build_openapi.py` en esta carpeta: `python3 build_openapi.py` regenera `openapi.json`.

Tras editar el spec: `npx docusaurus gen-api-docs cccbr` y `npm run build`.
