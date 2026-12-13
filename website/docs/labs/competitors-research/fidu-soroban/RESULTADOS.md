# Fidu — Soroban propio + SOW Instawards

Slice: precedente Fidu para la pregunta madre de CCCBR —qué pasaría si se
programan smart contracts Soroban propios en lugar de depender de Trustless
Work—. Fuentes únicas: repo `alejandroqueru/fidu` y su PDF de SOW Instawards.
Solo lectura de código: no se ejecutaron builds ni tests.

## 1. Resumen ejecutivo

- **Sí probó un contrato Soroban propio, pero no la custodia del depósito.**
  Desplegó en testnet `Domi Lease` (Soroban SDK 30) para acuerdo, renta,
  pagos externos, evidencia, decisiones e historial. El depósito sigue en un
  escrow `single-release` de Trustless Work (uno por lease), vía API con
  `apiKey` server-side y firma del worker.
- `pay_rent` sí mueve dinero on-chain propio (transferencia del token
  USDC/XLM inquilino → arrendador), pero `record_deposit_outcome` solo
  *registra* una vez cómo se repartió el depósito liberado por Trustless
  Work: el módulo de depósito es una validación de split de 7 líneas, sin
  vault, sin `fund`/`release`/`dispute` propios.
- El SOW Instawards **no financia un contrato de custodia propio**: planea
  lanzar en mainnet «without deploying a custom contract», llevando los
  registros del lease a la base de producción y verificando pagos por hash
  de transacción (§4.1, págs. 2–3).
- El precedente reusable para CCCBR es, entonces, el contrato de
  *registro/ledger* (términos con hash, renta, evidencia, stats, eventos),
  no un escrow de custodia reemplazo de Trustless Work.
- Orden de magnitud anclado en el SOW: mainnet + marketplace + consola
  admin = 155 h / USD 5.000 en 30 días (§4.2/§5, págs. 3–6), con solo 12 h
  para migrar la integración Trustless Work a mainnet. No hay horas
  declaradas para escribir/auditar un escrow Soroban de custodia propio.

## 2. Método y fuentes

| Artefacto | Valor |
|---|---|
| Clon shallow (`--depth 1`) | `/tmp/opencode/fidu-rea` |
| Commit HEAD | `1ee13c2751e72f30789da0d16276f1a575c51b2f1f6711d101f5728cdf783314` (2026‑12‑10, «Fix link to Instaward SOW document») |
| PDF SOW (crudo) | `https://raw.githubusercontent.com/alejandroqueru/fidu/main/Fidu%20-%20Instawards%20SOW.pdf` → `/tmp/opencode/fidu-rea/Fidu-SOW-Instawards.pdf`; 154075 bytes, 8 págs., md5 `e968040fd55cd6edfa3fe9212465ea7d` (idéntico al PDF ya presente en el clon) |
| Conversión PDF | `uvx --from "markitdown[pdf]" markitdown` → 12377 bytes; control cruzado `pdftotext -layout` → 22250 bytes |
| Derivado guardado | `website/docs/labs/competitors-research/fidu-soroban/raw/fidu-sow-markitdown.md` (12544 bytes, menos de 200 KB), con **redacción de contactos**: email y nombres de personas reemplazados por `[REDACTED_EMAIL]`/`[REDACTED_PERSON]`; se conservan roles (§1 del SOW: builder/contacto principal, segundo builder, ambassador chapter lead) |
| Grep de acoplamiento | Sobre fuentes `.ts/.tsx/.rs/.md/.toml/.sql/.env.example` excl. `.git`/`node_modules`/`package-lock.json`: `trustless` 52 hits/15 archivos, `apiKey` 13/6, `horizon` 85/16 (incl. 5 falsos positivos `horizontal`), `soroban-rpc` 0 literal, `stellar` 256/75. El RPC Soroban entra por env `NEXT_PUBLIC_STELLAR_RPC_URL` + `@stellar/stellar-sdk` |
| Ejecución | Ninguna: sin `cargo build/test`, sin `npm install/test`. Solo manifest + lectura |

El SOW declara fecha de envío 08/12/2026 e inicio de sprint sugerido
16/12/2026 (§1, pág. 1).

## 3. Repo

### 3.1 Stack

- Monorepo npm workspaces (`package.json` raíz): `apps/app` (Next.js 16 /
  React 19, pantallas y firma en navegador), `apps/backend` (Hono, API +
  worker de plazos), `apps/landing` (Next.js, sitio público), `packages/`
  (`domain` = reglas puras TS sin imports de Trustless Work/Supabase/
  Stellar/HTTP según `AGENTS.md`; `lease-client` = cliente TS generado),
  `scripts/` (deploy/testnet), `supabase/migrations`, `contracts/`.
- Contratos: workspace Cargo con un solo miembro, `lease` (`domi-lease`
  0.1.0, edition 2021, `cdylib`+`rlib`); `soroban-sdk = "30.0.0"` en
  `[workspace.dependencies]` (`contracts/Cargo.toml`); dev-dependency con
  `testutils`. Release: `opt-level="z"`, `overflow-checks=true`,
  `panic="abort"`, `lto=true`. El script de deploy compila a
  `target/wasm32v1-none/release/domi_lease.wasm` (`scripts/deploy/lease.ts`).
  Dirección testnet publicada en `contracts/README.md`:
  `CAH77P4RZLVEWLKJHZMWUAEKHXOURIXBIUOLLKILYFDIJP6YOFXQHRWY`
  (plataforma = llave de mediación, operador = llave del worker, monedas
  USDC/XLM testnet).
- Backend/frontend Stellar: `@stellar/stellar-sdk ^16.4.1` en app, backend,
  lease-client y scripts. Wallets: `@cavos/kit` y
  `@creit.tech/stellar-wallets-kit` (Freighter) en `apps/app`.

### 3.2 Contratos: un solo contrato propio, `Domi Lease`

Déclaración explícita del repo (`contracts/README.md`): «acuerdo del
alquiler, pago de renta, confirmación de pagos externos, decisiones de la
plataforma, registro de evidencia, multa por atraso, destino del depósito
e historial. **No toca el depósito (eso es de Trustless Work)**». El
«guardián del reparto» on-chain se descartó porque Trustless Work solo
acepta direcciones `G…` como `disputeResolver` (misma fuente).

Funciones públicas (`contracts/lease/src/lib.rs`, 365 líneas; 8 `require_auth`):

| Función | Auth | Qué hace |
|---|---|---|
| `__constructor(platform, operator, usdc, xlm)` | — (deploy) | Guarda config en storage *instance*: plataforma, operador, contratos token USDC/XLM |
| `propose_lease(lease_id, terms)` | Arrendador | Valida términos y guarda `LeaseRecord` en estado `Proposed` con `PaymentStats` en cero |
| `accept_lease(lease_id, rules_hash)` | Inquilino | Exige hash idéntico al propuesto → estado `Agreed`, `agreed_at` |
| `pay_rent(lease_id, month)` | Inquilino | `TokenClient::transfer(inquilino → arrendador, rent)` del token configurado; registra pago a tiempo/mora |
| `confirm_external_payment(lease_id, month, paid_at, receipt_hash)` | Arrendador | Registra pago fuera de la app (SINPE/transferencia) con hash de comprobante |
| `record_payment_decision(…)` | Plataforma | Registra pago externo no confirmado, con `receipt_hash` + `reason_hash` |
| `record_claim_decision(lease_id, claim_id, reason_hash)` | Plataforma | Decisión sobre reclamo; inmutable (`DecisionExists` si se repite) |
| `record_evidence(lease_id, by, kind, hash)` | Arrendador o inquilino | Hash de inventario entrada/salida o reclamo (`EvidenceKind`); deduplica por hash |
| `record_deposit_outcome(lease_id, escrow, to_tenant, to_landlord)` | Operador (worker) | **Solo registra** el destino del depósito ya liberado: una sola vez, suma ≤ depósito (`deposit::is_valid_split`, `deposit.rs`) |
| `late_fee`, `lease`, `payment`, `evidence`, `claim_decision`, `deposit_outcome` | Lectura | Multa pactada e historial (meses pagados, a tiempo, vía) |

Módulos (`contracts/lease/src/`, 1010 líneas sin tests): `lib.rs`
(frontera pública), `storage.rs` (198: enum `DataKey`, TTL),
`types.rs` (113: `LeaseTerms{landlord, tenant, currency Usdc|Xlm, rent,
deposit, payment_day, first/last_month AAAAMM, review_days, claim_days,
late_fee None|Fixed|Percent, grace_days, rules_hash}`), `events.rs` (133),
`rent.rs` (86: deadline `due + (grace_days+1)`, multa bps con aritmética
chequeada), `calendar.rs` (54: meses/febrero bisiesto), `terms.rs` (27:
partes distintas, montos > 0, percent ≤ 10000 bps), `deposit.rs` (7),
`errors.rs` (27: 20 errores tipados, sin `panic!`/`unwrap`).

Storage: `instance` para config; `persistent` para `Lease`/`Deposit`/
`Payment`/`Evidence`/`Decision` con `extend_ttl` (umbral 60 días, extensión
120 días; `DAY_IN_LEDGERS=17280`).

Eventos (6, `#[contractevent]` con topic `lease_id`): `LeaseProposed`,
`LeaseAgreed`, `RentRecorded` (topic extra `month`), `EvidenceRecorded`,
`ClaimDecided`, `DepositSettled`.

Tests Rust: **64 `#[test]`** en `contracts/lease/src/tests/`
(`rent` 22, `agreement` 14, `decisions` 8, `deposit` 8, `evidence` 8,
`calendar` 4; `mod`/`setup` 0) — contados por lectura, **no ejecutados**.

Roles/admin/upgrade: tres roles —arrendador/inquilino por lease, más
`platform` (mediación) y `operator` (worker) fijados en el constructor—;
sin setters de admin y **sin upgradeability** (directriz explícita en
`contracts/AGENTS.md`: «no upgradeability, admin backdoors»); `require_auth`
de quien firma/pierde en cada función. El backend construye XDR sin firmar
con el cliente generado (`packages/lease-client`, `lease-chain.ts`) para
que firme el usuario en su wallet; el operador firma server-side solo
`record_deposit_outcome` (y el worker firma ante Trustless Work).

Deploy: `scripts/deploy/lease.ts` (`stellar contract build`,
`stellar contract deploy --wasm … --source-account domi-deployer
--network testnet`, constructor con llaves de mediación/worker y contratos
USDC/XLM testnet) y regenera el cliente TS.

### 3.3 Qué sigue delegado (on-chain propio vs. externo)

| Pieza | Implementación propia | Delegado a |
|---|---|---|
| Custodia/liberación/disputa del depósito | Solo registro del outcome | **Trustless Work** `single-release/v2`: `deploy`/`fund` (XDR sin firmar para el fondeador)/`approve-and-release-milestones`/`dispute`/`resolve-dispute` + envío vía `/stellar/send-transaction`; envs `TRUSTLESS_WORK_API_URL` (default beta) y `TRUSTLESS_WORK_API_KEY`, header `x-api-key` server-only (`escrow-service.ts`, 132 líneas). Roles: approver/platform/releaseSigner = worker, serviceProvider = arrendador, receiver = inquilino, disputeResolver = cuenta de settlement, un milestone «Fin del alquiler» |
| Acuerdo/renta/evidencia/decisiones/historial | Contrato `Domi Lease` + cliente generado | — |
| Datos personales, fotos, recibos | En Supabase (Postgres/Drizzle + Storage); on-chain solo hashes/montos/estados | **Supabase** (envs `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`) |
| RPC Soroban / Horizon | — | `NEXT_PUBLIC_STELLAR_RPC_URL` (testnet `soroban-testnet.stellar.org`); `STELLAR_HORIZON_URL` (saldos, signers de cuentas settlement, submit, conversiones USDC) vía `@stellar/stellar-sdk` |
| Cuentas settlement multisig + fee sponsorship | Lógica backend (`settlement-accounts.ts`, `fee-bump-submitter.ts`) | Cuentas Stellar `G…` vía Horizon; llave sponsor server-side (`SPONSOR_SECRET_KEY`) |
| Firma de usuario | — | Wallets en navegador: Cavos / Freighter; el SOW además planea **Privy** (0 hits en el repo: es futuro, no código actual) |
| Rampa tarjeta/efectivo | Código MoonPay presente (`lib/moonpay`, `/ramps`, envs `MOONPAY_*`, `RAMPS_MOCK`) | MoonPay (y mock); producción explícitamente fuera del SOW (§4.1, pág. 3) |
| Token | `TokenClient` sobre contratos configurados | USDC (SAC, issuer por env) y XLM nativo (SAC) en testnet |

Conclusión del mapeo: lo programado on-chain propio es el *registro* del
alquiler y el pago de renta; la *custodia* del depósito —la pieza que
reemplazaría a Trustless Work— sigue delegada por completo.

## 4. SOW Instawards

Documento: «Instawards Statement of Work (SOW) — 30-Day Scoped
Engagement». Problema (§3, págs. 1–2): todo está en testnet (escrows,
cuentas multisig, rentas, wallets), el lease solo nace de invitación
privada, y no hay consola admin en mainnet. Objetivo a 30 días (§3,
pág. 2): Fidu en mainnet con escrows Trustless Work, cuentas multisig de
settlement por split, renta USDC, marketplace público y consola admin.

### 4.1 Alcance por entregable (§4.1, págs. 2–3)

- **Entregable 1 — Mainnet Migration.** Migrar la integración Trustless
  Work a mainnet (`deploy`, `fund`, `release`, `dispute`, `resolve`);
  crear llaves mainnet y cuentas multisig de settlement que firman cada
  split; mover acuerdos/historial/evidencia a la DB de producción
  guardando hash de cada pago y de cada evidencia; renta USDC directa
  verificada en mainnet por monto/destino/hash; wallets embebidas **Privy**
  (login Google, firma de escrow/pagos, Fidu cubre fees); deploy de app/
  backend/worker y test E2E del ciclo completo. Justificación textual
  (págs. 2–3): «Keeping lease records in the database lets Fidu launch on
  mainnet **without deploying a custom contract**, while every payment can
  still be verified on Stellar Expert through its transaction hash».
- **Entregable 2 — Apartment Marketplace.** Publicación de listings
  (fotos, ubicación, renta, depósito, reglas), página pública con búsqueda/
  filtros (ubicación, precio, fecha de ingreso), página de listing con
  reglas y aviso de escrow, flujo request-to-rent (Privy o wallet Stellar)
  que al aceptarse crea el lease con su escrow en mainnet, dashboard de
  gestión.
- **Entregable 3 (opcional) — Admin Console.** Acceso por rol con sesión
  firmada por wallet; overview de leases/escrows con saldos/estado leídos
  de mainnet; signers de settlement y saldos sponsor/worker; log de corridas
  del worker y tx fallidas con alertas; chequeo de reconciliación
  escrow-en-mainnet vs. estado en DB.
- **Fuera de alcance explícito** (pág. 3): rampas con tarjeta/efectivo en
  producción (MoonPay, MoneyGram), yield sobre depósitos, app móvil nativa
  (Fidu es web mobile-first).

### 4.2 Timeline (§5.1, págs. 5–6)

| Semana | Trabajo planeado | Salida esperada |
|---|---|---|
| 1 | Llaves mainnet + multisig settlement; migración TW a mainnet; lease records a DB prod | Primer escrow y primera cuenta settlement en mainnet; records en DB prod |
| 2 | Verificación on-chain de renta; Privy + fee sponsorship; deploy prod | App en mainnet; ciclo de lease completo testeado (depósito, renta, devolución) |
| 3 | Marketplace: modelo, publicación, página pública + filtros, request-to-rent, dashboard | Marketplace en vivo; lease de prueba desde un listing con escrow en mainnet |
| 4 | Consola admin; QA/arreglos/validación de los 3 entregables; paquete de evidencia | Consola con leases de mainnet; evidencia con links y tx |

### 4.3 Esfuerzo y presupuesto declarados (§4.2, págs. 3–5)

Solicita **USD 5.000 en XLM** (tasa USD 30/h, §4.2 pág. 5). Perfiles en el
presupuesto: Stellar/Backend Engineer y Full-Stack Developers (2
combinados); nombres de personas del equipo/contacto redactados aquí
(roles en §1, pág. 1).

| Entregable | Fee fijo | Horas declaradas | Detalle de horas |
|---|---|---|---|
| 1 Mainnet Migration | USD 2.250 | 75 h | Stellar/Backend (35 h): schema DB prod 10, verificación de renta on-chain 8, llaves+multisig mainnet 8, tests de seguridad de flujos escrow/settlement 6, test ciclo completo 3. Full-stack ×2 (40 h): **migrar TW a mainnet 12**, Privy 12, fee sponsorship 6, deploy prod 10 |
| 2 Marketplace | USD 1.500 | 50 h | Full-stack ×2: modelo/endpoints 10, publishing 8, página pública+filtros 12, página de listing 6, request-to-rent→lease+escrow 10, QA mobile/desktop 4 |
| 3 Admin Console | USD 900 | 30 h | Full-stack ×2: acceso por rol 4, overview desde mainnet 8, signers/saldos 4, logs+alertas 8, reconciliación 6 |
| Infraestructura | USD 350 | — | Vercel Pro 2 seats USD 40, Supabase Pro USD 25, RPC mainnet gestionado USD 100, dominio USD 20, XLM operativo USD 165 (pág. 5) |
| **Total** | **USD 5.000** | **155 h** (75+50+30) | Resumen §4.2 pág. 5; tope por Instaward USD 5.000 (§8, págs. 7–8) |

**No figuran** en el SOW: horas para diseñar/implementar/auditar un
contrato Soroban de *custodia* propio (el presupuesto asume lo contrario:
lanzar sin desplegar contrato custom); sección separada de supuestos; ni
criterios de aceptación cuantitativos más allá de la evidencia de §6.
No se inventan esos valores.

### 4.4 Aceptación / evidencia (§6, págs. 6–7) y siguientes pasos (§7, pág. 7)

- D1: Stellar Expert (escrow y tx) + repo + video demo —ciclo completo en
  producción (depósito, renta, devolución) y cuenta settlement con signers—.
- D2: URL pública del marketplace + Stellar Expert + video (listing de
  prueba → lease con depósito en escrow mainnet).
- D3: video + screenshots + repo (consola con saldos leídos de la cadena,
  signers, corridas del worker, reconciliación). Checklist
  presente/parcial/ausente en blanco (§6.2, pág. 7).
- Próximo paso anticipado: postular a SCF Build Award y a follow-on
  Instaward si es elegible (§7.1, pág. 7).

## 5. Transferencia a CCCBR

Reusable para un escrow propio de alquiler/depósito de CCCBR:

- **Patrón de acuerdo en dos firmas**: `propose_lease` del arrendador +
  `accept_lease` del inquilino atado a `rules_hash`; validación de términos
  (partes distintas, rent/deposit > 0, `AAAAMM`, días de revisión/reclamo,
  mora fija o % bps acotado, gracia) en `terms.rs`/`calendar.rs`.
- **Ledger de renta**: `pay_rent` con transferencia del token al
  arrendador, deadline con gracia, cálculo de mora y `PaymentStats` por
  fuente (app/confirmada/decidida); `confirm_external_payment` con
  `receipt_hash` para pagos por fuera (SINPE/transferencia) y decisión de
  plataforma con `reason_hash` — directo para el flujo colones/SINPE de
  CCCBR como *registro*, no como prueba legal.
- **Evidencia por hash**: `record_evidence` (inventario entrada/salida,
  reclamos) deduplicado y con autor parte; archivos fuera de cadena (en
  Fidu, Supabase), on-chain solo hashes/montos/estados/fechas —alineado con
  protección de datos personales (Ley 8968 citada en `contracts/AGENTS.md`).
- **Registro de outcome del depósito**: split validado (suma > 0 y ≤
  depósito), escritura única y evento `DepositSettled` con dirección del
  escrow — útil como pista de auditoría aunque la custodia sea propia.
- **Ingeniería**: `DataKey` cerrado + TTL, errores tipados, eventos por
  cambio de estado, `require_auth` por rol, cliente TS generado, separación
  de reglas puras en `packages/domain`, y suite de 64 tests por tema
  (acuerdo/renta/decisiones/evidencia/depósito/calendario) como plantilla
  de cobertura; backend que arma XDR sin firmar y deja firmar al usuario.

Que **no** resuelve (habría que construirlo/validarlo fuera de este slice):

- **La custodia en sí**: vault/escrow con fondeo, liberación total/parcial
  a inquilino/arrendador, disputas con árbitro, devolución automática por
  vencimiento sin reclamos y cancelación en revisión. En Fidu eso es la
  API `single-release` de Trustless Work; `deposit.rs` no mueve fondos.
- **El contrato de alquiler y su validez legal en CR**, identidad/KYC de
  partes, inscripción/registro, y el régimen de disputa/mediación legal
  costarricense (incl. el tope de depósito del art. 59 Ley 7527 que el
  README menciona): en Fidu son reglas/off-chain, no código del contrato.
- **Moneda local**: el enum on-chain es solo `Usdc|Xlm`; colones/SINPE
  legal requiere nuevo diseño (activo/moneda local o liquidación y tipo de
  cambio fuera de cadena), no está en `Domi Lease`.
- **Operación mainnet**: llaves de plataforma/worker/settlement multisig,
  sponsorship de fees, RPC gestionado, monitoreo/reconciliación —en el SOW
  son entregables/infra de producto, no del contrato (USD 350 de infra y
  cuentas multisig en D1/D3).

## 6. Veredicto del slice

- **Viabilidad**: alta para replicar el patrón *registro* (acuerdo, renta,
  evidencia, historial) con Soroban propio —ya está probado en testnet con
  64 tests y deploy/clientes en el repo—. **No demostrada** para reemplazar
  la custodia de Trustless Work: Fidu nunca la reemplazó, descartó el
  guardián on-chain por la restricción `G…` de Trustless Work y, en el SOW
  fondeado, optó por DB + TW en mainnet «without deploying a custom
  contract».
- **Orden de magnitud anclado en el SOW (no en intuición)**: la migración a
  mainnet *con* Trustless Work cuesta, dentro del D1 de 75 h/USD 2.250,
  solo **12 h** de migración de la integración TW para los full-stack
  (más 35 h backend compartidas de DB/verificación/llaves/seguridad/E2E).
  El paquete completo (mainnet + marketplace + admin) son **155 h /
  USD 5.000 / 30 días**, infra incluida. Esas 12 h **no** son el costo de
  un escrow propio: son el costo de reapuntar una API existente.
- Para CCCBR, el trabajo *adicional* sin Trustless Work —diseñar e
  implementar el módulo de custodia (fondeo/liberación/disputa/plazos),
  reemplazar `escrow-service.ts` (132 líneas de API) por cliente del
  contrato propio, deploy mainnet, tests de seguridad y auditoría—
  **no tiene horas declaradas en el SOW**; cualquier cifra sería invención.
  Sí es medible el activo existente a portar: 1010 líneas de contrato
  (sin tests) + 1048 de tests Rust, más la orquestación backend de
  `lease-chain.ts` (120 líneas) como patrón de integración.
- Lectura para la pregunta madre: Fidu prueba que un equipo chico puede
  operar lógica de alquiler on-chain propia en Soroban, pero su propia
  decisión fondeada fue **no** poner la custodia en un contrato custom.
  Un CCCBR sin Trustless Work debería presupuestar esa custodia como fase
  nueva, separada y con revisión de seguridad, no como «ya resuelto por
  el precedente».

FIDU_SOROBAN_DONE
