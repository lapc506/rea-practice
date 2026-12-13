---
title: Mapa campo a campo
sidebar_label: Mapa campo a campo
sidebar_position: 1
---

# Mapa campo a campo WASI → CCCBR

Evidencia completa: `website/docs/labs/wasi-crawl/01-crawl-resultados.md` §4 (tabla original) y finding 19.
Muestra CCCBR: payload web de los listings 3464/5306 (mismo inmueble, Torres Bambú 106),
77 claves en el objeto `property`.

| Campo WASI | ¿Equivalente CCCBR? | Qué se pierde |
|---|---|---|
| `id_property` | Ambiguo | Sin `externalPropertyId` entre las 77 claves; CCCBR reasigna `IMP-<id>-26`. No verificable si coincide con el id WASI |
| `id_company` | No directo | Sin clave; lo más cercano es `brandId` (marca CCCBR), no probado = empresa WASI |
| `for_sale` + `for_rent` simultáneos | Colapsado | Un solo `typeOperation`; si la fuente traía venta **y** alquiler, uno de los dos se pierde |
| `for_transfer` (permuta) | No | El catálogo `Mode` CCCBR solo tiene `{1: Venta, 2: Alquiler}` |
| `area` / `built_area` | Sí, sin unidad | `landArea`/`constructionArea` como string; la web siempre muestra «m²» |
| `private_area` + unidades (`id_unit_*`, `unit_*_label` ×3) | **No** | Sin `privateArea` ni unidades: m²/cuadras/hectáreas/varas colapsan a «m²» |
| `galleries[].position`, `description=360`, ids de foto/galería | Parcial | `photos[]` son URLs planas reescritas al storage CCCBR: se pierden orden, marca 360 e ids |
| `owner` (`GET /v1/property/owner/{id}` → `id_client`…) | No (en el DTO público) | El broker visible es el agente (`brokerExternalId`), no el dueño; coherente con no filtrar PII del propietario |
| Comisión, `portals`, `network_share` | No | Conceptos internos WASI/agencia no expuestos por CCCBR |
| `id_property_type` (31 tipos) | Sí, doble | Crudo: `externalPropertyType`; traducido: `categoryId` CCCBR (59 categorías, solo 15 nombres coinciden y con ids distintos) |
| `id_country/region/city/location/zone` + labels | Solo etiquetas | `province`/`county`/`zone` como texto; sin ids numéricos WASI |
| `features{internal,external}` | No concluyente | `services[]`/`amenities[]` vacíos en las muestras; sin mapeo observable aún |
| `floor`, `building_date`, `half_bathrooms`, `stratum`, `maintenance_fee` | No/parcial | `floors='0'`, `constructionYear=null`; el resto ausente (stratum es de Colombia) |

Lectura: CCCBR **conserva códigos** (`externalPropertyType`, `externalStatusOnPage`,
`externalAvailability`, `importSource`, `externalSyncedAt`) pero **descarta valores**:
unidades, área privada, orden/360 de fotos, dueño, comisión e identidad externa.
