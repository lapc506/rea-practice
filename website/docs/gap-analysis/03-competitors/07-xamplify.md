---
title: CCCBR vs xAmplify
sidebar_label: CCCBR vs xAmplify
sidebar_position: 7
---

# CCCBR vs xAmplify

> **Homónimo excluido**: Partner Relationship Management, no Property Rental.
> Evidencia: `website/docs/labs/prm-research/04-xamplify.md` (web con Scrapling +
> ambos repos clonados solo en `/tmp/opencode`, `--depth 1`; sin build ni runtime).

## Qué es (según web y código)

Plataforma de canal *vendor→partner*: onboarding de socios, registro de deals/leads,
fondos de marketing (MDF), DAM (activos) y LMS/playbooks. Búsqueda textual en el código
clonado: **cero** entidades de propiedad, unidad, inquilino, contrato de alquiler,
renta, pago de renta o mantenimiento (`tenant`/`rental`/`leasing`/`private_area`/
`for_transfer`/`id_property` sin hits de dominio; `property` = `java.util.Properties`;
los `360` son `is360video` del reproductor DAM).

Stack legacy: Java 8 + Spring Boot 1.2.5 (WAR/Tomcat 8.5) + PostgreSQL 12;
UI Angular 4.3.6 / Node 10.18. Licencia ambigua: backend sin `LICENSE`
(el pom declara `xAmplify`, no SPDX) y UI con MIT en `package.json`.
Tests backend prácticamente ausentes (~2 archivos), sin migraciones versionadas.

## Campo a campo vs el gap WASI

| Gap | ¿Lo cubre xAmplify? | Evidencia |
|---|---|---|
| `private_area` / unidades | **No** | Sin entidad propiedad ni superficies; solo `FlexiField` genérico |
| `for_transfer` / dual venta+alquiler | **No** | `dealType` y pipelines son de ventas de canal, no de publicación |
| Fotos 360 | **No** (falso amigo) | `is360video` = flag del player de video DAM |
| Owner / comisión | **No** | Lo cercano es MDF (`mdfAmount`, reembolsos de marketing-partner) |
| `id_property` externo | **No** como propiedad; **sí el patrón** | IDs por CRM: `sfDealId`/`hubspotDealId`/… + columna `crm_reference_id` en Deal/Lead |

## Veredicto

Benchmark negativo: sirve para no confundir «PRM» con rental. Su único aporte
transferible a CCCBR es el **patrón de ID externo por sistema**
(una columna de id externo por fuente, como el `id_property` que CCCBR no expone).
Para alquiler/venta de propiedades no aporta modelo de dominio alguno.

## Hipótesis Soroban propio (transversal)

xAmplify es Partner CRM (partners/deals/MDF), sin dominio inmobiliario: ningún contrato Soroban propio cambiaría su modelo. De todo el relevamiento, lo único que sobrevive a esta hipótesis es su patrón de ID externo por sistema (`crm_reference_id`). Ver [Hipótesis Soroban](/docs/gap-analysis/soroban-propio).
