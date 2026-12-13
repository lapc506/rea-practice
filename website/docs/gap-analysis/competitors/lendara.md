---
title: CCCBR vs Lendara
sidebar_label: CCCBR vs Lendara
sidebar_position: 2
---

# CCCBR vs Lendara

> Adyacente, no rival de marketplace. Evidencia: `labs/competitors-research/lendara/RESULTADOS.md`
> (solo lectura documental del ejemplo GitBook; ninguna llamada ejecutada, sin wallets ni firmas).

## Qué es

Protocolo/SDK de **inversión on-chain** (`@lendara/sdk`, `LendaraClient`). Su ejemplo
`real-estate-rental` muestra el ciclo completo de inversión de un proyecto de alquiler:
se financia un complejo de 12 unidades con 100.000 USDC (ROI esperado 10 % anual),
un escrow libera fondos por hitos y los inversores reciben retornos trimestrales.
No hay anuncio, búsqueda, contrato con inquilino ni precio mensual de renta.

## Llamadas del ejemplo (SDK, no HTTP de negocio)

La doc no expone endpoints REST: expone llamadas `client.*` y dos on-chain en comentarios.
En la carga de la página (68 requests) **no se observó** ningún host API de
Lendara/TrustlessWork ni RPC de negocio — solo el contenido GitBook (SSR/RSC).

| Paso | Llamada | Efecto según la doc |
|---|---|---|
| 1 | `createProject({templateId:"real-estate-rental", name, description, totalAmount, roiPercentage, addresses})` | Crear proyecto (100.000 USDC, ROI 10, roles) |
| 2 | `createEscrow(..., {platformFee: 2})` → `escrowContractId` | Escrow con milestones; fee de plataforma 2 % |
| 3 | `token_sale.buy()` (comentario) | Inversores compran con USDC (ronda 30 días) |
| 4 | `updateMilestoneStatus` → `approveMilestone` → `releaseMilestoneFunds` | Hitos 0 adquisición 70 %, 1 renovación 20 %, 2 reserva 10 % |
| 5 | `updateMilestoneStatus(..., 3, "completed", ipfs://…)` | Retornos trimestrales (Q1 = 25 % del retorno) |
| 6 | `previewClaim(...)` / `vault.claim()` (comentario) | El inversor quema tokens y recibe USDC |

Actores: `operator` (property manager), `verificationAgent`, `poolManager`,
`arbitrator`, `platform` + inversores. **No hay inquilino ni propietario** como rol:
la renta es la fuente del ROI que recauda el operator, no un contrato locador–locatario.
Red: solo dice `network:"testnet"` (sin chain afirmada; direcciones `G…` e `unsignedXdr`
placeholders, evidencia IPFS placeholder, API key de TrustlessWork placeholder).

## Campo a campo vs CCCBR

| Campo | Lendara (ejemplo) | CCCBR | Lectura |
|---|---|---|---|
| Propiedad | Solo `name`+`description` en prosa («12-unit building») | Pierde `private_area`/unidades y 360 frente a WASI | Lendara tampoco modela superficie ni fotos |
| Renta/contrato | Retorno trimestral al inversor; sin precio mensual ni contrato | Sin contrato/pago/depósito | No cierra la capa transaccional de CCCBR |
| Depósito | Inexistente (el hito «reserva operativa» es del proyecto) | Sin depósito documentado | Brecha compartida |
| Owner/comisión | Roles de protocolo; `platformFee: 2` = fee 2 % sobre inversión | Owner/comisión WASI no expuestos | Conceptos distintos: fee ≠ comisión de venta/alquiler |
| Pago/token | USDC end-to-end (compra de tokens, `vault.claim`) | Sin pago | Riel de inversión tokenizada, no cobro de alquiler en colones |
| ID externo | `escrowContractId` / vault del proyecto | Sin `id_property` externo verificable | Identidades on-chain sin puente con un listado |

## Veredicto

Lendara es un **competidor adyacente de rieles de pago/inversión**, no un marketplace
rival. Lo aprovechable para CCCBR es el patrón **escrow por hitos + vault + fee** como
referencia de contrato/pago, no su modelo de propiedad. Adopción directa no verificable
desde la doc: testnet, API key, wallets firmando XDR y placeholders en todo el ejemplo.
