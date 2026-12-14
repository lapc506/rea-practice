---
title: CCCBR vs Grok Bot Directory
sidebar_label: CCCBR vs Grok Bot Directory
sidebar_position: 3
---

# CCCBR vs Grok Bot Directory — «Airbnb Revenue Manager»

> Señal de mercado, no competidor directo. Evidencia: `website/docs/labs/competitors-research/04-grok-bot.md`
> (solo lectura de la ficha pública; el bot **no** fue abierto ni se interactuó con él).

## Qué es

Un bot comunitario de Grok (categoría Personal) listado en un directorio. Su descripción
literal: ajusta a diario el precio por noche de listings de Airbnb dentro de las reglas
min/max del host, maximizando revenue con un target de ocupación por propiedad,
«sin una herramienta paga». Señales débiles: «13 adds», publicado 2026-11-18,
`offers.price 0 USD` en el schema (precio del listing en el directorio, no prueba
de costo total). Sin ratings, reviews, repo ni documentación enlazada.

## API calls observadas

No hay API JSON de contenido: la ficha viene en el documento SSR
(`GET /bots/airbnb-revenue-manager` 200) y su `ld+json`
(`applicationCategory: UtilitiesApplication`, `datePublished`, contador de adds).
El resto es estático Next.js/Turbopack, un avatar y Vercel Insights, más prefetch RSC
automático de rutas visibles. El único outbound propio es «Add to Grok Bot» en `x.ai`
— registrado y **no seguido** por diseño de la inspección.

## Qué afirma y qué no

- **Afirmado**: repricing diario por noche; doble objetivo (revenue + ocupación);
  reglas min/max del host como límite duro.
- **No afirmado** (0 menciones en la ficha): calendar sync, estadía mínima, canales,
  conexión a API de Airbnb, channel manager, reglas por temporada/día, reportes.
  Requisitos no publicados (solo se presupone tener listings y definir min/max/target).

## Campo a campo vs CCCBR

| Dimensión | Grok Bot (ficha) | CCCBR | Lectura |
|---|---|---|---|
| Variable de precio | Precio **por noche**, recalculado a diario | `rentPrice` fijo (mensual) | Granularidades incompatibles; el patrón sí transfiere |
| Reglas | Banda min/max del host + target de ocupación | Sin banda ni objetivo observables | Análogo mensual: piso/techo + días-en-plaza |
| Inventario | Listings Airbnb vía la plataforma STR | Marketplace de alquiler/venta largo plazo | Sin solape de inventario |
| Evidencia | 1 párrafo de marketing, sin métricas ni casos | Capturas reales de payloads (Fase 1/2) | Valor solo como patrón de diseño |

## Veredicto

STR puro, sin evidencia pública de integración real (podría ser prompt-only).
Para CCCBR sirve únicamente el patrón **min/max + objetivo** aplicado a revisiones
mensuales del `rentPrice` (p. ej. banda [piso, techo] revisada por demanda y
días en plaza), no el mecanismo nightly. La señal competitiva es que el pricing
dinámico acotado ya se vende como bot de consumo barato.

## Hipótesis Soroban propio (transversal)

El bot es un patrón de pricing nightly (min/max + target de ocupación): un contrato/oracle Soroban no lo integra ni lo valida, y su ficha no declara sync ni API reales. Lo único transferible sigue siendo la banda de precios con objetivo, a granularidad mensual. Ver [Hipótesis Soroban](/docs/gap-analysis/soroban-propio).
