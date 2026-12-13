---
title: Fotos 360, owner, comisión e identidad
sidebar_label: Fotos 360, owner, comisión e identidad
sidebar_position: 4
---

# Fotos 360, owner/comisión e identidad externa

## Fotos: se pierde posición, marca 360 e ids

- **WASI**: `galleries[]` trae por foto `id?`, `url`, `position?` y `description?`
  (`spherical` = foto 360).
- **CCCBR**: `photos[]` como URLs planas reescritas a su storage
  (`storage/imported/wasi/properties/<id_Property>/<hash>.jpeg`). Se pierden el **orden**
  (`position`), la marca **360** y los ids de galería/foto → no hay forma de detectar
  un tour 360 ni de reordenar.
- **Chozi** conserva algo más (`galleries[]` con `id:int` y `category`: `others`,
  `bed_room`, `bath_room`, `living_room`), pero en la muestra las 371 fotos son
  `type:"image"`: **cero evidencia de 360/video en ambos** productos.

## Owner y comisión: fuera del DTO público

- **WASI** tiene endpoint de propietario (`GET /v1/property/owner/{id}` → `id_client`,
  nombre, contacto) y conceptos internos de comisión y portales (`portals[]`,
  `network_share`).
- **CCCBR** no expone ninguna de las tres cosas: el broker visible es el **agente**
  (`brokerExternalId`, `userFullName`, teléfono/foto), no el dueño. Es coherente con
  no filtrar datos del propietario en un marketplace público; si el backend los guarda,
  no son observables desde el DTO.
- Chozi tampoco expone owner/comisión como campos (solo `user_id` y, en el detalle SSR,
  un objeto `contact` completo — valores redactados en el research, nunca usados).

## Identidad externa: `IMP-<id>-26` sin puente verificable

CCCBR reasigna registro propio `IMP-<id_Property>-26` y guarda las fotos bajo ese id;
entre las 77 claves **no existe** `externalPropertyId`. No se puede verificar si
`id_Property` CCCBR coincide con el `id_property` WASI (los dos duplicados de Torres
Bambú traen ids CCCBR distintos, 3522 vs 5365, con el mismo `externalPropertyType=2`
y las mismas fotos por hash). Sin clave externa estable expuesta: no hay *join*
verificable fuente↔CCCBR ni deduplicación observable.

Patrón análogo útil (fuera del dominio inmobiliario): xAmplify modela ids externos por
CRM (`sfDealId`, `crm_reference_id`…) — ver [CCCBR vs xAmplify](../03-competitors/07-xamplify.md).
