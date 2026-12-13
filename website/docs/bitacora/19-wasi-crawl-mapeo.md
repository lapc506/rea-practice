# 19 — Crawl completo de la guía WASI (Scrapling, vía subagente herdr) y mapeo WASI→CCCBR

> Delegado con /subagents-opencode a `wasi-worker` (packet `website/docs/labs/wasi-crawl/packets/01-wasi-crawl.md`).
> Crawler: `labs/wasi-crawl/crawl_wasi.py` (Scrapling Fetcher) → espejo local en
> `work/wasi-docs-mirror/` (gitignored; `index.json` con sha256 por página).
> Reporte completo del worker: `website/docs/labs/wasi-crawl/01-crawl-resultados.md`.

## Cobertura del crawl

- **43 páginas / 43 OK / 0 fallidas**: 18 de guía + 25 de `fields/*` (incl. `fields/property`,
  `fields/areas`, `fields/property-types`), BFS desde `/docs/guide/` sin salirse del host.
- Inventario WASI resultante: **≈89 endpoints lógicos** (92 menciones con duplicados/typos de la
  propia doc: `/v1/cotent/get`, `/v1/propiedad/label/update`), núcleo en `/v1/property/*`
  (search, get, add, update, upload-image, galleries, documents, commission, labels, portal push).

## Hallazgos que corrigen/refinan lo anterior

1. **CCCBR conserva los códigos crudos de WASI** en su payload (no vistos antes por no
   deserializar el `__NUXT_DATA__`): `externalPropertyType=2`, `externalStatusOnPage=1` +
   etiqueta «Activo», `externalAvailability=1` + «Disponible», `importSource='WASI'`,
   `isWasiAlly=False`, y **`externalSyncedAt`** (marca de sincronización). Esto **inclina el
   mecanismo a pull server-to-server** (descarga + copia a storage propio), contra el push de
   portal aliado (que además dejaría `isWasiAlly=true`); sigue sin estar observado en vivo.
2. **Categorías CCCBR (59) ≠ tipos WASI (31)**: solo 15 nombres coinciden exacto y **con ids
   distintos** (WASI 2=Apartamento → CCCBR 23). CCCBR guarda el tipo crudo (`externalPropertyType`)
   y lo traduce por tabla propia a su taxonomía expandida (`categoryId`). Ojo colisión de espacios:
   WASI 23 = Galpón Industrial, CCCBR 23 = Apartamento.
3. **Áreas**: WASI mide tres superficies con unidad (`area`, `built_area`, `private_area`;
   m²/cuadras/hectáreas/varas). CCCBR expone solo `landArea`/`constructionArea` como string
   con «m²» fijo — **`private_area` y las unidades se pierden** en la traducción.
4. **Pérdidas del mapeo**: `for_sale`+`for_rent` simultáneos se colapsan en un solo
   `typeOperation`; `for_transfer` desaparece; posición/`description=360` de fotos y los ids de
   galería/foto no se exponen; `owner` (endpoint WASI `/property/owner/{id}`) no llega al payload
   (coherente con no filtrar datos del dueño); `id_company` tampoco se expone.
5. **Duplicados Torres Bambú 106**: las dos fichas traen el mismo `externalPropertyType=2` y las
   mismas fotos (hash), pero `id_Property` CCCBR distinto (3522 vs 5365) — la deduplicación por
   id WASI, si existiera, no se aplicó o el duplicado ya existía en el WASI de la agencia.

## Estado

- Confirmado por crawl: autenticación WASI (`id_company`+`wasi_token`, plan Pro/Enterprise,
  errores 0/1/2), endpoints search/get y el modelo de propiedad campo a campo.
- Pendiente (Fase 2): payload real de `publication-import` (¿viaja `id_property` de WASI?),
  tabla completa tipo→categoría cruzando muchas fichas, y una propiedad con
  terreno≠construcción para cerrar el mapeo de áreas.
