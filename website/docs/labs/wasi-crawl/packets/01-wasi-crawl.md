# Packet — Worker D: crawl completo de la guía WASI con Scrapling + mapeo a CCCBR

## Objetivo
Crawlear **toda** la documentación oficial `https://api.wasi.co/docs/guide/` (incluida la
referencia `fields/*`) con **Scrapling**, y analizar cómo se mapea el modelo de datos de WASI
al que expone CCCBR (payloads web/app ya recolectados en este repo).

## Entorno (ya preparado por el controller)
- Venv lista: `work/scrapling-venv` (scrapling 0.5.4 + extras `[fetchers]`, curl_cffi OK).
- Sonda verificada: `Fetcher.get('https://api.wasi.co/docs/guide/fields/areas.html')` → 200;
  `p.status`, `p.get_all_text()` disponibles; `p.links` viene vacío → extraé hrefs por CSS/HTML.
- Python: `work/scrapling-venv/bin/python`.

## Alcance (restricciones duras)
- Solo GET de lectura a `https://api.wasi.co/docs/**`. **No** llamar a `api.wasi.co/v1/*`
  (sin credenciales; eso es Fase posterior si aplica).
- Escribí solo bajo `website/docs/labs/wasi-crawl/` (tu código y análisis) y `work/wasi-docs-mirror/`
  (espejo HTML/texto del crawl). No toques otros directorios.

## Tareas
1. **Crawler** (`website/docs/labs/wasi-crawl/crawl_wasi.py`, Scrapling `Fetcher`):
   - BFS desde `https://api.wasi.co/docs/guide/` siguiendo enlaces del mismo host bajo `/docs/guide/`.
   - Por página: guardar HTML crudo en `work/wasi-docs-mirror/<slug>.html` y texto limpio
     (sin nav/script) en `<slug>.txt`; registrar en `work/wasi-docs-mirror/index.json`
     `{url, file, title, status, len, sha256}`.
   - Límite de seguridad: máx. 120 páginas, delay 0.3s entre requests, reintento x2.
   - Al finalizar, imprimir resumen: visitadas/ok/fallidas.
2. **Análisis** (`website/docs/labs/wasi-crawl/01-crawl-resultados.md`):
   - Inventario de endpoints WASI documentados (método + URI + para qué), agrupados.
   - Modelo de autenticación (id_company/wasi_token, planes, errores) en 5 líneas.
   - **Tabla de campos de propiedad**: extraer de `fields/property.html` los campos con su
     tipo/significado (los que la página liste), y de `fields/areas.html` las áreas.
   - **Mapeo WASI → CCCBR**: contra la evidencia local —
     `work/marketplace/3464.html` y `5306.html` (payload Nuxt: buscar claves del objeto propiedad),
     ítem de `smart-search` en `website/docs/labs/api-testing/02-newman.md`,
     y `logs/category_getall.json` (categorías CCCBR).
     Para cada campo WASI relevante (id_property, id_company, id_user, for_rent/for_sale,
     id_property_type, rent_price/sale_price, bedrooms/bathrooms/garages, area/built_area,
     main_image/galleries.features, owner…) indicá: ¿existe equivalente en CCCBR?,
     ¿con qué nombre (`id_Property`, `code IMP-…`, `categoryId`…), y qué evidencia lo prueba?
   - Sección específica: **áreas** (qué mide cada área en WASI vs `Área terreno`/`Construcción`
     que muestra la web de CCCBR) y **tipos de propiedad** WASI vs las 59 categorías CCCBR
     (¿de dónde salen las 59? ¿WASI property-type/all o taxonomía propia?).
   - Cerrar con: qué implica esto para el mecanismo pull-vs-push (finding 14) y qué evidencia
     falta (Fase 2).

## Entregables
- `labs/wasi-crawl/crawl_wasi.py`, `website/docs/labs/wasi-crawl/01-crawl-resultados.md`, espejo en `work/wasi-docs-mirror/` con `index.json`.
- Al terminar, respondé con resumen de ≤8 líneas: páginas croleadas, endpoints encontrados,
  hallazgos de mapeo clave (áreas y tipos), divergencias.
