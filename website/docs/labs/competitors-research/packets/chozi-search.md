# Packet chozi-search — Chozi: búsqueda por mapa (API calls en vivo)

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, marketplace inmobiliario CR). Buscamos gaps
  de competidores vs CCCBR (marketplace discovery/contacto/ofertas/chat; pierde de WASI:
  `private_area`/unidades, `for_transfer`, dual venta+alquiler, fotos 360, owner/comisión,
  `id_property` externo).
- Tu slice: SOLO la búsqueda por mapa de Chozi y sus API calls públicas.

## Fuente (única)
- https://chozi.com/search?lng=-84.083429&lat=9.935342&z=12.49

## Método (inspección de API calls — obligatorio)
1. Chrome DevTools MCP primero: `new_page`/`navigate` a la URL sin modificar (viewport dado).
   Esperá network idle. `list_network_requests` y, solo para GETs públicos seleccionados,
   `get_network_request`: registrá método, host/path, query params (lng/lat/z/bbox si aplica),
   status, tipo de respuesta y **forma** del body (claves/tipos, sin volcar payloads enteros).
   REDACTÁ cualquier header/cookie/token si apareciera (no debería en público).
2. Con `evaluate_script`: `performance.getEntriesByType('resource')` filtrado a
   api/graphql/.json para corroborar endpoints XHR/fetch (nombres, no bodies).
3. Scrapling (`work/scrapling-venv/bin/python`) como respaldo: HTML/SSR y JSON embebido
   (`__NEXT_DATA__`, `ld+json`) a `website/docs/labs/competitors-research/chozi-search/raw/`.
4. Interacción permitida: solo navegación pública y, si es imprescindible, clicks en filtros
   sin datos personales (Uso Residencial/Comercial/Ambos; Operación Cualquiera/En venta/
   En alquiler; tipo; habitaciones; baños — ver screenshot del usuario en el repo si hace falta).
   PROHIBIDO: crear cuenta, login, formularios con datos, POSTs mutantes, forzar endpoints
   no observados, scraping masivo. Si hay login wall: documentá y seguí con lo público.

## Entregable: website/docs/labs/competitors-research/chozi-search/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets).
2. Fuentes/método: tabla con técnica por evidencia (network / performance / Scrapling).
3. API calls observadas: tabla método+path, params relevantes, status, forma de respuesta
   (claves de primer nivel y del ítem de propiedad si se ve), tamaño aprox. Solo observadas.
4. Modelo de búsqueda: viewport vs bbox vs place query; paginación; filtros disponibles
   (extraé la taxonomía completa visible: Uso, Operación, Tipo, Habitaciones, Baños, precio…).
5. Campos de propiedad expuestos en resultados/mapa (precio venta vs alquiler separados,
   áreas y unidades, fotos, agente/owner, id/slug, coordenadas) vs gap CCCBR campo a campo.
6. Features visibles en la UI del screenshot/nav: mapa con pins de precio, «Señales»,
   «Especialistas», conteo de favoritos ❤ en cards — solo lo constatado, sin inventar.
7. Límites (sin login, SPA, rate limits si se ven). Veredicto 3 líneas. `CHOZI_SEARCH_DONE`.
No edites otros archivos. Sin credenciales. Sin tocar teléfono/app CCCBR.
