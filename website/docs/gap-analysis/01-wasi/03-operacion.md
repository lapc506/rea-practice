---
title: "Operación: dual, permuta y tipos"
sidebar_label: "Operación: dual, permuta y tipos"
sidebar_position: 3
---

# Operación: dual venta+alquiler, `for_transfer` y tipos 31 ↔ 59

## La operación se colapsa

- **WASI**: tres booleans independientes — `for_sale`, `for_rent`, `for_transfer` —
  con la regla «al menos uno en `true`». Una propiedad puede estar **en venta y en
  alquiler a la vez**, con `sale_price` y `rent_price` propios.
- **CCCBR**: un solo `typeOperation` (catálogo `Mode` verificado: `{1: Venta, 2: Alquiler}`).
  En la muestra: `typeOperation='Alquiler'`, `rentPrice=385000`, `salePrice=null`.
  Si la fuente traía ambas operaciones, **una se pierde** en la traducción (cuál gana
  no está observado). Y la **permuta (`for_transfer`) desaparece**: no hay tercer valor.

Chozi, en cambio, **sí expone el dual**: `price_type:"both"` con `rent_price` y
`sale_price` simultáneos en CRC y USD (9/24 en su landing de alquiler; 6/20 cards y
37/1000 markers en el mapa). Pero `for_transfer` tampoco existe ahí
(`price_type` solo admite `rent`/`sale`/`both` en la muestra).

## Los tipos no coinciden (31 vs 59)

- **WASI**: 31 tipos (`GET /v1/property-type/all`, ids 1–32, falta el 9):
  Casa, Apartamento, Local comercial, Oficina, Lote/Terreno, Finca, Bodega…
- **CCCBR**: 59 categorías (`GET /Category/get-all`, ids 23–91 dispersos):
  `23=Apartamento`, `24=Casa Independiente`, `29=Local Comercial`…
- **Cruce por nombre exacto**: solo 15 de 31 coinciden, **todos con ids distintos**
  (WASI 2=Apartamento → CCCBR 23). Hay colisión de espacios: WASI 23 = Galpón Industrial,
  CCCBR 23 = Apartamento → los ids solo tienen sentido prefijados por fuente.
- **Doble representación**: CCCBR guarda el tipo WASI crudo (`externalPropertyType=2`)
  y lo traduce por tabla propia a su taxonomía expandida (`categoryId=23`,
  `propertyType='Apartamento'`). Casos límite: WASI 1=Casa no existe tal cual en CCCBR
  (se desglosa en Casa Independiente 24, Casa en Condominio 27, Casa en Residencial 34…).

La tabla exacta 31→59 se puede construir empíricamente cruzando
`externalPropertyType → categoryId` en muchas fichas (pendiente Fase 2).

## Chozi como contraste taxonómico

Chozi usa **11 tipos** (`GET api.chozi.com/api/properties/types`): ids 1–4 `residential`
(Casa, Condominio, Residencial cerrado, Terrenos) e ids 5–11 `commercial` (Industrial,
Local comercial, Oficina, Multifamiliar, Finca, Bodega, Hotelería), con `name` bilingüe
`{en, es}` e `icon`. Su filtro de **Uso** (Residencial/Comercial/Ambos) no tiene
equivalente directo en CCCBR. Detalle en [CCCBR vs Chozi](../03-competitors/01-chozi.md).
