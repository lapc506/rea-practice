# Lendara SDK (`@lendara/sdk`) — Resultados REA

## 1. Resumen ejecutivo

- **SDK delegado en Trustless Work, no cliente Soroban directo para escrows:** el ciclo de vida del escrow (deploy, fund, milestones, disputa, envío de la tx firmada) se delega en la REST API de Trustless Work vía un wrapper `fetch` propio (`dist/trustless-work/tw-client.js`); no hay dependencia `@trustlesswork/*` ni código de deploy de escrow en el paquete.
- **Sobre Soroban RPC solo hay lecturas y un builder genérico:** wrappers read-only (`simulateTransaction`) para Token/Sale/Vault/Reporter y `buildSorobanTransaction()` que devuelve XDR sin firmar para cualquier contrato/método que le pase el caller. `buyTokens()` es un stub que lanza error.
- **Config obligatoria:** `trustlessWorkApiKey` (string requerido a nivel de tipos), `network` (`testnet|mainnet`) para defaults de RPC/passphrase/base URL TW. No existe `orgId` ni `contractIds` en la config: los contract IDs se pasan por llamada.
- **Sin API key no hay escrow:** las funciones locales (templates, roles, config de escrow, formateo USDC, hash de evidencia) y las lecturas Soroban siguen sirviendo, pero todo el flujo de escrow TW falla en el primer `fetch` (`x-api-key` inválido → error duro, sin fallback Soroban directo ni reintentos/polling).
- **Firma fuera del SDK:** TW devuelve `unsignedXdr`; firma la wallet del usuario (ej. Freighter, según README) y el envío por defecto vuelve a TW (`POST /helper/send-transaction`). No hay listener/indexer ni polling de confirmación en el paquete.

## 2. Método REA aplicado

Referencia: *Awesome Reverse Engineering* de morluto ([github.com/morluto/awesome-reverse-engineering](https://github.com/morluto/awesome-reverse-engineering/blob/main/README.md)), sección **«Android and managed code»** (inspección de metadatos/código gestionado: ahí esa lista trata bytecode .NET/Java/Android con desensambladores tipo ILSpy/CFR/JADX) y, como apoyo de triaje estático de bundles JS, las entradas de *file identification/strings* (p. ej. hexvero/FLOSS) y *webcrack* en «Web and protocols». Adaptación a un tarball npm —la «decompilación equivalente para JS»— tal como pide el packet: desempaquetar sin ejecutar, tratar `package.json#exports` como entrypoints, `dist/*.d.ts` como metadatos/firmas públicas (equivalente a los headers de un ensamblado gestionado) y buscar strings/endpoints/headers con `grep` sobre `dist/` como se haría con `strings` en un binario. No se ejecutó código del paquete (sin `require`/`import`, sin `npm install`; el `package.json` ni siquiera declara scripts `pre/post/install`), sin red en runtime, sin wallets ni claves reales (solo se cita la forma de los placeholders).

| Fuente | Versión analizada | Artefacto |
|---|---|---|
| Registry npm (`npm view @lendara/sdk`, único registro: `dist-tags.latest=0.1.0`, creado 2026-03-24) | `@lendara/sdk@0.1.0` | Metadatos en `/tmp/opencode/lendara-sdk-rea/run.log`; repo `https://github.com/lendara/protocol`, homepage `…/protocol#readme`, bugs `…/protocol/issues` (según `npm view`) |
| Tarball npm (`npm pack` + `tar -xzf`, siempre en `/tmp/opencode/lendara-sdk-rea/`, nunca en el repo) | `lendara-sdk-0.1.0.tgz`, 26,4 kB empacado / 115,5 kB desempaquetado, 94 archivos, shasum `a4e0dda3c2aeab064710b9498b500a8f2a36e039` | `unpacked/package/` (`package.json`, `README.md`, `dist/**`); fuera del repo, no se copió al árbol |
| README/URLs referenciadas por el propio paquete | README del tarball (7,4 kB) | Solo documentadas (`app.trustlesswork.com` para obtener la key); no se navegó de más |

## 3. Paquete: estructura, entrypoints, tipos, sourcemaps, licencia, dependencias

- **Entrypoints:** `main: dist/index.js`, `types: dist/index.d.ts` y un único export `"."` con `types`+`default` (`package.json:5-12`); sin subpath exports, sin campo `module` ESM: la salida es CommonJS (`"use strict"`+`require`/`exports`, p. ej. `dist/index.js:1-3`).
- **Contenido (94 archivos):** `package.json` + `README.md` + `dist/` con 23 módulos JS, sus `.d.ts` y 46 sourcemaps (`.js.map`+`.d.ts.map`). Árbol: `client`, `contracts/{token-factory,token-sale,vault,activity-reporter}`, `trustless-work/tw-client`, `templates/{engine,registry}`, `roles/mapper`, `types/{config,escrow,contracts,templates,roles}`, `utils/{soroban,format}` — coincide con el «Module Structure» del README (líneas 231-258).
- **Tipos/API pública:** `.d.ts` completos por módulo; la raíz re-exporta clases (`LendaraClient`, `TrustlessWorkClient`, 4 wrappers, `TemplateEngine`, `RoleMapper`), `TEMPLATES` y utils `formatUsdc`, `parseUsdc`, `computeEvidenceHash`, `buildSorobanTransaction` (`dist/index.d.ts:1-11`). Nota: `invokeSorobanView` sí se exporta desde `dist/utils/index.js:5` pero **no** desde la raíz del paquete.
- **Sourcemaps:** vienen en todos los módulos y sus `sources` apuntan a `../src/**.ts` (reconstruyen el árbol `src/` y los mapeos línea a línea), pero **ninguno trae `sourcesContent`** (verificado en los 46 mapas): no recuperan el texto TS original; el código legible es el JS compilado + los `.d.ts`.
- **¿Minificado/ofuscado?** No: salida estándar de `tsc` legible, sin bundle; líneas cortas (máx. 346 caracteres en la línea de exports de `dist/index.js:3`, el resto ≤173). Scripts: `build: tsc`, `prepublishOnly: npm run build`, `test: vitest run` (`package.json:18-23`); los tests no vienen en el tarball.
- **Licencia:** declarada `MIT` (`package.json:35` y `npm view`), pero **el archivo `LICENSE` no está en el tarball** pese a figurar en `files` (`package.json:13-17`): inconsistencia menor a tener en cuenta.
- **Dependencias runtime:** una sola, `@stellar/stellar-sdk ^12.0.0` (`package.json:40-42`); `typescript`/`vitest` son solo devDependencies. La integración Trustless Work **no** usa un SDK oficial: es un wrapper REST artesanal con `fetch` global (`dist/trustless-work/tw-client.js:105-131`).
- **Sin claves ni direcciones reales embebidas:** escaneo completo de strings sin hits de claves/secretos/`Authorization`/hosts Horizon/IPFS-gateway; la única dirección Stellar hardcodeada es la cuenta nula de simulación `GAAAA…WHF` (`dist/utils/soroban.js:13`). Las keys del README son placeholders (`"your-api-key"`/`"your-key"`, README:20,218). No hay contract IDs hardcodeados: todo address/contractId entra por parámetro.

## 4. API pública del SDK

### 4.1 `LendaraClient` (clase principal, `dist/client.d.ts`/`client.js`)

Constructor: `new LendaraClient(config: LendaraConfig)` — instancia siempre un `TrustlessWorkClient` con `config.trustlessWorkApiKey` (sin validar que no esté vacía), los 4 wrappers Soroban con `rpcUrl`/`networkPassphrase` resueltos desde `DEFAULT_CONFIG` y un `TemplateEngine` (`dist/client.js:26-39`). `LendaraConfig = { network; trustlessWorkApiKey; trustlessWorkBaseUrl?; rpcUrl?; networkPassphrase? }` (`dist/types/config.d.ts:1-8`).

| Método | Firma resumida | Efecto |
|---|---|---|
| `createProject` | `(params: CreateProjectParams) → Promise<LendaraProject>` | **Local** (sin red): valida template y devuelve `{projectId, templateId, name}` con id `lndr_`+12 chars `Math.random` (`client.js:48-59,143-150`). No despliega nada; ignora `totalAmount/roi/addresses` más allá del tipo. El comentario menciona un `deployTokenization()` **inexistente** en la API (§4.4). |
| `createEscrow` | `(project, totalAmount, returnAmount, addresses, operatorAddress, vaultAddress, overrides?) → Promise<{escrowContractId, unsignedXdr}>` | Genera roles+config desde el template y delega en TW `deployMultiReleaseEscrow` (`client.js:63-71`). |
| `buyTokens` | `(params: BuyTokensParams) → Promise<TransactionResult>` | **Stub:** siempre lanza `"buyTokens requires wallet signing - use buildBuyTransaction() instead"` (`client.js:78-82`); ese método tampoco existe (§4.4). |
| `updateMilestoneStatus` | `(escrowContractId, milestoneIndex, newStatus, evidence, serviceProvider)` | Llama a TW `changeMilestoneStatus` pero **descarta** el resultado (`void result`) y devuelve `{txHash:"", success:true}` fijo (`client.js:93-97`): vía este método no se puede firmar la tx que devuelve TW. |
| `approveMilestone` / `releaseMilestoneFunds` / `disputeMilestone` | `(contractId, …, signer)` → `Promise<unknown>` | Passthrough directo a TW; devuelven tal cual la respuesta (XDR sin firmar) de TW (`client.js:102-104,135-140`). |
| `previewClaim` | `(vaultAddress, beneficiary) → Promise<ClaimPreview>` | Lectura Soroban (`preview_claim`) vía VaultWrapper; sin TW (`client.js:86-88`). |
| `getTokenBalance` / `getVaultOverview` / `getSaleOverview` / `getReporterOverview` | `(contractAddress[, holder])` | Lecturas Soroban RPC, sin TW (`client.js:119-130`). |
| `getTemplates` / `getTemplate` / `generateEscrowConfig` / `generateRoleMapping` | locales, síncronos | Templates y mapeo de roles en memoria (detalles §4.3); `generateEscrowConfig` no llama a TW, solo arma el JSON listo para enviar (`client.js:106-117`). |
| `sendTransaction` | `(signedXdr: string)` | Passthrough a TW `POST /helper/send-transaction` (`client.js:132-134`): quien envía la tx firmada es TW, no el RPC de Soroban. |

### 4.2 `TrustlessWorkClient` (exportado directo, `dist/trustless-work/tw-client.{d.ts,js}`)

Constructor: `{ baseUrl, apiKey }`. Métodos: `deployMultiReleaseEscrow(config)`, `fundEscrow(contractId, signer, amount)`, `changeMilestoneStatus(…)`, `approveMilestone(…)`, `releaseMilestoneFunds(…)`, `disputeMilestone(…)`, `resolveDispute(contractId, disputeResolver, milestoneIndex, distributions[])`, `sendTransaction(signedXdr)`, `getEscrowsByRole(signer, role?, status?)`, `getEscrowsByContractIds(contractIds[])`, `getMultipleEscrowBalance(contractIds[])`, `setTrustline(signer, tokenAddress)` (firmas en `tw-client.d.ts:11-32`; rutas en §5). Ojo: `fundEscrow`, `resolveDispute`, `getEscrows*`, `getMultipleEscrowBalances` y `setTrustline` **no** tienen passthrough en `LendaraClient`: solo se accede importando `TrustlessWorkClient`.

### 4.3 Wrappers de contrato Soroban (solo lectura), templates, roles y utils

| Clase/función | Métodos (método Soroban invocado) |
|---|---|
| `TokenFactoryWrapper(rpcUrl, passphrase)` (`contracts/token-factory.js`) | `getMetadata` → `name/symbol/decimals/escrow_id/project_id/mint_authority/total_supply` en paralelo (7 `invokeSorobanView`); `getBalance(holder)` → `balance`; `getTotalSupply` → `total_supply`. Pese al nombre, no crea tokens: lee un token ya desplegado en la dirección pasada. |
| `TokenSaleWrapper` (`contracts/token-sale.js`) | `getOverview` → `get_overview`; `getInvestorDeposit(investor)` → `get_investor_deposit`. Sin `buy` (eso queda para el builder genérico + wallet). |
| `VaultWrapper` (`contracts/vault.js`) | `getOverview` → `get_overview`; `previewClaim(beneficiary)` → `preview_claim`; `getClaimHistory(beneficiary)` → `get_claim_history`. Sin método de claim (escritura). |
| `ActivityReporterWrapper` (`contracts/activity-reporter.js`) | `getOverview` → `get_overview`; `getReport(i)` → `get_report`; `getReportsForMilestone(i)` → `get_reports_for_milestone`; `getReportCount` → `get_report_count`. |
| `TemplateEngine` + `TEMPLATES` (`templates/engine.js`, `registry.js`) | 5 templates: `real-estate-rental` (LRE, ROI 8-12 %, fee 2 %, min 100/max 10.000 USDC, 100 inversores, hitos disbursement 70/20/10 + retornos trimestrales 25×4), `trade-finance` (LTF, 5-8 %, 1,5 %), `agricultural-lending` (LAG, 10-15 %, 2 %), `microfinance` (LMF, 12-18 %, 2,5 %), `event-finance` (LEV, 15-25 %, 3 %). `generateEscrowConfig`: hitos `disbursement` = % de `totalAmount` → receiver `operatorAddress`; hitos `return` = % de `returnAmount` → receiver `vaultAddress`; `platformFee` = override o el del template; `trustlineAddress:""` y `receiverMemo:0` **hardcodeados** (`engine.js:32-64`). |
| `RoleMapper` / `generateRoleMapping` (`roles/mapper.js`, `engine.js:68-89`) | `operator→serviceProvider`, `verificationAgent→approver`, `poolManager→releaseSigner`, `arbitrator→disputeResolver`, `platform→platformAddress`; warnings solo ante solapes parciales (las dos variantes chequean pares distintos: engine operator/verification y operator/poolManager; mapper operator/verification y operator/arbitrator). |
| Utils (`utils/soroban.js`, `utils/format.js`) | `invokeSorobanView` (simulación read-only), `buildSorobanTransaction` (§5.2), `formatUsdc/parseUsdc` (USDC 7 decimales), `computeEvidenceHash` (SHA-256 hex vía `crypto.subtle`). |

### 4.4 Huecos README/comentarios vs API real

`deployTokenization()` y `buildBuyTransaction()` se nombran en comentarios/errores (`client.js:45,81`) pero **no existen** en los `.d.ts` ni en el JS; no hay wrappers de escritura para `buy`, `claim`, `submit_report` ni deploy de contratos Lendara. El camino de escritura «directo» que sí funciona es el genérico: `buildSorobanTransaction(rpcUrl, passphrase, contractAddress, method, sourcePublicKey, args?)` → wallet firma → envío (vía TW helper o fuera del SDK). Además `createProject` devuelve un descriptor local sin direcciones desplegadas, y `LendaraClient` no expone `fundEscrow/resolveDispute` (§4.2): la superficie real es menor que la documentada.

## 5. Endpoints/strings observadas y flujo de firma

### 5.1 Hosts y rutas

Defaults por red en `dist/types/config.js:4-15`: testnet → RPC `https://soroban-testnet.stellar.org`, passphrase `Test SDF Network ; September 2015`, TW `https://dev.api.trustlesswork.com`; mainnet → RPC `https://soroban.stellar.org`, passphrase `Public Global Stellar Network ; September 2015`, TW `https://api.trustlesswork.com`. Overrides posibles por config (`rpcUrl`, `networkPassphrase`, `trustlessWorkBaseUrl`); no hay validación de coherencia entre `network` y las URLs.

| Host | Método + path | Auth | Evidencia (archivo:línea) |
|---|---|---|---|
| TW (`baseUrl`) | `POST /deployer/multi-release` — deploy escrow multi-release; body `{title, description, roles, platformFee, milestones[{description, amount, receiver}], trustline:{address}, receiverMemo}` | `x-api-key: <apiKey>` | `tw-client.js:17-32,110` |
| TW | `POST /escrow/multi-release/fund-escrow` `{contractId, signer, amount}` | `x-api-key` | `tw-client.js:34-40` |
| TW | `POST /escrow/multi-release/change-milestone-status` `{contractId, milestoneIndex, newStatus, newEvidence, serviceProvider}` | `x-api-key` | `tw-client.js:41-49` |
| TW | `POST /escrow/multi-release/approve-milestone` `{contractId, milestoneIndex, approver}` | `x-api-key` | `tw-client.js:50-56` |
| TW | `POST /escrow/multi-release/release-milestone-funds` `{contractId, releaseSigner, milestoneIndex}` | `x-api-key` | `tw-client.js:57-63` |
| TW | `POST /escrow/multi-release/dispute-milestone` `{contractId, milestoneIndex, signer}` | `x-api-key` | `tw-client.js:64-70` |
| TW | `POST /escrow/multi-release/resolve-milestone-dispute` `{contractId, disputeResolver, milestoneIndex, distributions[{address, amount}]}` | `x-api-key` | `tw-client.js:71-78` |
| TW | `POST /helper/send-transaction` `{signedXdr}` | `x-api-key` | `tw-client.js:80-82` |
| TW | `GET /helper/get-escrows-by-signer?signer=&role=&status=` | `x-api-key` | `tw-client.js:83-90,123` |
| TW | `GET /helper/get-escrow-by-contract-ids?contractIds=a,b` | `x-api-key` | `tw-client.js:91-95` |
| TW | `GET /helper/get-multiple-escrow-balance?contractIds=a,b` | `x-api-key` | `tw-client.js:96-100` |
| TW | `POST /helper/set-trustline` `{signer, tokenAddress}` | `x-api-key` | `tw-client.js:101-103` |
| Soroban RPC (`rpcUrl`) | `simulateTransaction` (JSON-RPC interno de `@stellar/stellar-sdk`), `getAccount` para el builder | sin auth (RPC público) | `utils/soroban.js:19,34,58,67` |

- **Auth TW:** header `x-api-key: <trustlessWorkApiKey>` en POST (junto a `Content-Type: application/json`) y GET — `tw-client.js:105-131`. No hay header `Authorization`, ni `orgId` en todo el paquete (0 hits), ni OAuth. Respuesta no-OK → `throw new Error("TW API <path> failed (<status>): <body>")`: error duro inmediato, sin reintentos.
- **Strings relevantes:** métodos Soroban invocados por los wrappers (§4.3); nombres de rol TW (`serviceProvider`, `approver`, `releaseSigner`, `disputeResolver`, `platformAddress`, `types/escrow.d.ts:1-7`); IPFS solo aparece como ejemplo de URI de evidencia que el caller pasa en `newEvidence` (README:141), sin gateway ni pinning en el código; Horizon: 0 hits (solo Soroban RPC).

### 5.2 Flujo de firma y envío (sin ejecución, leído del código)

1. **TW construye la tx:** los endpoints de escritura devuelven XDR sin firmar — contrato explícito en `tw-client.d.ts:7-10` («All endpoints return unsigned XDR that must be signed with a wallet and submitted via sendTransaction()») y tipo `EscrowDeployResult { contractId, unsignedXdr }` (`types/escrow.d.ts:44-47`); `createEscrow` lo reexpone tal cual (`client.js:63-71`).
2. **Firma la wallet del caller, fuera del SDK:** el SDK no importa wallet ni expone `signTransaction` (solo aparece en el ejemplo del README:202-207, «Sign with wallet (e.g., Freighter)»). El builder directo igual: `buildSorobanTransaction` hace `getAccount` → `TransactionBuilder` (fee `100`, timeout 30) → `simulateTransaction` → `assembleTransaction(...).build().toXDR()` y devuelve el XDR sin firmar asumiendo que «the caller is responsible for signing and submitting» (`utils/soroban.js:52-73`, `soroban.d.ts:16-20`). Args soportados: `address|u32|i128|string|bytes` (`soroban.js:77-92`).
3. **Quién envía:** por defecto, TW: `sendTransaction(signedXdr)` → `POST /helper/send-transaction` (actúa como relayer/submitter). Fuera del SDK, el caller podría enviar el XDR firmado por su cuenta vía `@stellar/stellar-sdk` contra su RPC, pero el paquete **no** incluye ese submitter (en `soroban.js` solo hay `simulateTransaction`/`getAccount`/`assembleTransaction`, nunca `sendTransaction` al RPC).
4. **Sin polling ni reintentos:** no hay loops/`setInterval`/retry en `dist/`; el único `timeout` es la validez de la tx (30 s en `TransactionBuilder`, `soroban.js:31,64`), no espera de confirmación. La confirmación/indexado de estado se delega en los GET helper de TW (§5.1). Matiz: `updateMilestoneStatus` rompe el flujo (descarta el XDR y finge éxito, §4.1), así que ese paso solo es firmable usando `TrustlessWorkClient` directo.

## 6. Dependencia Trustless Work: qué se pierde sin API key y qué queda

**Servicios TW que el SDK envuelve** (todos vía `x-api-key`): (a) *deployer* — `POST /deployer/multi-release` crea el escrow multi-release y devuelve `{contractId, unsignedXdr}`; (b) *operaciones de escrow* — fund, change-milestone-status, approve, release, dispute, resolve-dispute, todas devolviendo XDR sin firmar; (c) *helpers* — `send-transaction` (envío de la tx firmada), `get-escrows-by-signer/by-contract-ids`, `get-multiple-escrow-balance` (lecturas/indexado que TW mantiene server-side) y `set-trustline`. Config que exige: `trustlessWorkApiKey` requerida por tipos (sin `orgId`: la key identifica la cuenta/org en TW), `baseUrl` según entorno (dev en testnet, prod en mainnet, o override). Los contract IDs no están en la config: llegan como parámetro o como respuesta del deploy.

**Si la API/clave no está:** el constructor no valida ni llama a la red, así que instanciar no falla; el primer método TW sí: manda `x-api-key` con el valor configurado (vacío/undefined incluido) y ante un 401/403 lanza `TW API <path> failed (<status>)…`. **No hay fallback a Soroban directo para escrows:** no hay addresses de factory de escrow, ni ABI/bindings del contrato de escrow TW, ni deploy propio; el builder genérico sirve para contratos que el caller ya conozca, no para recrear el escrow multi-release de TW.

**Qué queda usable sin TW** (con solo Soroban RPC y direcciones conocidas): templates + `generateEscrowConfig`/`generateRoleMapping` (JSON listo para cualquier deployer), lecturas `TokenFactory/TokenSale/Vault/ActivityReporter` si los contratos Lendara equivalentes están desplegados con esos nombres de método (`get_overview`, `preview_claim`, `balance`, …), `buildSorobanTransaction` para construir XDR de escritura de cualquier contrato (p. ej. el `buy` de token-sale del ejemplo), y los utils de formato/hash. **Qué se pierde:** deploy y fondeo del escrow, todo el ciclo de milestones (salvo reconstruirlo a mano con el builder genérico si se conociera la interfaz del contrato de escrow, que el paquete no trae), el relayer `send-transaction`, los GET de escrows/balances por rol o contrato, y `setTrustline`. En síntesis: sin TW se conservan las «piezas Lendara» (templates/roles/lecturas/utils) y se pierde exactamente el núcleo escrow + envío + indexado.

## 7. Veredicto slice (reeemplazo)

- Reimplementar los contratos Soroban de escrow multi-release (con factory/deploy que devuelva `contractId`+XDR sin firmar, roles de TW y fee de plataforma por milestone) y los contratos Lendara token/sale/vault/reporter con los métodos que leen los wrappers.
- Reemplazar la API TW por un backend propio con las 12 rutas de §5.1 (deploy, operaciones de milestone, `send-transaction` como relayer, consultas de escrows/balances y trustline) autenticado por API key por organización.
- Mantener la firma en la wallet del usuario (el SDK nunca custodia claves: solo construye XDR) y reemplazar el relayer TW por submit propio contra Soroban RPC si se quiere prescindir también del envío delegado.
- Agregar lo que hoy TW pone server-side y el SDK no trae: indexer/listener de estado de escrows y milestones y confirmación de txs (hoy: GET helpers de TW + cero polling).
- Esfuerzo acotado por el lado SDK: las piezas locales (templates, roles, lecturas simuladas, builder genérico, formato USDC) se reutilizan tal cual cambiando `baseUrl`/RPC; el trabajo real está en contratos + backend/indexer.

LENDARA_SDK_DONE
