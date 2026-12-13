---
id: soroban-propio
title: Hipótesis Soroban propio
sidebar_label: Hipótesis Soroban propio
sidebar_position: 1
---

# Hipótesis Soroban propio — ¿puede CCCBR reemplazar Trustless Work con contratos propios?

> Hipótesis **transversal** (aplica a todo competidor, no solo a Lendara): CCCBR
> construye y opera sus propios smart contracts Soroban para la custodia de
> alquiler/depósito, eliminando la dependencia de las API keys de Trustless Work.
> Evidencia: [RE del SDK `@lendara/sdk`](/docs/labs/competitors-research/lendara-sdk/RESULTADOS)
> y [precedente Fidu + SOW](/docs/labs/competitors-research/fidu-soroban/RESULTADOS);
> detalle por competidor en las páginas «CCCBR vs XYZ» del Gap Analysis (cada una trae
> su sección «Hipótesis Soroban propio (transversal)»).

## Determinación (resumen)

1. **Sin Trustless Work no hay escrow Lendara.** El SDK delega todo el ciclo
   (deploy multi-release, fondeo, milestones, disputa, envío como relayer) en
   **12 rutas REST** con `x-api-key`; sobre Soroban RPC solo hace **lecturas
   simuladas** y un builder genérico de XDR sin firmar. Sin API key, el primer
   `fetch` falla duro y **no existe fallback** a Soroban directo (el paquete no
   trae factory ni ABI del escrow). `buyTokens()` es un stub que lanza error.
2. **Reemplazarla = construir la plataforma**: contratos Soroban (escrow
   multi-release con factory/roles/fee; token/sale/vault si se conserva la
   superficie), backend propio con las 12 rutas y auth por organización,
   submitter/indexer de eventos (confirmaciones), operación mainnet (multisig
   de settlement, sponsorship) y **auditoría de seguridad** antes de custodiar
   dinero real. La firma sigue siempre en la wallet del usuario.
3. **El precedente Fidu no prueba la custodia propia**: su contrato `Domi Lease`
   (Soroban SDK 30, testnet) es de **registro** (acuerdo por hash, pago de renta,
   evidencia, decisiones); la custodia del depósito siguió en Trustless Work
   (`single-release/v2`) y su SOW Instawards (30 días, US$5.000 / 155 h, con solo
   12 h de migración TW) planea mainnet **«without deploying a custom contract»**,
   con **cero horas declaradas** para un escrow de custodia propio/auditable.

## Aplicación a TODO (matriz transversal)

| Competidor | ¿Contratos Soroban propios reemplazan algo suyo? |
|---|---|
| **Chozi** | No en su núcleo (marketplace SSR/API de búsqueda): solo una capa opcional de depósito/pago que hoy nadie cobra on-chain. Su dual/moneda seguirían off-chain |
| **Lendara** | **Sí, es el caso central**: sin TW desaparecen deploy/milestones/relayer/indexer; hay que construirlos (ver arriba) |
| **Grok Bot Directory** | No: es un patrón de pricing nightly (min/max + objetivo). Un oracle/contrato no lo valida ni lo integra; a lo sumo inspiraría bandas de precio mensuales |
| **PriceLabs** | No reemplaza su motor de precios ni su sync con PMS. Un escrow propio sería solo el riel de cobro, nunca la fuente de precios por duración |
| **Cloudbeds** | No: RMS hotelero (pricing/canales/forecast). Los contratos no aportan pricing ni distribución |
| **Webprop** | No: CRM/billing de suscripción (Dodo) y firma electrónica off-chain. A lo sumo, registro de evidencias por hash estilo Fidu |
| **xAmplify** | No: Partner CRM. Ni siquiera es dominio inmobiliario; solo se rescata el patrón de ID externo por sistema |
| **Property PMS** | **Donde más aplica**: rent collection, depósito y tenant portal son flujos de custodia. Un escrow propio reemplazaría el riel (tipo Stripe) pero exige auditoría, operación y encaje legal/moneda local CR |

## Fases si se quisiera perseguir (orden de menor riesgo)

1. **Registro on-chain estilo Fidu**: acuerdo por hash, ledger de renta, evidencia
   por hash, historial — sin custodiar depósitos. Custodia fuera de cadena/TW.
2. **Custodia testnet**: escrow propio de depósito con hitos, roles y disputa;
   backend + indexer propios; multisig de operación.
3. **Auditoría + mainnet**: revisión de seguridad independiente, llaves de
   settlement, sponsorship y monitoreo/reconciliación, antes de dinero real.

Quedan fuera de cualquier contrato: la validez legal del contrato de alquiler en CR,
la moneda local (colones/SINPE frente a USDC/XLM con su conversión) y la custodia
operativa de llaves. El «ahorro» de no depender de la API de TW se cambia por costo
operativo y riesgo propios — por eso esto es una **hipótesis de arquitectura** con
fase de auditoría obligatoria, no una integración menor.
