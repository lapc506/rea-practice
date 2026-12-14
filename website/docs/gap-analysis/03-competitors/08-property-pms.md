---
title: CCCBR vs Property PMS
sidebar_label: CCCBR vs Property PMS
sidebar_position: 8
---

# CCCBR vs Property PMS (RealPage · Investopedia · RPM Pro)

> La categoría «Property» de largo plazo relevada en el slice de mercado.
> Evidencia: `website/docs/labs/prm-research/05-market.md` (5/5 fuentes HTTP 200 vía
> Scrapling; son fuentes comerciales — blog de vendor, ranking editorial con
> disclosure publicitaria y landing de producto —, no eficacia auditada).

## Qué es esta categoría

Dos mitades que RealPage separa con nitidez:

- **CRM pre-lease** (Knock® CRM y similares): leads con fuente/historial, tours
  auto-agendables con reminders y no-show tracking, agentes IA supervisados,
  reporting de conversión prospecto→tour→aplicación→lease por propiedad/portfolio.
- **Property management post-lease**: contabilidad, cobro de alquiler, coordinación
  de mantenimiento, administración del lease y registros del residente, reporting.

## Plataformas del ranking relevado (Investopedia, precios snapshot US)

| Plataforma | Énfasis según la fuente |
|---|---|
| Rent Manager | All-in-one, open API, screening, billing (desde US$200/mes) |
| TurboTenant | Ciclo lead→checkout: listing pages, aplicaciones/screening pagos por el tenant, pagos online (fee 3,49 % tarjeta), maintenance requests |
| Buildium | End-to-end para portfolios mixtos: tenant portal, rent collection, maintenance tracking, accounting |
| AppFolio | Marketing/leasing end-to-end, AI leasing assistant, websites, premium leads, insurance tracking |
| Propertyware (RealPage) | Rent collection + screening + vendor portal + firma vía DocuSign; mínimo US$250/mes |
| SimplifyEm / MRI Software | Presupuesto (≤5 unidades) / comercial e inversión inmobiliaria |

RPM Pro (landing de largo plazo): inventario con estados Available/Leased/Archived,
lease management (términos, month-to-month, documentos), cobro vía Stripe (invoices),
service requests/work orders y tenant portal en un solo registro con el inventario.

## Campo a campo vs CCCBR

| Capacidad | Property PMS (fuentes) | CCCBR observado | Brecha |
|---|---|---|---|
| Pipeline de leads | Fuente, historial, tareas, etapa, tours calendarizados | Contacto/ofertas/chat sin pipeline formal | Sin conversión ni atribución medibles |
| Screening | Aplicación + verificación de ingresos/compliance | Sin calificación del tenant | Una oferta aceptada ≠ tenant calificado |
| Contrato | Templates por jurisdicción + e-signature (DocuSign) | Sin contrato de alquiler | Brecha central de la capa transaccional |
| Cobro | Online con fees explícitos + financial reporting | Sin pago/invoicing de renta | Brecha central |
| Depósito | **Sin módulo descrito en el corpus** (solo un título relacionado en Investopedia) | Sin depósito documentado | No afirmable desde estas fuentes |
| Post-firma | Accounting/taxes, maintenance + vendor portal, tenant portal, renovaciones | Ausente | Discovery cubre, como mucho, listing/lead |

## Veredicto

Los Property PMS son la referencia de capacidad de **alquiler largo plazo completo**
(pre + post lease). Contra ese estándar, el gap de CCCBR no es de discovery sino de
todo lo posterior al contacto: pipeline/tours/screening, contrato, cobro,
contabilidad, mantenimiento, portal y renovaciones — con el depósito sin evidencia
en el corpus. Precios y marcos legales de estas fuentes son US; no transferibles
sin más a Costa Rica.

## Hipótesis Soroban propio (transversal)

Acá la hipótesis sí muerde: rent collection, depósito y tenant portal **son** flujos de custodia. Un escrow Soroban propio reemplazaría el riel de cobro (tipo Stripe), pero exige contratos auditados, operación multisig, conversión colones/USDC y encaje legal CR — exactamente la fase nueva que el precedente Fidu evitó. Ver [Hipótesis Soroban](/docs/gap-analysis/soroban-propio).
