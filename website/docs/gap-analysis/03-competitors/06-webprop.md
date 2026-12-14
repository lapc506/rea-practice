---
title: CCCBR vs Webprop
sidebar_label: CCCBR vs Webprop
sidebar_position: 6
---

# CCCBR vs Webprop

> El análogo CR más cercano relevado: CRM SaaS para agencias inmobiliarias.
> Evidencia: `website/docs/labs/prm-research/06-webprop.md` (pricing + deck PDF
> convertido con markitdown vía `uvx`; marcas comerciales sin dogfood).

## Qué es

«SaaS CRM for real estate agencies to manage properties, clients and listings from
one place» (footer de pricing). **No** se presenta como PRM vacacional ni de largo
plazo: sin módulos de reservas cortas, sin channel manager y sin integraciones
nombradas con Airbnb/Booking/Vrbo en las fuentes. El ejemplo Tamarindo (RPM Vacation
Rentals, «Short-term rentals» + venta + property management, 107 propiedades declaradas)
describe a una **agencia operadora listada en su directorio**, no un módulo Webprop.

## Modelo comercial y billing (lo documentado)

| Ítem | Webprop |
|---|---|
| Planes | Lite US$29,99 · Pro US$49,99 · Max US$99,99 /mes (anual −20 %); cupos de agentes/propiedades/almacenamiento/IA |
| Cobro | Suscripción plana por capacidad — **sin % publicado** sobre ventas/alquileres |
| Proceso | Dodo Payments como *Merchant of Record*: procesa, agrega el impuesto que aplique y emite la factura |
| En CR hoy | Sin IVA agregado por Dodo; factura de proveedor extranjero; admite **cédula jurídica** en checkout |
| Firma | Electrónica con cupo mensual por plan (10/50/100), PDF sellado con audit trail |
| Red | MLS entre agencias con comisión pactada (monto entre agencias, sin % publicado); listings privados por enlace |
| Extra | Web propia + dominio, portales (no nombrados), Copilot IA, app móvil Pro/Max, Extended Support US$299,94/mes |

## Campo a campo vs CCCBR

| Dimensión | Webprop | CCCBR | Lectura |
|---|---|---|---|
| Quién paga | La agencia (suscripción en USD) | Sin modelo de cobro a agencias observado | Referencia de monetización SaaS, no de marketplace |
| Transacción | Firma electrónica genérica de la agencia | Sin contrato/depósito/pago de renta | No hay rent collection ni garantías documentadas |
| Operación | CRM/listings/visitas/leads de la agencia | Discovery/contacto/ofertas/chat | Capas distintas: Webprop es back-office comercial |
| Campos (área/dual/360/`id_property`) | No nombra equivalencias | Pierde `private_area`, dual, 360… | Sin evidencia de equivalencia en las 3 fuentes |

## Veredicto

Webprop es el análogo local CR más útil como referencia **comercial y de billing SaaS**
(factura con cédula jurídica vía Dodo, firma electrónica, red MLS entre agencias),
pero no prueba un PRM de alquiler: ni vacation rentals ni administración de largo
plazo aparecen como producto en pricing/deck.

## Hipótesis Soroban propio (transversal)

Webprop es CRM de agencias con billing de suscripción (Dodo Payments) y firma electrónica: unos contratos Soroban no reemplazan ni la facturación SaaS ni la firma. El único cruce razonable es el patrón Fidu de registrar evidencias/acuerdos por hash on-chain manteniendo la custodia fuera de cadena. Ver [Hipótesis Soroban](/docs/gap-analysis/soroban-propio).
