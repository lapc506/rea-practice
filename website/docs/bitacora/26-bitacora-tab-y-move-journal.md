# 26 — Bitácora como pestaña propia: move de todo `docs/journal/` a Docusaurus

> Primera entrada escrita directamente en su casa nueva (regla desde el finding 23:
> nada de journal vive fuera de Docusaurus).

## Qué se hizo

- **Move plano, sin duplicados**: los 27 archivos de `website/docs/bitacora/`
  (00–25 + README) se movieron a `website/docs/bitacora/`; `docs/journal/` queda
  vacío y eliminada. `README.md` → `index.md` (sin numerar, por la excepción
  de índices de carpeta probada en el finding 25).
- **Grouping sin carpetas**: el left sidebar de la pestaña Bitácora se define
  explícito en `sidebars.js` con dos categorías — **Hallazgos** (00–20,
  sobre CCCBR/mercado) y **Decisiones y cierres** (21–26, del proyecto y su
  documentación) — aunque en disco todo vive plano en un solo nivel.
  El índice lleva columna **Tipo** con la misma clasificación.
- **Numeración continua**: los filenames ya traían `00-`…`25-`; esta entrada
  sigue la secuencia (`26-…`). Docusaurus quita el prefijo del slug y del id
  (los ids del sidebar van sin numerar), así que las rutas son
  `/docs/bitacora/<tema>/`.
- **Regla para el futuro**: toda entrada nueva del journal (hallazgo, decisión,
  sesión o cierre) nace como `website/docs/bitacora/NN-<tema>.md` con el
  siguiente número de la secuencia, y se suma a su categoría en
  `bitacoraSidebar` — nunca en `docs/journal/` (directorio eliminado) ni
  como sección dentro de un índice/ledger ajeno.
