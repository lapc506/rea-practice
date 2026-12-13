# Lendara — ejemplo real-estate-rental (GitBook): resultados

Fuente única (raíz del slice): [https://lendaraprotocol.gitbook.io/lendara/examples/real-estate-rental](https://lendaraprotocol.gitbook.io/lendara/examples/real-estate-rental)
Modo: solo lectura documental. Sin wallets, firmas, transacciones, faucets, login ni credenciales.
Ninguna llamada del ejemplo fue ejecutada; solo se transcribió lo que muestra la propia documentación.

## 1. Resumen ejecutivo

- Según esta página, Lendara es un protocolo/SDK de inversión on-chain: su ejemplo muestra el «complete investment lifecycle for a rental property project».
- El ejemplo usa el SDK `@lendara/sdk` (`LendaraClient`) con un template `real-estate-rental`: un proyecto inmobiliario de alquiler se financia en USDC, el escrow libera fondos por hitos y los inversores reciben retornos trimestrales.
- No es (en este ejemplo) un marketplace de alquileres: no hay anuncio, búsqueda, contrato con inquilino ni precio mensual de renta; hay inversores, escrow, vault y milestones.
- Escenario del ejemplo: complejo de 12 unidades, necesidad de 100.000 USDC, ROI esperado 10% anual, 3 desembolsos + 4 retornos trimestrales.
- El código está en `network: "testnet"`, pide una API key de TrustlessWork (placeholder en la doc) y exige firmar con wallet: es un ejemplo de SDK/testnet, no una operación ejecutada ni verificada en mainnet desde esta página.

## 2. Método / fuentes

| Técnica | Evidencia | Artefacto (`raw/`) |
|---|---|---|
| Scrapling `StealthyFetcher` (default) | **Falló al lanzar**: binario `chromium-1248` inexistente (patchright lo esperaba; había 1234/1255 y Chrome del sistema). No se forzó descarga. | `method_log.txt` (log del intento) |
| Scrapling `StealthyFetcher(real_chrome=True)` con `work/scrapling-venv/bin/python` (scrapling 0.5.4) | OK: `Fetched (200) GET …/examples/real-estate-rental`. Texto 4.214 chars, pero el código salió fragmentado token-por-línea por el resaltado de GitBook. | `stealthy_extracted.txt` |
| Scrapling `Fetcher` GET a la versión Markdown que anuncia la propia página (sufijo `.md`) | OK: 200, 3.888 chars, código limpio e íntegro tal cual. | `real-estate-rental.md` |
| Chrome DevTools MCP: `new_page` (contexto aislado `lendara-packet-20261213`), `list_network_requests`, `take_snapshot`, `evaluate_script` sobre `main.innerText` y `<pre>.innerText` | OK: 68 requests de red; snapshot con headings Scenario / Full Code / Template Details / Key Points; código limpio idéntico al `.md`. | `network_requests_redacted.txt`, `devtools_snapshot.txt`, `devtools_evaluate.json` |

Técnica que funcionó: para contenido/código, `evaluate_script` sobre `<pre>` y la versión `.md` (Stealthy en crudo trajo el shell renderizado pero con el código partido por spans de sintaxis). Para red, `list_network_requests` de DevTools MCP.

### Hosts / API observados en la carga de la página (68 requests)

- `lendaraprotocol.gitbook.io` — documento `GET /lendara/examples/real-estate-rental` [200] y prefetch RSC `GET /lendara/<path>?_rsc=…` [200] de las rutas del sidebar (protocol-design/*, smart-contracts/*, sdk-reference/*, `examples/trade-finance`, `examples/microfinance`, `/es`). El contenido sirve desde GitBook (SSR/RSC).
- `static-2c.gitbook.com` — CSS/JS/fuentes de GitBook/Next [200].
- `app.gitbook.com/__session/2/?proposed=<redactado>` [200] y `POST lendaraprotocol.gitbook.io/lendara/~gitbook/__evt?…` [204] — sesión/telemetría automática de GitBook al cargar; no invocada por este packet.
- `iframely.net/embed.js` [200]; imágenes `…/~gitbook/image?url=<firmada: token/sign redactados>` [200].
- **No se observó ningún host API de Lendara/TrustlessWork, RPC ni endpoint de negocio** durante la carga documental. El ejemplo nombra `trustlessWorkApiKey: "YOUR_API_KEY"` (valor placeholder de la doc, transcrito tal cual), pero esa clave no se usó ni se ejecutó llamada alguna.

Alcance: solo se inspeccionó esta página del ejemplo rental. Los hermanos `examples/trade-finance` y `examples/microfinance` solo aparecen como nombres/paths en sidebar/prefetch; su contenido no fue inspeccionado. No se recorrió el GitBook.

## 3. Ejemplo rental paso a paso

La doc no expone llamadas HTTP (método+path REST) para el negocio: expone **llamadas al SDK** (`client.*`) y dos llamadas on-chain nombradas en comentarios (`token_sale.buy()`, `vault.claim()`). No se inventa ningún endpoint HTTP que la página no muestre.

### Actores (`RoleAddresses` del ejemplo, direcciones placeholder `G…`)

| Rol en el código | Dirección de ejemplo en la doc | Función según la doc |
|---|---|---|
| `operator` | `"GOPERATOR_PROPERTY_MANAGER..."` | Property manager: crea proyecto/escrow, marca hitos, cobra rentas y deposita en vault |
| `verificationAgent` | `"GVERIFIER_PROPERTY_AUDITOR..."` | Auditor inmobiliario: «verifies occupancy and rent collection», aprueba hitos |
| `poolManager` | `"GMANAGER_POOL_CONTROLLER..."` | Pool controller: libera fondos del hito (`releaseMilestoneFunds`) |
| `arbitrator` | `"GARBITRATOR_DISPUTE_RESOLVER..."` | Resolución de disputas (declarado, sin uso en este ejemplo) |
| `platform` | `"GPLATFORM_LENDARA_FEE_ADDRESS..."` | Dirección que recibe el fee de plataforma |
| inversor (implícito) | `"GINVESTOR..."` en `previewClaim` | Compra en `token_sale.buy()` con USDC y reclama con `vault.claim()` |

No hay actor inquilino ni propietario como rol/wallet en el ejemplo: el alquiler aparece como fuente de ingresos que el `operator` recauda, no como contrato con un inquilino identificado.

### Secuencia de llamadas (tal cual en el código de la doc; no ejecutada)

Cliente: `new LendaraClient({ network: "testnet", trustlessWorkApiKey: "YOUR_API_KEY" })` e imports `LendaraClient, formatUsdc, parseUsdc` y tipo `RoleAddresses` desde `@lendara/sdk`.

| # | Llamada SDK / on-chain nombrada | Argumentos de ejemplo en la doc | Qué hace según comentarios de la doc |
|---|---|---|---|
| 1 | `client.createProject({ templateId, name, description, totalAmount, roiPercentage, addresses })` | `templateId: "real-estate-rental"`, `name: "Downtown Apartment Complex"`, `description: "12-unit building, projected 10% annual ROI"`, `totalAmount: parseUsdc("100000")`, `roiPercentage: 10`, `addresses` (los 5 roles) | Crear el proyecto desde el template |
| 2 | `client.createEscrow(project, totalAmount, returnAmount, addresses, addresses.operator, VAULT_ADDRESS, { platformFee: 2 })` | `parseUsdc("100000")`, `parseUsdc("110000")` («100k + 10% ROI»), `VAULT_ADDRESS = "GVAULT_CONTRACT_ADDRESS..."`, `{ platformFee: 2 }`; devuelve `escrow.escrowContractId`. Comentario: «Sign the unsignedXdr with your wallet, then sendTransaction()» | Desplegar el escrow con los milestones del template |
| 3 | (comentario) inversores: `token_sale.buy()` con USDC | Sin código en la página | Ronda de fondeo (30 días según Template Details) |
| 4a | `client.updateMilestoneStatus(escrow.escrowContractId, 0, "completed", "ipfs://QmPropertyDeed...", addresses.operator)` | Hito 0, evidencia IPFS placeholder | Refrescar el hito de adquisición (70%) como completado |
| 4b | `client.approveMilestone(escrow.escrowContractId, 0, addresses.verificationAgent)` | Hito 0, actor verificador | Aprobar el hito |
| 4c | `client.releaseMilestoneFunds(escrow.escrowContractId, addresses.poolManager, 0)` | Hito 0, actor poolManager | Liberar fondos al property manager. Hitos 1 «Renovation (20%)» y 2 «Operating reserve (10%)»: «… same pattern» (sin código) |
| 5 | `client.updateMilestoneStatus(escrow.escrowContractId, 3, "completed", "ipfs://QmQ1RentReceipts...", addresses.operator)` | Hito 3 = Q1, «25% of returnAmount», evidencia IPFS placeholder. Comentario: «Operator collects rent, deposits in vault, marks return milestones» | Registrar el retorno trimestral de rentas (los hitos 4–6 no se muestran) |
| 6 | `client.previewClaim(VAULT_ADDRESS, "GINVESTOR...")` → `formatUsdc(preview.usdcAmount)`; (comentario) inversor: `vault.claim()` | Dirección de inversor placeholder | Previsualizar y reclamar la parte; «burn tokens and receive USDC» |

### Estados, red y contratos nombrados

- **Milestones (7):** 3 de desembolso — 0 adquisición (70% upfront), 1 renovación (20%), 2 reserva operativa (10%) — y 4 retornos trimestrales (el hito 3 se ejemplifica como Q1 = 25% del `returnAmount`). El único estado literal en el código es el string `"completed"` pasado a `updateMilestoneStatus`.
- **Escrow/pago:** existe escrow por proyecto (`escrowContractId`); los inversores entran por `token_sale.buy()` en USDC y salen por `vault.claim()` quemando tokens; el retorno es parcial «as each quarterly milestone completes».
- **Red/chain:** la página solo dice `network: "testnet"`. **No nombra ninguna chain** en el texto de este ejemplo. Las direcciones `G…` y el término `unsignedXdr` son consistentes con cuentas estilo Stellar/XDR, pero esa cadena no está afirmada en esta página: queda como inferencia, no como dato de la doc.
- **Contratos nombrados (funcionalmente, sin direcciones reales):** `escrow` (con `escrowContractId`), `vault` (`VAULT_ADDRESS`, `vault.claim()`) y `token_sale` (`token_sale.buy()`). Todas las direcciones son placeholders truncados con `...`.

## 4. Modelo de datos del ejemplo vs. gap CCCBR (campo a campo)

Comparación contra el contexto declarado en el packet (CCCBR: marketplace inmobiliario CR de alquiler/venta, «sin contrato/pago/depósito»; pierde de WASI: `private_area`/unidades, `for_transfer`, dual venta+alquiler, fotos 360, owner/comisión, `id_property` externo). No se inspeccionó el schema de CCCBR en este slice; la columna CCCBR sale solo de ese contexto.

| Campo | Ejemplo Lendara (`real-estate-rental`) | Brecha CCCBR (según packet) y lectura |
|---|---|---|
| Propiedad | Solo `name` + `description` en prosa («Downtown Apartment Complex», «12-unit building…») y el escenario «Apartment complex (12 units)». Sin dirección, superficie, `private_area`, unidades estructuradas ni fotos. | CCCBR pierde `private_area`/unidades y fotos 360 frente a WASI. El ejemplo Lendara tampoco las modela: «12 units» es texto libre, más débil que un campo/unidad estructurada. |
| Renta / alquiler | La renta es la fuente del ROI: «10% annual from rental income», retornos trimestrales, el operator «collects rent, deposits in vault». Sin precio mensual, plazo, moneda local ni contrato de alquiler. | CCCBR está «sin contrato/pago/depósito». Lendara tampoco modela el contrato de alquiler con inquilino: modela el retorno al inversor, no la relación locador–locatario. |
| Depósito | No existe depósito del inquilino ni campo equivalente. El hito 2 «Operating reserve (10%)» es reserva del proyecto, no garantía de alquiler. | CCCBR «sin depósito»: la brecha también persiste en el ejemplo; no hay nada que importar de aquí para depósitos. |
| Inquilino / propietario | Sin inquilino. Sin propietario como rol: el `operator` es property manager (dirección `G…` placeholder) y el `verificationAgent` audita ocupación/cobro. | CCCBR pierde `owner`/comisión de WASI. Lendara no aporta un modelo owner: sustituye propietario/inquilino por roles de protocolo (operator, verifier, poolManager, arbitrator, platform). |
| Comisión / fees | `platformFee: 2` al crear el escrow = «2% platform fee» (Template Details), pagadero a la dirección `platform`. | Es fee de protocolo sobre la inversión, no la comisión de owner de WASI (venta/alquiler). Conceptos distintos: no cierra el gap owner/comisión de CCCBR. |
| Token / moneda | USDC de punta a punta: `parseUsdc/formatUsdc`, `totalAmount 100000`, `returnAmount 110000`, `token_sale.buy()`, `vault.claim()` quemando tokens, rango de inversión 100–10.000 USDC, hasta 100 inversores, deadline 30 días. | CCCBR «sin pago»: Lendara sí trae riel de pago/inversión, pero en USDC/testnet para inversores tokenizados, no como pago de alquiler en colones ni cobro de marketplace. Útil como referencia de escrow/pago, no como drop-in. |
| ID externo | IDs internos on-chain: `escrowContractId`, `VAULT_ADDRESS` (placeholder), objeto `project` devuelto por `createProject`, `templateId: "real-estate-rental"`. Evidencias IPFS placeholder (`ipfs://QmPropertyDeed...`, `ipfs://QmQ1RentReceipts...`). | CCCBR pierde `id_property` externo de WASI. Lendara no define un `id_property` externo tipo WASI: su identidad es el escrow/vault del proyecto tokenizado, sin puente con un listado externo. |
| Dual venta+alquiler / `for_transfer` | Solo alquiler como activo de inversión; sin venta, sin `for_transfer`, sin «comprar la propiedad». | No aporta nada al gap dual venta+alquiler de CCCBR. |

## 5. Madurez: ¿mainnet / testnet / demo? ¿Requiere llaves/wallet?

- **Verificable en la página:** `network: "testnet"` explícito en el constructor; `trustlessWorkApiKey: "YOUR_API_KEY"` (placeholder, header/campo nombrado, valor redactado por ser placeholder); todas las direcciones, la vault y las URIs IPFS son placeholders truncados con `...`; los pasos 3 y 5 están en comentarios y los hitos 1, 2 y 4–6 se omiten («… same pattern»). La página indica «Last updated 8 months ago».
- **Requiere (según el propio ejemplo):** API key de TrustlessWork para instanciar el cliente; wallet para firmar el `unsignedXdr` y enviar la transacción; inversores con USDC para `token_sale.buy()` y para reclamar con `vault.claim()`. Nada de esto se ejecutó en este packet.
- **Claims de la doc:** ROI sugerido 8–12% (ejemplo: 10%), adquisición 70% upfront, retornos trimestrales, y que el Verification Agent «verifies occupancy and rent collection». En la página no hay evidencia verificable de despliegue mainnet, direcciones de contrato reales, auditorías ni de la cadena: el sidebar nombra secciones de Smart Contracts/SDK, pero su contenido quedó fuera de este slice por alcance.
- **Conclusión de madurez:** desde esta única página, Lendara se documenta como SDK/protocolo en testnet con ejemplo de rental-investment; afirmar producción/mainnet sería extrapolar más allá de la evidencia.

## 6. Límites

- Una sola página (ejemplo rental) más su versión `.md` de la misma página; hermanos del sidebar solo observados como paths/prefetch, sin inspeccionar contenido. No se recorrió el GitBook ni se activó su MCP/llms.txt.
- Cero ejecución: ningún método del SDK, ninguna llamada HTTP de negocio, wallet, firma, transacción o faucet. Los `body`/argumentos citados son los literales de ejemplo de la doc.
- StealthyFetcher por defecto falló por binario ausente; se resolvió con `real_chrome=True` y se cruzó con DevTools MCP + `.md`. Los HTML crudos (~606k) no se conservaron en `raw/` por contener URLs firmadas (token/sign) de imágenes de GitBook; el contenido íntegro y el código quedan en `real-estate-rental.md`, `devtools_evaluate.json` y `stealthy_extracted.txt`, con la red en `network_requests_redacted.txt`.
- La comparación CCCBR se apoya únicamente en el contexto del packet (sin inspeccionar código/schema de CCCBR ni de WASI en este slice).
- La cadena/red real no está nombrada en la página; toda dirección es placeholder. No se puede verificar existencia de contratos, del paquete `@lendara/sdk` ni de la API de TrustlessWork desde esta evidencia.

## Veredicto

1. Lendara, en este ejemplo, es un protocolo/SDK de inversión tokenizada con escrow —un competidor adyacente de rieles de pago/inversión, no un marketplace inmobiliario rival de CCCBR.
2. Para CCCBR lo aprovechable es el patrón escrow-por-hitos + vault + fee 2% como referencia de contrato/pago/depósito, no su modelo de propiedad: no trae contrato con inquilino, depósito, `private_area`/unidades, dual venta+alquiler, fotos 360 ni `id_property` externo.
3. Adopción directa no verificable desde la doc: exige testnet, API key de TrustlessWork y wallets firmando XDR, con direcciones e IPFS placeholder y sin cadena/mainnet afirmadas en esta página.

LENDARA_DONE

## Parte B — SDK npm `@lendara/sdk` (reverse engineering)

> Misma fuente Lendara, segunda superficie: el paquete npm analizado estáticamente
> (RE managed-code). El código de ejemplo citado en la Parte A se apoya en este SDK.

## Lendara SDK (`@lendara/sdk`) — Resultados REA

### 1. Resumen ejecutivo

- **SDK delegado en Trustless Work, no cliente Soroban directo para escrows:** el ciclo de vida del escrow (deploy, fund, milestones, disputa, envío de la tx firmada) se delega en la REST API de Trustless Work vía un wrapper `fetch` propio (`dist/trustless-work/tw-client.js`); no hay dependencia `@trustlesswork/*` ni código de deploy de escrow en el paquete.
- **Sobre Soroban RPC solo hay lecturas y un builder genérico:** wrappers read-only (`simulateTransaction`) para Token/Sale/Vault/Reporter y `buildSorobanTransaction()` que devuelve XDR sin firmar para cualquier contrato/método que le pase el caller. `buyTokens()` es un stub que lanza error.
- **Config obligatoria:** `trustlessWorkApiKey` (string requerido a nivel de tipos), `network` (`testnet|mainnet`) para defaults de RPC/passphrase/base URL TW. No existe `orgId` ni `contractIds` en la config: los contract IDs se pasan por llamada.
- **Sin API key no hay escrow:** las funciones locales (templates, roles, config de escrow, formateo USDC, hash de evidencia) y las lecturas Soroban siguen sirviendo, pero todo el flujo de escrow TW falla en el primer `fetch` (`x-api-key` inválido → error duro, sin fallback Soroban directo ni reintentos/polling).
- **Firma fuera del SDK:** TW devuelve `unsignedXdr`; firma la wallet del usuario (ej. Freighter, según README) y el envío por defecto vuelve a TW (`POST /helper/send-transaction`). No hay listener/indexer ni polling de confirmación en el paquete.

### 2. Método REA aplicado

Referencia: *Awesome Reverse Engineering* de morluto ([github.com/morluto/awesome-reverse-engineering](https://github.com/morluto/awesome-reverse-engineering/blob/main/README.md)), sección **«Android and managed code»** (inspección de metadatos/código gestionado: ahí esa lista trata bytecode .NET/Java/Android con desensambladores tipo ILSpy/CFR/JADX) y, como apoyo de triaje estático de bundles JS, las entradas de *file identification/strings* (p. ej. hexvero/FLOSS) y *webcrack* en «Web and protocols». Adaptación a un tarball npm —la «decompilación equivalente para JS»— tal como pide el packet: desempaquetar sin ejecutar, tratar `package.json#exports` como entrypoints, `dist/*.d.ts` como metadatos/firmas públicas (equivalente a los headers de un ensamblado gestionado) y buscar strings/endpoints/headers con `grep` sobre `dist/` como se haría con `strings` en un binario. No se ejecutó código del paquete (sin `require`/`import`, sin `npm install`; el `package.json` ni siquiera declara scripts `pre/post/install`), sin red en runtime, sin wallets ni claves reales (solo se cita la forma de los placeholders).

| Fuente | Versión analizada | Artefacto |
|---|---|---|
| Registry npm (`npm view @lendara/sdk`, único registro: `dist-tags.latest=0.1.0`, creado 2026-03-24) | `@lendara/sdk@0.1.0` | Metadatos en `/tmp/opencode/lendara-sdk-rea/run.log`; repo `https://github.com/lendara/protocol`, homepage `…/protocol#readme`, bugs `…/protocol/issues` (según `npm view`) |
| Tarball npm (`npm pack` + `tar -xzf`, siempre en `/tmp/opencode/lendara-sdk-rea/`, nunca en el repo) | `lendara-sdk-0.1.0.tgz`, 26,4 kB empacado / 115,5 kB desempaquetado, 94 archivos, shasum `a4e0dda3c2aeab064710b9498b500a8f2a36e039` | `unpacked/package/` (`package.json`, `README.md`, `dist/**`); fuera del repo, no se copió al árbol |
| README/URLs referenciadas por el propio paquete | README del tarball (7,4 kB) | Solo documentadas (`app.trustlesswork.com` para obtener la key); no se navegó de más |

### 3. Paquete: estructura, entrypoints, tipos, sourcemaps, licencia, dependencias

- **Entrypoints:** `main: dist/index.js`, `types: dist/index.d.ts` y un único export `"."` con `types`+`default` (`package.json:5-12`); sin subpath exports, sin campo `module` ESM: la salida es CommonJS (`"use strict"`+`require`/`exports`, p. ej. `dist/index.js:1-3`).
- **Contenido (94 archivos):** `package.json` + `README.md` + `dist/` con 23 módulos JS, sus `.d.ts` y 46 sourcemaps (`.js.map`+`.d.ts.map`). Árbol: `client`, `contracts/{token-factory,token-sale,vault,activity-reporter}`, `trustless-work/tw-client`, `templates/{engine,registry}`, `roles/mapper`, `types/{config,escrow,contracts,templates,roles}`, `utils/{soroban,format}` — coincide con el «Module Structure» del README (líneas 231-258).
- **Tipos/API pública:** `.d.ts` completos por módulo; la raíz re-exporta clases (`LendaraClient`, `TrustlessWorkClient`, 4 wrappers, `TemplateEngine`, `RoleMapper`), `TEMPLATES` y utils `formatUsdc`, `parseUsdc`, `computeEvidenceHash`, `buildSorobanTransaction` (`dist/index.d.ts:1-11`). Nota: `invokeSorobanView` sí se exporta desde `dist/utils/index.js:5` pero **no** desde la raíz del paquete.
- **Sourcemaps:** vienen en todos los módulos y sus `sources` apuntan a `../src/**.ts` (reconstruyen el árbol `src/` y los mapeos línea a línea), pero **ninguno trae `sourcesContent`** (verificado en los 46 mapas): no recuperan el texto TS original; el código legible es el JS compilado + los `.d.ts`.
- **¿Minificado/ofuscado?** No: salida estándar de `tsc` legible, sin bundle; líneas cortas (máx. 346 caracteres en la línea de exports de `dist/index.js:3`, el resto ≤173). Scripts: `build: tsc`, `prepublishOnly: npm run build`, `test: vitest run` (`package.json:18-23`); los tests no vienen en el tarball.
- **Licencia:** declarada `MIT` (`package.json:35` y `npm view`), pero **el archivo `LICENSE` no está en el tarball** pese a figurar en `files` (`package.json:13-17`): inconsistencia menor a tener en cuenta.
- **Dependencias runtime:** una sola, `@stellar/stellar-sdk ^12.0.0` (`package.json:40-42`); `typescript`/`vitest` son solo devDependencies. La integración Trustless Work **no** usa un SDK oficial: es un wrapper REST artesanal con `fetch` global (`dist/trustless-work/tw-client.js:105-131`).
- **Sin claves ni direcciones reales embebidas:** escaneo completo de strings sin hits de claves/secretos/`Authorization`/hosts Horizon/IPFS-gateway; la única dirección Stellar hardcodeada es la cuenta nula de simulación `GAAAA…WHF` (`dist/utils/soroban.js:13`). Las keys del README son placeholders (`"your-api-key"`/`"your-key"`, README:20,218). No hay contract IDs hardcodeados: todo address/contractId entra por parámetro.

### 4. API pública del SDK

#### 4.1 `LendaraClient` (clase principal, `dist/client.d.ts`/`client.js`)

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

#### 4.2 `TrustlessWorkClient` (exportado directo, `dist/trustless-work/tw-client.{d.ts,js}`)

Constructor: `{ baseUrl, apiKey }`. Métodos: `deployMultiReleaseEscrow(config)`, `fundEscrow(contractId, signer, amount)`, `changeMilestoneStatus(…)`, `approveMilestone(…)`, `releaseMilestoneFunds(…)`, `disputeMilestone(…)`, `resolveDispute(contractId, disputeResolver, milestoneIndex, distributions[])`, `sendTransaction(signedXdr)`, `getEscrowsByRole(signer, role?, status?)`, `getEscrowsByContractIds(contractIds[])`, `getMultipleEscrowBalance(contractIds[])`, `setTrustline(signer, tokenAddress)` (firmas en `tw-client.d.ts:11-32`; rutas en §5). Ojo: `fundEscrow`, `resolveDispute`, `getEscrows*`, `getMultipleEscrowBalances` y `setTrustline` **no** tienen passthrough en `LendaraClient`: solo se accede importando `TrustlessWorkClient`.

#### 4.3 Wrappers de contrato Soroban (solo lectura), templates, roles y utils

| Clase/función | Métodos (método Soroban invocado) |
|---|---|
| `TokenFactoryWrapper(rpcUrl, passphrase)` (`contracts/token-factory.js`) | `getMetadata` → `name/symbol/decimals/escrow_id/project_id/mint_authority/total_supply` en paralelo (7 `invokeSorobanView`); `getBalance(holder)` → `balance`; `getTotalSupply` → `total_supply`. Pese al nombre, no crea tokens: lee un token ya desplegado en la dirección pasada. |
| `TokenSaleWrapper` (`contracts/token-sale.js`) | `getOverview` → `get_overview`; `getInvestorDeposit(investor)` → `get_investor_deposit`. Sin `buy` (eso queda para el builder genérico + wallet). |
| `VaultWrapper` (`contracts/vault.js`) | `getOverview` → `get_overview`; `previewClaim(beneficiary)` → `preview_claim`; `getClaimHistory(beneficiary)` → `get_claim_history`. Sin método de claim (escritura). |
| `ActivityReporterWrapper` (`contracts/activity-reporter.js`) | `getOverview` → `get_overview`; `getReport(i)` → `get_report`; `getReportsForMilestone(i)` → `get_reports_for_milestone`; `getReportCount` → `get_report_count`. |
| `TemplateEngine` + `TEMPLATES` (`templates/engine.js`, `registry.js`) | 5 templates: `real-estate-rental` (LRE, ROI 8-12 %, fee 2 %, min 100/max 10.000 USDC, 100 inversores, hitos disbursement 70/20/10 + retornos trimestrales 25×4), `trade-finance` (LTF, 5-8 %, 1,5 %), `agricultural-lending` (LAG, 10-15 %, 2 %), `microfinance` (LMF, 12-18 %, 2,5 %), `event-finance` (LEV, 15-25 %, 3 %). `generateEscrowConfig`: hitos `disbursement` = % de `totalAmount` → receiver `operatorAddress`; hitos `return` = % de `returnAmount` → receiver `vaultAddress`; `platformFee` = override o el del template; `trustlineAddress:""` y `receiverMemo:0` **hardcodeados** (`engine.js:32-64`). |
| `RoleMapper` / `generateRoleMapping` (`roles/mapper.js`, `engine.js:68-89`) | `operator→serviceProvider`, `verificationAgent→approver`, `poolManager→releaseSigner`, `arbitrator→disputeResolver`, `platform→platformAddress`; warnings solo ante solapes parciales (las dos variantes chequean pares distintos: engine operator/verification y operator/poolManager; mapper operator/verification y operator/arbitrator). |
| Utils (`utils/soroban.js`, `utils/format.js`) | `invokeSorobanView` (simulación read-only), `buildSorobanTransaction` (§5.2), `formatUsdc/parseUsdc` (USDC 7 decimales), `computeEvidenceHash` (SHA-256 hex vía `crypto.subtle`). |

#### 4.4 Huecos README/comentarios vs API real

`deployTokenization()` y `buildBuyTransaction()` se nombran en comentarios/errores (`client.js:45,81`) pero **no existen** en los `.d.ts` ni en el JS; no hay wrappers de escritura para `buy`, `claim`, `submit_report` ni deploy de contratos Lendara. El camino de escritura «directo» que sí funciona es el genérico: `buildSorobanTransaction(rpcUrl, passphrase, contractAddress, method, sourcePublicKey, args?)` → wallet firma → envío (vía TW helper o fuera del SDK). Además `createProject` devuelve un descriptor local sin direcciones desplegadas, y `LendaraClient` no expone `fundEscrow/resolveDispute` (§4.2): la superficie real es menor que la documentada.

### 5. Endpoints/strings observadas y flujo de firma

#### 5.1 Hosts y rutas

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

#### 5.2 Flujo de firma y envío (sin ejecución, leído del código)

1. **TW construye la tx:** los endpoints de escritura devuelven XDR sin firmar — contrato explícito en `tw-client.d.ts:7-10` («All endpoints return unsigned XDR that must be signed with a wallet and submitted via sendTransaction()») y tipo `EscrowDeployResult { contractId, unsignedXdr }` (`types/escrow.d.ts:44-47`); `createEscrow` lo reexpone tal cual (`client.js:63-71`).
2. **Firma la wallet del caller, fuera del SDK:** el SDK no importa wallet ni expone `signTransaction` (solo aparece en el ejemplo del README:202-207, «Sign with wallet (e.g., Freighter)»). El builder directo igual: `buildSorobanTransaction` hace `getAccount` → `TransactionBuilder` (fee `100`, timeout 30) → `simulateTransaction` → `assembleTransaction(...).build().toXDR()` y devuelve el XDR sin firmar asumiendo que «the caller is responsible for signing and submitting» (`utils/soroban.js:52-73`, `soroban.d.ts:16-20`). Args soportados: `address|u32|i128|string|bytes` (`soroban.js:77-92`).
3. **Quién envía:** por defecto, TW: `sendTransaction(signedXdr)` → `POST /helper/send-transaction` (actúa como relayer/submitter). Fuera del SDK, el caller podría enviar el XDR firmado por su cuenta vía `@stellar/stellar-sdk` contra su RPC, pero el paquete **no** incluye ese submitter (en `soroban.js` solo hay `simulateTransaction`/`getAccount`/`assembleTransaction`, nunca `sendTransaction` al RPC).
4. **Sin polling ni reintentos:** no hay loops/`setInterval`/retry en `dist/`; el único `timeout` es la validez de la tx (30 s en `TransactionBuilder`, `soroban.js:31,64`), no espera de confirmación. La confirmación/indexado de estado se delega en los GET helper de TW (§5.1). Matiz: `updateMilestoneStatus` rompe el flujo (descarta el XDR y finge éxito, §4.1), así que ese paso solo es firmable usando `TrustlessWorkClient` directo.

### 6. Dependencia Trustless Work: qué se pierde sin API key y qué queda

**Servicios TW que el SDK envuelve** (todos vía `x-api-key`): (a) *deployer* — `POST /deployer/multi-release` crea el escrow multi-release y devuelve `{contractId, unsignedXdr}`; (b) *operaciones de escrow* — fund, change-milestone-status, approve, release, dispute, resolve-dispute, todas devolviendo XDR sin firmar; (c) *helpers* — `send-transaction` (envío de la tx firmada), `get-escrows-by-signer/by-contract-ids`, `get-multiple-escrow-balance` (lecturas/indexado que TW mantiene server-side) y `set-trustline`. Config que exige: `trustlessWorkApiKey` requerida por tipos (sin `orgId`: la key identifica la cuenta/org en TW), `baseUrl` según entorno (dev en testnet, prod en mainnet, o override). Los contract IDs no están en la config: llegan como parámetro o como respuesta del deploy.

**Si la API/clave no está:** el constructor no valida ni llama a la red, así que instanciar no falla; el primer método TW sí: manda `x-api-key` con el valor configurado (vacío/undefined incluido) y ante un 401/403 lanza `TW API <path> failed (<status>)…`. **No hay fallback a Soroban directo para escrows:** no hay addresses de factory de escrow, ni ABI/bindings del contrato de escrow TW, ni deploy propio; el builder genérico sirve para contratos que el caller ya conozca, no para recrear el escrow multi-release de TW.

**Qué queda usable sin TW** (con solo Soroban RPC y direcciones conocidas): templates + `generateEscrowConfig`/`generateRoleMapping` (JSON listo para cualquier deployer), lecturas `TokenFactory/TokenSale/Vault/ActivityReporter` si los contratos Lendara equivalentes están desplegados con esos nombres de método (`get_overview`, `preview_claim`, `balance`, …), `buildSorobanTransaction` para construir XDR de escritura de cualquier contrato (p. ej. el `buy` de token-sale del ejemplo), y los utils de formato/hash. **Qué se pierde:** deploy y fondeo del escrow, todo el ciclo de milestones (salvo reconstruirlo a mano con el builder genérico si se conociera la interfaz del contrato de escrow, que el paquete no trae), el relayer `send-transaction`, los GET de escrows/balances por rol o contrato, y `setTrustline`. En síntesis: sin TW se conservan las «piezas Lendara» (templates/roles/lecturas/utils) y se pierde exactamente el núcleo escrow + envío + indexado.

### 7. Veredicto slice (reeemplazo)

- Reimplementar los contratos Soroban de escrow multi-release (con factory/deploy que devuelva `contractId`+XDR sin firmar, roles de TW y fee de plataforma por milestone) y los contratos Lendara token/sale/vault/reporter con los métodos que leen los wrappers.
- Reemplazar la API TW por un backend propio con las 12 rutas de §5.1 (deploy, operaciones de milestone, `send-transaction` como relayer, consultas de escrows/balances y trustline) autenticado por API key por organización.
- Mantener la firma en la wallet del usuario (el SDK nunca custodia claves: solo construye XDR) y reemplazar el relayer TW por submit propio contra Soroban RPC si se quiere prescindir también del envío delegado.
- Agregar lo que hoy TW pone server-side y el SDK no trae: indexer/listener de estado de escrows y milestones y confirmación de txs (hoy: GET helpers de TW + cero polling).
- Esfuerzo acotado por el lado SDK: las piezas locales (templates, roles, lecturas simuladas, builder genérico, formato USDC) se reutilizan tal cual cambiando `baseUrl`/RPC; el trabajo real está en contratos + backend/indexer.

LENDARA_SDK_DONE
