# Packet prm-cloudbeds — Cloudbeds Revenue Management (estrategias)

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, app inmobiliaria CR de alquiler/venta largo plazo).
- Pregunta madre: ¿qué significa que CCCBR pierda campos WASI (`private_area`/unidades,
  `for_transfer`, dual venta+alquiler, fotos 360, owner/comisión, `id_property`)?
  Este slice NO responde eso: mide qué hacen los sistemas de Property Rental Management /
  Revenue Management Systems (RMS) contra ese gap.
- Tu slice: SOLO Cloudbeds.

## Fuentes (únicas)
- https://www.cloudbeds.com/es/revenue-management/estrategias/

## Método obligatorio
- Scrapling primero: `work/scrapling-venv/bin/python` (Fetcher/StealthyFetcher según bloqueo).
  Verificá que exista; si no, documentá en RESULTADOS y usá webfetch como fallback explícito.
- Chrome DevTools MCP / webfetch solo como fallback documentado.
- Guardá texto extraído en `website/docs/labs/prm-research/prm-cloudbeds/raw/`.
- Sin credenciales. Sin tocar el teléfono ni la app CCCBR. No edites ningún otro archivo.

## Entregable: website/docs/labs/prm-research/prm-cloudbeds/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets).
2. Fuentes: tabla URL | método | estado HTTP | fecha | artefacto local.
3. Estrategias de revenue que propone: taxonomía (pricing dinámico, forecast, segmentación,
   estacionalidad, duración de estadía, canales/OTA, upselling, etc. — solo lo que la fuente diga).
4. ¿RMS ≠ PMS ≠ PRM? Ubicá a Cloudbeds: qué módulo es (PMS/RMS/channel manager) según la fuente.
5. Relevancia CCCBR/gap: ¿algo de esto aplica a alquiler mensual/largo plazo en Heredia, o es
   hospitalidad corta (hoteles)? ¿Qué capacidad le faltaría a CCCBR (ej. pricing por duración)?
6. Límites: qué NO se pudo verificar (paywall, claims sin mecanismo, etc.).
7. Veredicto del slice en 3 líneas. Cerrar con `PRM_CLOUDBEDS_DONE`.
