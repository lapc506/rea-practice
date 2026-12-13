---
id: catalogs
title: Catálogos públicos
sidebar_position: 1
---

# Catálogos públicos (GET, sin auth — verificados 200 el 2026-12-13)

| Endpoint | Respuesta observada | Fuente |
|---|---|---|
| `GET /Category/get-all` | Lista de **59** categorías `{id_Category, name, isActive}` — p. ej. `23 Apartamento`. Taxonomía completa de la web (finding 10). | Observado (sonda) |
| `GET /Amenity/get-all` | Lista de **9** amenidades `{id, name, isActive}` (1ª: `5 Cine`) | Observado (sonda) |
| `GET /LandUse/get-all` | Lista de **18** usos de suelo `{id, name, isActive}` (1ª: `18 Agrícola`) | Observado (sonda) |
| `GET /Mode/get-all` | Lista de **2** operativos `{id_Mode, description}` (`1 Venta`, …) | Observado (sonda) |
| `GET /Service/get-all` | Lista de **6** servicios `{id, name, isActive}` (1ª: `7 Agua por Pozo Perforado`) | Observado (sonda) |
| `GET /PropertyStatus/get-all` | Lista de **6** estados `{id, name, isActive}` (1ª: `1 Alquiler`) | Observado (sonda) |
| `GET /exchange-rate/current` | `{id, date, buyRate, sellRate, createdAt}` — tipo de cambio BCCR del día | Observado (sonda y red web) |
| `GET /location/provinces` | Las **7 provincias** con su árbol `cantons[].districts[]` (9,1 KB) | Observado (sonda) |
| `GET /brands/public?page=1&pageSize=100` | Marcas/agencias públicas (la web las lista en `/marcas`) | Observado (red web) |

:::note
La app Flutter consume estos mismos catálogos vía `catalog_service.dart`, pero su hoja de
filtros presenta solo 8 categorías principales horneadas en Dart (ver finding 10 del diario).
:::
