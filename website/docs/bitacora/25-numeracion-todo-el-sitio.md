# 25 — Numeración `01-`, `02-…` en todo el sitio de autor (rutas intactas)

> Aprobado por la usuaria («Todo el sitio») sobre la propuesta de numerar
> los filenames. Alcance: el markdown **de autor** de Docusaurus
> (`website/docs/*.md`, `endpoints/`, `gap-analysis/`, `labs/`, `soroban-propio`).
> Quedan fuera los 385 archivos de `website/docs/api/`: son generados por el
> plugin OpenAPI y renumerarlos se perdería en cada regeneración.

## Convención aplicada

- Prefijo de dos dígitos por carpeta en orden de lectura: raíz
  (`01-intro`, `02-flows`, `03-arquitectura`, `04-soroban-propio`),
  `endpoints/` 01–05, `gap-analysis/` con carpetas numeradas
  (`01-wasi/`, `02-prm/`, `03-competitors/`), y `labs/` por línea
  (incluidos sus `packets/`, numerados en el orden de los slices).
- **Excepciones**: los `index.md` de carpeta van **sin número** (con prefijo
  dejan de ser índice de directorio y la ruta pasa a `…/index/`, verificado
  en build) y los `raw/` de dumps conservan su nombre kebab sin numerar.
- Docusaurus quita el número del **slug y del id**: por eso los sidebars
  explícitos (`tutorialSidebar`, `gapSidebar`, `sorobanSidebar`) siguen
  citando ids sin numerar; el número solo ordena (y en el sidebar
  autogenerado de Labs pasa a ser la fuente de orden).

## Verificación

- Build Docusaurus verde tras renombrar (con corrección de 15 links
  relativos entre archivos del árbol).
- **Diff de inventario de rutas build antes/después: vacío** — 180/180
  rutas idénticas; la numeración no rompió ni una URL.
