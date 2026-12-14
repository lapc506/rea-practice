---
title: CCCBR vs PriceLabs
sidebar_label: CCCBR vs PriceLabs
sidebar_position: 4
---

# CCCBR vs PriceLabs

> RMS de pricing para hospitalidad con capa mid-term — no un marketplace.
> Evidencia: `website/docs/labs/prm-research/03-pricelabs.md` (spec OpenAPI público
> descargado y parseado; sin credenciales, no se llamó a la API real).

## Qué es

Motor de precios que se sincroniza con PMS/channel managers (declara 200+ integraciones;
Airbnb/Booking/Vrbo directos). Su API presupone listings ya conectados a un PMS:
no hay CRUD de inventario propio.

**Inventario exhaustivo de la lista (2026-12-13):** el array real de integraciones trae
**195 entradas / 191 nombres únicos** — los «~243» del slice previo eran ocurrencias del
string `"name":` en todo el HTML (navegación incluida), y las 4 menciones
`mid-term-rentals` son links de navegación, **no membresías**: la categoría mid-term tiene
**0** integraciones en el array. De 145 potenciales (criterio documentado), 134 homepages
respondieron al scrape: 58 con señales de largo/mediano plazo en clave vacacional, 40 con
señal LATAM visible. Los más relevantes para CCCBR: **Streamline** (menciona Costa Rica) y
**Net2Rent** (Costa Rica explícita), **Stays** (única con `tenant`/`inquilino`), más los
majors vacacionales Lodgify, Hostaway, Guesty, Smoobu y Hospitable. Inventario completo
clasificado + CSV en [PriceLabs — inventario exhaustivo](/docs/labs/competitors-research/pricelabs-inventory).

## API observada (desde el spec publicado)

Customer API OpenAPI 3.1: **37 paths / 47 operaciones** (24 GET, 21 POST, 2 DELETE),
321 esquemas, servidor `https://api.pricelabs.co`, auth por header `X-API-Key`
obligatorio en las 47 operaciones (sin `securitySchemes` declarados).

| Grupo | Operaciones clave |
|---|---|
| listings/prices | `GET/POST /v1/listings`, `POST /v1/listing_prices` (serie diaria por fecha), `POST /v1/push_prices` + `GET /v1/push_price_status` (sync al PMS) |
| Overrides (DSO) | `GET/POST/DELETE /v1/listings/{id}/overrides`, `group_overrides` (precio/min-max/min-stay por fecha) |
| Reservas/reportes | `GET /v1/reservation_data`, `POST /v1/bookings_report`, Report Builder asíncrono, Listing Optimizer |
| Mercado | `GET /v1/neighborhood_data` (percentiles, KPIs mensuales, comps) |
| Customizaciones | `monthly_discount` (0–75 %), perfiles estacionales custom, reglas de min-stay |

Límites documentados: push de precios 3 syncs/día/listing y 30 por período de
facturación; refresh 3 calls/día/listing y 10/min por cuenta. Paginación escasa
y heterogénea (`page_size/page_number`, `limit/offset`). MCP: *custom clients* OAuth
(máx. 3 por cuenta) — el mismo procedimiento para cuenta propia y para RM Partners
que operan cuentas ajenas; las páginas no enumeran tools por tipo de conector.

## Campo a campo vs CCCBR

| Dimensión | PriceLabs | CCCBR | Lectura |
|---|---|---|---|
| Precio | Calendario diario (recomendado/final/min/max por fecha) | `rentPrice` fijo | El análogo mensual serían tiers por plazo de contrato |
| Duración | Descuento mensual 0–75 %, *LOS pricing*, min-stay market-driven `mid_term` | Sin tiers ni estadía mínima | **Mecanismo reusable, no integración directa** |
| Mercado | Comps/KPIs por barrio y percentiles a 180 días | Sin fuente de mercado por zona | Le faltaría el dataset de comparables |
| Operación | Sync con estados, refresh on-demand, nudges, logs | Publicación estática | Implicaría colas de sync y auditoría de precios |
| Multi-moneda | Precio con `currency` por listing (debe coincidir con el PMS) | Precio único en el DTO | — |

## Veredicto

PriceLabs cubre estadías medias/mensuales con mecanismos reales y especificados,
pero siempre sobre inventario nocturno con PMS detrás. Frente al `rentPrice` fijo
de CCCBR el gap es estructural (calendario, reglas por duración, comps, pipeline
de sync) y no se cierra con un campo más.

## Hipótesis Soroban propio (transversal)

PriceLabs es un motor de precios sobre PMS ajenos: unos contratos Soroban propios no reemplazan ni su pricing por duración ni su sync con canales. A lo sumo serían el riel de cobro/depósito de CCCBR; la fuente de precios seguiría siendo un motor off-chain. Ver [Hipótesis Soroban](/docs/gap-analysis/soroban-propio).
