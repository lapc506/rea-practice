---
title: Áreas, private_area y unidades
sidebar_label: Áreas, private_area y unidades
sidebar_position: 2
---

# Áreas, `private_area` y unidades

**Modelo WASI** (guía oficial crawleada, `fields/areas`): cada propiedad guarda **tres**
superficies, cada una con valor + unidad + etiqueta (9 campos):

| Campo | Significa | Ejemplo de la doc |
|---|---|---|
| `area` | Terreno / superficie | 1000 m² |
| `built_area` | Construida | 100 m² |
| `private_area` | Privada | 90 m² |

Unidades posibles (`id_unit_*`): `1`=m², `2`=cuadras, `3`=hectáreas, `4`=varas.

**Modelo CCCBR observado** (payload de listings web 3464/5306, 77 claves): solo `landArea`
y `constructionArea`, como **string** (`'48'`), sin campo de unidad; la web las renderiza
siempre con sufijo «m²» fijo («Área terreno 48 m²», «Construcción 48 m²»).

## Qué se pierde exactamente

1. **El área privada no tiene dónde ir**: no existe clave `privateArea` entre las 77.
   Si el backend la guarda, el DTO público la descarta (no observable desde fuera).
2. **Las unidades se pierden**: un terreno medido en hectáreas o varas se mostraría
   como «m²» (error de escala silencioso, sin campo que lo delate).
3. **La muestra no discrimina**: en Torres Bambú 106 terreno = construcción = 48
   (y la descripción dice «Mide: 48 m²»), así que no se puede confirmar si CCCBR copió
   `built_area` a ambos campos o si WASI traía ambos en 48. Hace falta una ficha con
   terreno ≠ construcción (pendiente Fase 2).

## Contraste con el competidor directo

Chozi reproduce casi el mismo gap: un único escalar `property_area` **sin unidad en el JSON**
(0 en la mitad de la muestra), sin área privada/de terreno/de construcción separadas por
ítem; la unidad `MTK` (m²) solo aparece en el `ld+json` del detalle, no en el objeto RSC.
La comparación completa está en [CCCBR vs Chozi](../03-competitors/01-chozi.md).
