---
title: Evidencia faltante (Fase 2)
sidebar_label: Evidencia faltante (Fase 2)
sidebar_position: 5
---

# Evidencia que falta para cerrar el gap (Fase 2)

Lo que hoy es inferencia o está «no concluyente» necesita evidencia en vivo.
La Fase 2 (Frida Gadget sobre `com.orbitas.cccbr_app`, ya validada en tráfico público)
es el camino acordado; estas son las preguntas concretas:

1. **Payload real de `publication-import`**: ¿viaja el `id_property` de WASI?
   ¿`id_Property` CCCBR = `id_property` WASI o es reasignado en la ingesta?
2. **Áreas**: una ficha con terreno ≠ construcción para confirmar qué alimenta a
   `landArea` vs `constructionArea`, y si `private_area`/unidades existen en backend.
3. **Operación dual**: una propiedad con venta+renta simultáneas / `for_transfer`
   para ver qué gana en el `typeOperation` único de CCCBR.
4. **Tabla 31→59 completa**: censo CCCBR cruzando `externalPropertyType → categoryId`
   en muchas fichas.
5. **Pull vs push**: correlación temporal de `externalSyncedAt` con requests a
   `publication-import` (logs del backend o del endpoint). Hoy la evidencia
   (códigos crudos conservados, fotos copiadas a storage propio, `isWasiAlly=false`)
   **inclina a pull server-to-server**, sin estar observado en vivo.
6. **`features`**: ejemplos no vacíos de `services`/`amenities` para mapear
   `features{internal,external}` de WASI contra los catálogos Amenity/Service de CCCBR.

## Estado de la Fase 2 (cerrada 2026-12-13, alcance público)

La captura Frida v2 (`DioMixin::fetch`, offsets de Blutter) capturó en claro el
tráfico público: `POST /analytics/session`, `POST /analytics/page-view`,
`GET app-version/latest`, `PropertyAd/smart-search` (con
`page=1&pageSize=50&province=Heredia`), `PropertyAd/featured`,
`location/provinces`, `PropertyAdLikes/summary`, `PropertyAd/<id>` (operación
nueva en el spec) y `exchange-rate/current` — todo como
`observed-app-fase2` en el OpenAPI. La usuaria decidió cerrar la fase **sin**
capturar los flujos autenticados (login, contactar, hoja de oferta,
conversaciones): siguen *detected/inferred*, con credenciales solo en el teléfono,
nunca por chat. El build Gadget fue desinstalado; la reinstalación limpia desde
Play Store queda como único paso manual (PairIP redirige los sideloads a Play).
Detalle: finding 22 y `website/docs/labs/fase2-frida/01-capture-summary.md`.
