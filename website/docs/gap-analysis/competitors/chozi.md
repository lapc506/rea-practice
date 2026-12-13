---
title: CCCBR vs Chozi
sidebar_label: CCCBR vs Chozi
sidebar_position: 1
---

# CCCBR vs Chozi

> Rival directo en discovery inmobiliario CR. Evidencia: `website/docs/labs/competitors-research/chozi-search/RESULTADOS.md`
> (mapa) y `website/docs/labs/competitors-research/chozi-rent/RESULTADOS.md` (landing SEO + detalle SSR),
> inspección 2026-12-13 solo con tráfico público del navegador (sin login ni contacto;
> valores de contacto redactados por el worker).

## Qué es

Marketplace con mapa (Mapbox) + cards + landingpages SEO por tipo/provincia/zona
(384 apartamentos en alquiler declarados, 16 páginas). Nav: Propiedades, **Señales**,
**Especialistas**. Sin API JSON de listado en la landing: los datos vienen SSR/RSC
(`self.__next_f`, `ld+json`); en el mapa, la SPA emite dos POST públicos de búsqueda.

## API calls observadas

| Superficie | Llamada | Forma |
|---|---|---|
| Mapa (cards) | `POST api.chozi.com/api/public-search` | Body bbox+filtros (`data_type:"map"`, `type`/`price_type`, ids de provincia/ciudad/distrito); respuesta GeoJSON `Feature` paginada (20/pág.) |
| Mapa (pins) | `POST api.chozi.com/api/public-search-markers` | Mismo body sin `page`; cap 1000 con `truncated:true` (total 1565 en el bbox inicial) |
| Catálogo | `GET /api/properties/types` | 11 tipos (4 residential + 7 commercial), `name:{en,es}`, `icon` |
| Auxiliares | `GET /api/conversion-rate`, `GET /api/me` (401 anónimo), `GET /api/announcements/public/today` | Tasa CRC→USD pública (445.67 observado), sesión, anuncios |
| Landing/detalle | Documento SSR/RSC (sin `/api/properties/{id}`) | Listing de 29 claves en RSC; detalle con `result{property, info, description, contact, galleries}` + `ld+json` (4 Offers venta/alquiler × CRC/USD) |

Modelo espacial: la URL trae `lng/lat/z`; el cliente lo traduce a **bbox del viewport**
(`swlat/swlng/nelat/nelng`) — no hay place-query en el body de esa carga (ids vacíos).
El catálogo de zonas es `communities.json` (164 comunidades con `bounds`/`rings`).

## Campo a campo vs CCCBR

| Campo | Chozi | CCCBR | Lectura |
|---|---|---|---|
| Dual venta+alquiler | **Sí**: `price_type:"both"` con `rent_price` **y** `sale_price` en CRC y USD | Colapsa a un solo `typeOperation` | **Chozi expone lo que CCCBR pierde** |
| `for_transfer` | No observado (`rent`/`sale`/`both`) | Desaparece (Mode = Venta/Alquiler) | Paridad de ausencia |
| Moneda/precio | `prices.{crc,usd}` precalculados + `deposit` + min/max por operación | Precio único en el DTO | Chozi expone depósito y rango por moneda |
| Áreas/unidades | 1 escalar `property_area` sin unidad en JSON (0 en 50 %); `units` entero sin unidad; filtros de terreno/construcción sí separados | `landArea`+`constructionArea` string «m²» fijo | Ambos pierden `private_area` y la unidad real |
| Fotos/360 | `galleries[]` con `id` y `category` (others/bed_room/bath_room/living_room); 371/371 `type:"image"` | Pierde posición, marca 360 e ids | Chozi conserva id+categoría; **360 sin evidencia en ambos** |
| Owner/agente/comisión | Sin owner/comisión; `user_id` + `whatsapp` en card y `contact` completo en detalle (redactado) | Owner WASI no llega al payload público | Chozi expone **más** contacto (riesgo de scraping) |
| ID externo | `id` propio + `code` + `slug`; procedencia solo por URLs de imagen | `IMP-<id>-26` + códigos `external*` | Ninguno expone un `id_property` externo limpio |
| Transporte | SSR/RSC cacheable por URL SEO (sin API de listado pública) | API JSON parametrizada (`smart-search`) | CCCBR más programable; Chozi más SEO |

Filtros Chozi constatados: Uso (Residencial/Comercial/Ambos), Operación
(Cualquiera/En venta/En alquiler), tipo (11), habitaciones y baños hasta 7+,
precio con toggle ₡/$, tamaño terreno/construcción en m². En el body viajan además
`min/max_units`, `restrooms`, `rate` e `income` (sin control visible en esos diálogos).

## Veredicto

Chozi **gana el gap de operación dual** (y depósito/doble moneda/contadores embebidos)
frente a CCCBR, pero reproduce sus pérdidas de áreas/unidades, 360 y traspaso, y expone
más superficie de contacto en SSR. Como rival de discovery es el más cercano relevado;
como API pública de listings, no existe: es HTML/RSC + dos POST de búsqueda del mapa.

## Hipótesis Soroban propio (transversal)

Chozi no custodia fondos (publica listings por SSR/API y deriva el contacto a WhatsApp): unos contratos Soroban propios no reemplazarían nada de su núcleo. Solo crearían una capa opcional de depósito/pago que hoy ni Chozi ni CCCBR cobran on-chain; su dual venta+alquiler y doble moneda seguirían siendo datos off-chain. Ver [Hipótesis Soroban](/docs/soroban-propio).
