# Packet chozi-rent — Chozi: landing for-rent/apartamentos (API calls + SSR)

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, marketplace inmobiliario CR). Buscamos gaps
  de competidores vs CCCBR (pierde de WASI: `private_area`/unidades, `for_transfer`,
  dual venta+alquiler, fotos 360, owner/comisión, `id_property` externo; su API pública
  observada: `PropertyAd/smart-search?page=1&pageSize=50&province=Heredia`).
- Tu slice: SOLO la landing SEO de alquileres de Chozi y sus API calls públicas.

## Fuente (única)
- https://chozi.com/properties/for-rent/apartamentos

## Método (inspección de API calls — obligatorio)
1. Chrome DevTools MCP: `navigate` a la URL, network idle, `list_network_requests` y
   `get_network_request` para GETs públicos: método/path/params/status y **forma** del body
   (claves/tipos). REDACTÁ tokens/cookies si aparecieran.
2. Scrapling (`work/scrapling-venv/bin/python`): HTML completo + texto + JSON embebido
   (`__NEXT_DATA__`, `ld+json` schema.org si hay) a
   `website/docs/labs/competitors-research/chozi-rent/raw/`. Parseá el JSON embebido: contá listings,
   listá claves por listing con tipos y ejemplos **recortados** (precios/títulos ok;
   nada de datos personales de contacto si aparecieran: redactar nombre/teléfono/email).
3. Abrí (solo lectura) el detalle público de **una** propiedad desde la landing si el enlace
   es directo, y repetí el registro de su API call de detalle (forma, no payload entero).
   PROHIBIDO: login/registro, contacto, formularios, POSTs mutantes, forzar endpoints.
   Sin scraping masivo (paginación: máx. la página inicial + 1 detalle).

## Entregable: website/docs/labs/competitors-research/chozi-rent/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets).
2. Método y fuentes: tabla técnica | evidencia | artefacto.
3. API calls observadas (tabla) + endpoints SSR/JSON embebido si la data viene ahí.
4. Schema de listing de alquiler: tabla campo | tipo | ejemplo recortado (2-3 listings)
   enfocada en: precio+moneda, operación (¿venta y alquiler a la vez?), áreas (terreno/
   construcción/privada) y **unidades declaradas**, habitaciones/baños/garajes, fotos
   (cantidad, orden, ¿360?), agente/owner/broker, id/slug/URL, ubicación/coordenadas,
   estado/publicación, amenidades/características.
5. Comparación directa vs CCCBR `smart-search` (mismos campos): qué expone Chozi que
   CCCBR pierde de WASI y viceversa.
6. SEO/UX de la landing: facetas enlazadas (tipos, zonas, precios) si se ven en HTML.
7. Límites. Veredicto 3 líneas. `CHOZI_RENT_DONE`. No edites otros archivos.
