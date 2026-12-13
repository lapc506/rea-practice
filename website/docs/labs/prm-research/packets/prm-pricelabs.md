# Packet prm-pricelabs — PriceLabs (integraciones, Customer API, MCP, estadías medias)

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, app inmobiliaria CR de alquiler/venta largo plazo).
- Pregunta madre: ¿qué significa que CCCBR pierda campos WASI (`private_area`/unidades,
  `for_transfer`, dual venta+alquiler, fotos 360, owner/comisión, `id_property`)?
  Este slice NO responde eso: mide qué hacen los sistemas de Property Rental Management /
  Revenue Management contra ese gap.
- Tu slice: SOLO PriceLabs.

## Fuentes (únicas)
- https://hello.pricelabs.co/es/integrations/
- https://developers.pricelabs.co/openapi/customer-api.json
- https://developers.pricelabs.co/customer-api/api-reference/overview
- https://developers.pricelabs.co/mcp/connectors/custom-clients
- https://developers.pricelabs.co/mcp/connectors-rm-partner/custom-clients
- https://hello.pricelabs.co/es/estancias-medias/
- https://hello.pricelabs.co/es/blog/rentas-mediana-estadia-gestion/
- https://hello.pricelabs.co/es/blog/rentas-mediana-estadia-amuebladas/
- https://hello.pricelabs.co/es/blog/alquileres-mensuales-tendencias-2026/

## Método obligatorio
- Scrapling primero (`work/scrapling-venv/bin/python`); el JSON de OpenAPI descargalo tal cual
  a `website/docs/labs/prm-research/prm-pricelabs/raw/customer-api.json` (curl o python requests) y parsealo:
  contá paths/métodos, esquemas, auth, paginación, rate limits si figuran.
- webfetch/Chrome MCP solo como fallback documentado. Sin credenciales (no llames la API real).
- Guardá textos en `website/docs/labs/prm-research/prm-pricelabs/raw/`. No edites ningún otro archivo.

## Entregable: website/docs/labs/prm-research/prm-pricelabs/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets) — foco: ¿PriceLabs cubre estadías medias/mensuales o solo corta?
2. Fuentes: tabla URL | método | estado | fecha | artefacto.
3. Customer API: catálogo de endpoints (agrupados), auth, modelo de precios (daily/monthly/custom),
   inventario/calendario, revenue management reports si existen. Citas con path exacto del JSON.
4. MCP connectors: qué son `custom-clients` y `connectors-rm-partner` (para quién, qué tools),
   diferencia entre ambos. Solo lo verificable en las páginas.
5. Ecosistema de integraciones (PMSs/canales) — lista resumida, no exhaustiva.
6. Relevancia CCCBR/gap: pricing dinámico/mensual vs `rentPrice` fijo CCCBR; ¿qué le faltaría?
7. Límites de evidencia. Veredicto en 3 líneas. Cerrar con `PRM_PRICELABS_DONE`.
