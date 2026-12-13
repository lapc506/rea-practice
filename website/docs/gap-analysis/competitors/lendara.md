---
title: CCCBR vs Lendara
sidebar_label: CCCBR vs Lendara
sidebar_position: 2
---

# CCCBR vs Lendara

> Adyacente, no rival de marketplace. Evidencia: `website/docs/labs/competitors-research/lendara/RESULTADOS.md`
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

## ¿Sin Trustless Work? Programar Soroban propio (determinación)

Reverse-engineering del paquete npm `@lendara/sdk@0.1.0` (26 KB, metodología REA para
managed code: desempaquetar sin ejecutar, `.d.ts` como metadatos, strings/endpoints por
`grep`) y del precedente Fidu (repo Soroban propio + SOW Instawards en PDF). Evidencia
completa navegable: [SDK REA](/docs/labs/competitors-research/lendara-sdk/RESULTADOS) y
[Fidu + SOW](/docs/labs/competitors-research/fidu-soroban/RESULTADOS).

**Qué es realmente el SDK:** un cliente **delegado en Trustless Work**. El ciclo del
escrow (deploy multi-release, fondeo, milestones, disputa, envío de la tx firmada) va
a **12 rutas REST** de TW (`tw-client.js`, header `x-api-key`) que devuelven XDR sin
firmar para que firme la wallet (Freighter en el ejemplo) y vuelva a TW como relayer
(`POST /helper/send-transaction`). Sobre Soroban RPC solo hay **lecturas simuladas**
(Token/Sale/Vault/Reporter) y un builder genérico de XDR; `buyTokens()` es un *stub*
que lanza error y `updateMilestoneStatus` descarta el XDR que devuelve TW. Sin
dependencias `@trustlesswork/*`: es un wrapper `fetch` artesanal. Sin polling,
reintentos ni indexer en el paquete.

**Si CCCBR elimina la Trustless Work API key, no cambia una clave: pierde el núcleo.**
Al primer `fetch` (x-api-key inválido) todo el flujo de escrow falla con error duro,
**sin fallback a Soroban directo** (el paquete no trae factory ni ABI del escrow TW).
Lo único reutilizable sin TW son las piezas locales: templates/roles (el JSON de
config del escrow), formateo USDC, hash de evidencia, las lecturas simuladas (si los
contratos equivalentes estuvieran desplegados con los mismos métodos) y el builder
genérico de XDR. Se pierde exactamente **deploy + fondeo + milestones + relayer +
indexado de escrows/balances**.

**Lo que habría que construir para reemplazarlo:**

| Pieza | Trabajo |
|---|---|
| Contratos Soroban propios | Escrow multi-release (factory que devuelva `contractId`+XDR, roles operator/approver/releaseSigner/disputeResolver/plataforma, milestones con montos/receptores, fee) y, si se mantiene la superficie Lendara, token/sale/vault/reporter con los métodos que leen los wrappers |
| Backend propio | Reemplazar las 12 rutas TW (deploy, operaciones de milestone, `send-transaction` como relayer o submit directo al RPC, consultas por rol/contrato, trustline) con auth por API key por organización |
| Firma e indexer | Firma siempre en wallet del usuario (el SDK nunca custodia claves); hacen falta listener de eventos/confirmación y estados que hoy TW resuelve server-side |
| Operación mainnet | Cuentas admin/multisig de settlement, sponsorship de fees, upgrade policy, monitoreo — y **auditoría de seguridad** antes de custodiar dinero real |

**El precedente Fidu acota el entusiasmo:** Fidu sí programó un contrato Soroban propio
(`Domi Lease`, SDK 30, testnet, 64 tests contados sin ejecutar), pero es un contrato de
**registro/ledger** (acuerdo por hash, `pay_rent` con transferencia USDC/XLM, pago
externo por `receipt_hash`, evidencia, decisiones, mora): **la custodia del depósito
sigue en Trustless Work** (`single-release/v2` vía API server-side) y `record_deposit_outcome`
solo *registra* el reparto ya liberado por TW (validación de split de 7 líneas, sin
vault ni release/dispute propios). Peor para la tesis «hagamos el contrato»: su SOW
Instawards fondeado (30 días, US$5.000 / 155 h para mainnet+marketplace+admin) planea
lanzar en mainnet **«without deploying a custom contract»** (registros en DB + pagos
verificables por hash de tx), con solo **12 h** para migrar la integración TW — y
**cero horas declaradas** para diseñar/auditar un escrow de custodia propio.

**Determinación para CCCBR:** (1) sin Trustless Work no hay escrow Lendara — hay que
escribir contratos + backend + indexer + operación, como fase nueva con auditoría,
no como reemplazo de credencial; (2) el patrón de menor riesgo probado por Fidu es
empezar por el **registro** (acuerdo/renta/evidencia/historial on-chain, custodia
fuera de cadena o en TW), dejando la custodia propia para una segunda fase auditada;
(3) aun así quedan fuera del contrato el contrato de alquiler y su validez legal CR,
la moneda local (colones/SINPE frente a USDC/XLM) y la custodia de llaves — el
«ahorro» de no pagar la API de TW se cambia por costo operativo y riesgo propios.

## Veredicto

Lendara es un **competidor adyacente de rieles de pago/inversión**, no un marketplace
rival. Lo aprovechable para CCCBR es el patrón **escrow por hitos + vault + fee** como
referencia de contrato/pago, no su modelo de propiedad. Adopción directa no verificable
desde la doc: testnet, API key, wallets firmando XDR y placeholders en todo el ejemplo.
Y sin esa API key, directamente **no hay escrow**: reemplazarla es construir la
plataforma de escrow (sección anterior), no configurar otra clave.
