---
id: index
title: Resumen
sidebar_label: Resumen
sidebar_position: 1
---

# Gap Analysis — pérdidas de traducción WASI→CCCBR y brechas vs. PRM del mercado

> Pestaña independiente del sitio, organizada en subpáginas: **WASI → CCCBR** (el gap de
> inventario), **PRM del mercado** (homónimos y capacidades), **Competidores** (una página
> «CCCBR vs XYZ» por competidor, con sus API calls inspeccionadas), **Pricing strategies**,
> **Hipótesis landlord** (screening, contrato y cobro) y la hipótesis transversal **Soroban
> propio**.
> Fuentes primarias en el repo: `website/docs/bitacora/19-wasi-crawl-mapeo.md`,
> `website/docs/labs/wasi-crawl/01-crawl-resultados.md`, `website/docs/bitacora/20-prm-research-y-gap-wasi.md`,
> `website/docs/labs/prm-research/index.md` y `website/docs/labs/competitors-research/` (evidencia cruda navegable
> en la pestaña **Labs**).

## Resumen en una figura

```mermaid
flowchart LR
    WASI["<b>WASI</b><br/>CRM de la agencia<br/>id_company + wasi_token"]
    IMP["<b>Ingesta server-to-server</b><br/>inferida: pull search/get<br/>o push de portal (no observado)"]
    DTO["<b>DTO CCCBR</b><br/>77 claves en payload web<br/>landArea / constructionArea (string)<br/>typeOperation único · photos planas"]
    WEB["<b>Web/App CCCBR</b><br/>«48 m²» fijo · Alquiler<br/>sin owner · sin id externo"]

    WASI --> IMP --> DTO --> WEB
    IMP -.->|"se pierde en la traducción"| DTO
```

La ingesta conserva los **códigos crudos** de WASI (`externalPropertyType`,
`externalStatusOnPage`, `externalAvailability`, `importSource='WASI'`,
`externalSyncedAt`), pero **descarta o colapsa** otros campos (detalle en
[Mapa campo a campo](./01-wasi/01-mapa.md)).

## Veredicto

CCCBR es un **marketplace de discovery/contacto/ofertas/chat**, no un PRM. El gap no es
un campo faltante: son las capas de inventario fiel, contrato/pago, operación post-firma
y revenue por duración. El análogo CR más cercano relevado es Webprop (CRM de agencias
por suscripción); las referencias de capacidad de alquiler largo plazo son los PMS
Property; para pricing por duración, PriceLabs por mecanismo (no por integración
directa). xAmplify/Zinfi/PRMCore se excluyen por homonimia.

Entre los competidores con API inspeccionada, **Chozi es el rival directo más cercano**
(resuelve el dual venta+alquiler y la doble moneda que CCCBR pierde), mientras Lendara
(escrow on-chain testnet) y el Grok Bot (pricing nightly STR) son adyacentes: aportan
patrones (escrow por hitos; repricing acotado min/max), no un marketplace comparable.
