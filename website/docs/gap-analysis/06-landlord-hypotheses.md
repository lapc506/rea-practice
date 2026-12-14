---
title: Hipótesis landlord — screening, contrato y cobro
sidebar_label: Hipótesis landlord
sidebar_position: 6
---

# Hipótesis landlord — los dolores que nadie cubre

> Hipótesis de gap formuladas tras scrape con Scrapling (Fetcher, 2026-12-13) del stack
> de landlord de Avail. La pregunta que responden: ¿algún competidor revisado —o el
> agente inmobiliario típico de CCCBR— ayuda al arrendador/inquilino en los tres dolores
> críticos posteriores al match? La evidencia reunida dice que no: cubren buscar, publicar
> y mostrar; no verifican al inquilino, no generan el contrato y no cobran la renta.

## Cómo se verificó la ausencia en CCCBR

La API reconstruida (118 operaciones en `openapi.json`) no contiene ningún término de
screening, background/credit check, lease agreement ni rent collection (grep sin
matches). El flujo observable de CCCBR termina en contacto/oferta entre partes vía
agentes; después del match, arrendador e inquilino quedan solos con los tres dolores
siguientes. La referencia de cómo se ve «cubierto» es el stack de Avail (EE. UU.), citado
por feature, no como competidor directo en Costa Rica.

## H-L1. Tenant Background Check — verificar al inquilino antes de firmar

- **Dolor:** elegir inquilino es la decisión de mayor riesgo del arrendador: impago,
  desalojo y daños cuestan meses de renta. Sin verificación, el agente solo puede
  transmitir confianza por chat.
- **Cómo se ve cubierto (Avail, scrapeado):** screening con TransUnion —reporte de
  crédito completo (score, trade-lines, deudas), historial criminal nacional y búsqueda
  de desalojos por estado— más aplicación de renta integrada, verificación de ingresos y
  mensajes de cumplimiento pre-redactados. El costo del screening lo paga el landlord o
  el aplicante a elección; el perfil del inquilino puede reutilizarse entre landlords.
- **Hipótesis:** si CCCBR/agentes incorporaran verificación (o la derivaran a un
  proveedor), bajaría el riesgo percibido de alquilar y subiría la conversión de
  ofertas a contratos. Es falsable: basta revisar si algún competidor de la matriz
  siguiente ofrece screening como feature — ninguno lo mostró en la evidencia pública.
- **Riesgo legal/datos:** screening maneja datos sensibles (crédito, historial). En CR
  exige consentimiento y una fuente local de datos crediticios/empadronamiento; el
  modelo TransUnion/SSN no traslada directo.

## H-L2. Rental Lease Agreement Templates — contrato válido por jurisdicción, firmado digital

- **Dolor:** el contrato es donde el alquiler se vuelve exigible. Un template genérico
  no cumple la ley local (en CR, la Ley 7527) y un contrato en papel se pierde, no se
  renueva ni se prueba.
- **Cómo se ve cubierto (Avail, scrapeado):** templates revisados por abogados,
  específicos por estado con disclosures obligatorios automáticos (Local Assist: radón,
  moho, plomo), plazos anual/mes a mes/customizables, depósito y fees parametrizables,
  firma electrónica y recordatorios de expiración para renovar; también firma digital
  de un lease propio subido por el landlord.
- **Hipótesis:** CCCBR no genera ni firma contratos (su capa legal ya documentada
  concluye que la app no resuelve contrato/depósito/pago/entrega); ningún competidor
  revisado entrega lease templates de CR salvo la firma electrónica genérica de WebProp
  (feature de su plan Pro, sin templates de ley costarricense observados). El gap no es
  «firmar un PDF»: es el template conforme a Ley 7527 + depósito + renovación.
- **Cómo verificar:** revisar en las olas de verificación de API docs si algún PRM
  potencial ofrece lease generation con jurisdicción CR; hoy la evidencia es negativa.

## H-L3. Online Rent Collection — cobrar la renta todos los meses, con mora y evidencia

- **Dolor:** cobrar puntualmente, registrar pagos, aplicar mora y probar el historial
  de pago del inquilino es trabajo mensual invisible para cualquier marketplace.
- **Cómo se ve cubierto (Avail, scrapeado):** listas de pago para renta/depósitos/fees,
  tracking de procesados vs no pagados, late fees automatizados, recordatorios,
  pago programable por el inquilino, split entre roommates, reporte de pagos puntuales
  a credit bureaus (CreditBoost) y desembolso en 1–3 días vía FastPay (débito/crédito/
  cuenta bancaria, conexión Plaid).
- **Hipótesis:** es el dolor con más valor recurrente: se paga **todos los meses**, no
  una vez por match. Ningún competidor revisado lo cubre para alquiler mensual en CR:
  Chozi deriva a contacto, Lendara escrowa hitos de inversión (no renta de inquilino),
  PriceLabs/Cloudbeds cobran pricing/hotelero, xAmplify es Partner CRM. El único
  «sí» de categoría sería el Property PMS enterprise (rent collection es su núcleo en
  EE. UU.), pero no es un competidor CR observado ni está verificado feature por feature.
- **Riesgo local:** cobrar en colones vía SINPE/banco ≠ colectar USDC de un escrow; el
  riel local (transferencias, sinpe, tarjetas) y la conciliación son el producto real,
  no el botón de pago.

## Matriz de cobertura (evidencia pública revisada)

| Actor | Screening | Lease / contrato | Cobro de renta |
|---|---|---|---|
| CCCBR (API reconstruida) | No | No | No |
| Chozi | No | No | No (deriva a WhatsApp) |
| Lendara | No | No (acuerdo on-chain de inversión, no lease) | No (hitos de financiamiento) |
| Grok Bot Directory | No | No | No (pricing) |
| PriceLabs (+ PMS de su lista) | No observado | No observado | A verificar por vendor (olas API en curso) |
| Cloudbeds | No (hotel) | No | Cobro hotelero, no renta mensual |
| Webprop | No | Parcial: firma electrónica (sin template Ley 7527 observado) | No (CRM/suscripción Dodo) |
| xAmplify | No | No | No (Partner CRM) |
| Property PMS (categoría enterprise) | A verificar | A verificar | Sí en categoría EE. UU.; no verificado en CR |
| Avail (referencia, fuera de CR) | Sí | Sí (por estado) | Sí |

## Conclusión de la sección

El match inmobiliario es la parte visible; screening, contrato y cobro son el costado
operativo que sostiene la relación por meses. Ni la API de CCCBR ni sus competidores
directos revisados venden esa continuidad: ahí está el gap de hipótesis landlord —
verificable feature por feature en las olas de API docs ya lanzadas (PriceLabs) y
extensible al resto de competidores con la misma rúbrica.
