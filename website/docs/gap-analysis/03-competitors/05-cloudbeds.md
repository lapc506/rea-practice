---
title: CCCBR vs Cloudbeds
sidebar_label: CCCBR vs Cloudbeds
sidebar_position: 5
---

# CCCBR vs Cloudbeds

> RMS hotelero de corta estancia — no es un PRM de alquiler largo plazo.
> Evidencia: `website/docs/labs/prm-research/02-cloudbeds.md` (guía pública SSR; sin login).

## Qué es

Plataforma compuesta por **PMS** (operaciones), **Channel Manager + motor de reservas**
(distribución) y un módulo de **Revenue Management** (el RMS propiamente). La guía
relevada («12 estrategias de Revenue Management por expertos en hotelería»)
nunca usa «PRM» ni menciona arrendamiento mensual, inquilinos o contratos.

## Mecanismos documentados (hotelería)

- **Precios dinámicos**: subir con demanda alta (↑ADR) y bajar con demanda baja
  (↑ocupación), contra «modelos de precio fijos».
- **Restricciones de duración**: mínimos de estadía y controles de llegada por día
  según el patrón demanda (ej. exigir 2 noches si el sábado vende solo).
- **Mezcla de segmentos y canales**: ocio/corporativo/grupos; OTA, GDS, mayoristas,
  metabuscadores y sitio web propio con mix directo/externo.
- **Sobreventa** ante cancelaciones/no-shows, y **RMS** con datos en tiempo real,
  automatización e IA para inventario/precios/informes.
- Prácticas: set de 3–5 competidores vigilados, forecast día a día con estacionalidad,
  KPIs GOPPAR/TRevPAR y patrones de reserva. («Upselling» como término no aparece:
  lo más cercano son paquetes e ingresos complementarios.)

## Campo a campo vs CCCBR

| Dimensión | Cloudbeds (fuente) | CCCBR | Lectura |
|---|---|---|---|
| Unidad de inventario | Habitación-noche (`ADR`, ocupación diaria) | Propiedad con `rentPrice` mensual fijo | Sin serie diaria no hay pronóstico posible |
| Duración | Mínimos/restricciones por noche según demanda | Sin estadía mínima ni tiers | Análogo: mínimo de contrato y tiers 6/12/24 meses |
| Canales | OTA/GDS/mayoristas/metabúsqueda + directo | Marketplace propio (web/app) | CCCBR no necesita channel manager; sí comps de mercado |
| Segmentos | Ocio/corporativo/grupos/temporal con precios por segmento | Un precio por propiedad | Segmentar por plazo (mensual/anual) sería el análogo |

## Veredicto

Cloudbeds documenta RMS de corta estancia, no gestión de alquiler largo plazo.
Su valor para CCCBR es analógico (mínimos por duración, segmentación, forecast),
pero exige antes cerrar el gap de inventario (unidades, `id_property`, dual
venta/alquiler) que la propia fuente presupone.

## Hipótesis Soroban propio (transversal)

Cloudbeds es RMS hotelero (pricing dinámico, canales, forecast): los contratos Soroban no aportan pricing ni distribución. Solo tendrían sentido como riel opcional de pagos/depósitos, ajeno al dominio RMS relevado. Ver [Hipótesis Soroban](/docs/gap-analysis/soroban-propio).
