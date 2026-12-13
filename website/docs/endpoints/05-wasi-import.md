---
id: wasi-import
title: Importación WASI (CRM externo)
sidebar_position: 5
---

# Importación desde WASI (CRM externo) — la APK **no** habla con WASI

## Evidencia negativa en la app

- `wasi`, `api.wasi.co`, `wasi_token`, `id_company` = **0 strings** en el snapshot Dart (`libapp.so`).
- La app solo consume `cccbr-prod-api` (verificado en vivo, Fase 1).

## Cómo entra una propiedad de WASI al marketplace

```mermaid
sequenceDiagram
    participant W as WASI (CRM de la agencia)
    participant P as cccbr-prod-api (servidor)
    participant A as App del broker
    participant C as Clasificado web/app
    A->>P: PropertyAd/publication-import (+ /access)
    Note over A,P: la app envía externalId del corredor (brokerExternalId)
    P->>W: GET /v1/property/search o /v1/property/get/{id_property}<br/>?id_company=…&wasi_token=… (credenciales en servidor)
    W-->>P: propiedad + galerías (images.wasi.co)
    P->>P: copia a /api/storage/imported/wasi/properties/IMP-<id>/
    P-->>A: PublicationImportPlan / Result
    A->>P: publication-review → publicar
    P-->>C: PropertyAd (IMP-<id>-26)
```

## Mapeo confirmado por crawl completo (43 páginas, Scrapling — finding 19)

- El payload CCCBR conserva los códigos crudos de WASI: `externalPropertyType`,
  `externalStatusOnPage`/`externalAvailability` (+ su etiqueta), `importSource: WASI`,
  `isWasiAlly: false` y `externalSyncedAt` → evidencia a favor de **pull** server-to-server
  (sin descartar el push de portal aliado; no observado en vivo).
- **Tipos**: WASI define 31 tipos (`GET /v1/property-type/all`); CCCBR guarda el tipo crudo y lo
  traduce por tabla propia a su taxonomía de **59 categorías** (`categoryId`) — solo 15 nombres
  coinciden y los ids no se corresponden (WASI 2=Apartamento → CCCBR 23).
- **Áreas**: WASI mide terreno/construida/privada con unidad (m², cuadras, hectáreas, varas);
  CCCBR expone solo `landArea`/`constructionArea` como texto en m² y **descarta `private_area` y unidades**.
- Se colapsa `for_sale`+`for_rent` en un solo `typeOperation` (se pierde la permuta) y no se
  exponen `owner`, comisión ni el `id_property` de WASI en el payload.

## La API de WASI (oficial, https://api.wasi.co/docs/guide/)

- Base: `https://api.wasi.co/v1/` · JSON (`status: success|error` con `code` 0=credenciales, 1=permisos/plan, 2=validación).
- Credenciales por empresa (plan Pro/Enterprise): `id_company` + `wasi_token`, como parámetros (recomendado POST).
- Propiedades: `GET /v1/property/search` (filtros `for_sale/for_rent`, `id_property_type`, precios, zonas…; `scope` propio/aliados), `GET /v1/property/get/{id_property}`, `POST /v1/property/add|update/…`, `upload-image`.
- Respuesta de propiedad: `id_property`, `id_company`, `id_user` (agente en WASI), precios venta/renta, specs, `main_image`/galerías (`images.wasi.co`), `features`, `owner: own|allied`.
- SDK oficial PHP: `wasico/sdk-php` (`Configuration::set(v, id_company, wasi_token)`, `Property::find/where`).

## Relación con los duplicados (finding 09)

Las fotos importadas conservan el **mismo hash de archivo** en dos registros `IMP-3522-26` e
`IMP-5365-26`: o se importó dos veces la misma propiedad WASI sin clave de deduplicación por
`externalId`, o la propiedad ya existía dos veces dentro del WASI de la agencia.
El `id_property` de WASI **no se expone** en el payload web/app examinado.
