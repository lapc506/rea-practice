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
