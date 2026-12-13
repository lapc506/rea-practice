# 23 — Corrección Jidoka: markdown movido a Docusaurus + determinación Soroban sin Trustless Work

> Parada Jidoka del usuario: se venía editando markdown *dentro* de `labs/` (fixes MDX,
> packets, síntesis) cuando la instrucción vigente era que **todos los markdown queden
> navegables desde Docusaurus, moviéndolos** a su árbol. Este finding registra la
> corrección, la política de logs y la determinación pedida sobre Lendara/Soroban.

## 1. Move ejecutado (no más edición en `labs/`)

- **38 markdown** de `labs/` (packets, RESULTADOS, síntesis, ledgers, raw `.md`,
  `fase2-frida/CAPTURE-SUMMARY.md`, README de labs) **movidos** a
  `website/docs/labs/` espejando rutas. Quedan **0** `.md` de autoría en `labs/`
  (solo `node_modules/`, que es dependencia, no documentación).
- Eliminada la segunda instancia de docs (`path: ../labs`, ruta `/labs/**`): ahora Labs
  es un `docSidebar` del docs principal (`labsSidebar` autogenerada desde `docs/labs/`),
  ruta `/docs/labs/**`. Borrado `website/sidebars-labs.js`.
- Ajustes hechos **en destino**: landing sin `slug: /`, packets nuevos con `<200 KB`
  escapados, autolink `<https://…>` → link markdown, y referencias `labs/…` →
  `website/docs/labs/…` en la documentación viva (78 reemplazos; los findings
  históricos conservan la referencia a la ruta de su momento).
- Workers en vuelo (SDK/Fidu) fueron frenados con orden Jidoka de no escribir en
  `labs/`: su evidencia quedó en `/tmp/opencode/…` y se integró **directamente**
  a `website/docs/labs/competitors-research/{lendara-sdk,fidu-soroban}/`.
- Build Docusaurus verde tras el move (38 rutas `/docs/labs/**`).

Lo que queda en `labs/` fuera del sitio: scripts y artefactos no-markdown
(`raw/` HTML/JSON/PDF, `.py`/`.js` de laboratorio) — reproducibles y referenciados
desde los RESULTADOS, que ahora viven en Docusaurus.

## 2. Política de logs: anonimizar derivados + gitignorear el crudo (ambas)

Pregunta del usuario: «en vez de gitignorear `logs/` ¿no debería anonimizarlo?».

- **Anonimizar alcanza para lo publicado** (y ya es la práctica de este repo:
  `CAPTURE-SUMMARY.md` redactado, findings con serial truncado `ACAL…1016`, sin
  emails/teléfonos/tokens). Pero anonimizar bien es más que regex: hay que cubrir
  `sessionKey/visitorKey`, Bearer/JWT, emails, teléfonos, seriales completos e IPs;
  un hash de un ID persistente sigue siendo *linkable* (mejor `<redacted>` que hash
  en docs públicas); y **git no olvida**: una vez pusheado, ni el reescrito de
  historia borra copias/clones.
- **Gitignorear el crudo** es la defensa por defecto: los logs de captura (con IDs de
  analítica) nunca deberían depender de que un regex no falle. Costo: el sweep queda
  «sucio» de ruido local — se resuelve ignorando, no publicando.
- **Decisión aplicada**: `logs/` agregado a `.gitignore` (los ya trackeados no se
  destrackean; un log puntual se puede `git add -f` tras anonimizarlo) + derivados
  anonimizados como única evidencia publicada de capturas.

## 3. Determinación Soroban sin Trustless Work (para el Gap Analysis)

Evidencia: paquetes/repo analizados estáticamente (sin ejecutar código del SDK, sin
builds de Fidu, sin claves). Detalle navegable en
`/docs/labs/competitors-research/lendara-sdk/RESULTADOS` y `…/fidu-soroban/RESULTADOS`;
síntesis en la página «CCCBR vs Lendara» de la pestaña Gap Analysis.

- **`@lendara/sdk@0.1.0` (npm, REA managed-code)**: cliente **delegado en Trustless
  Work** — 12 rutas REST con `x-api-key` (`tw-client.js`): deploy multi-release,
  fund, milestones (change/approve/release/dispute/resolve), `send-transaction` como
  relayer, consultas de escrows/balances y trustline. Devuelven XDR sin firmar para
  la wallet; **sin fallback Soroban para escrows**, sin polling/reintentos/indexer.
  `buyTokens()` es stub; `updateMilestoneStatus` descarta el XDR de TW.
  Sobre Soroban RPC solo hay lecturas simuladas + `buildSorobanTransaction` genérico.
- **Sin API key no hay escrow**: el primer `fetch` falla duro (401/403 → error, sin
  fallback). Quedan reutilizables templates/roles, formateo USDC, hash de evidencia
  y lecturas — se pierde deploy, fondeo, milestones, relayer e indexado (el núcleo).
- **Reemplazo = construir la plataforma**: contratos Soroban (escrow multi-release con
  factory/roles/fee + token/sale/vault si se mantiene la superficie), backend propio
  con las 12 rutas y auth por organización, submitter propio o vía wallet, indexer
  de eventos/confirmaciones, operación mainnet (admins/multisig, sponsorship) y
  **auditoría** antes de custodiar fondos.
- **Precedente Fidu (repo `alejandroqueru/fidu` + SOW Instawards PDF)**: su contrato
  propio `Domi Lease` (Soroban SDK 30, testnet) es de **registro** (acuerdo por hash,
  pago de renta USDC/XLM, pago externo por `receipt_hash`, evidencia, decisiones,
  historial); la **custodia del depósito sigue en Trustless Work** (`single-release/v2`
  vía API) y `record_deposit_outcome` solo registra el reparto (validación de 7 líneas).
  El SOW (30 días, US$5.000 / 155 h: mainnet 75 h con **12 h** de migración TW,
  marketplace 50 h, admin 30 h, infra US$350) planea lanzar «**without deploying a
  custom contract**» (DB + verificación por hash de tx): **cero horas declaradas**
  para un escrow de custodia propio/auditable. Esas cifras no se pueden extrapolar
  como presupuesto de la custodia CCCBR.

**Respuesta a «¿qué pasaría?»**: CCCBR no «saca la key y programa dos contratos» —
desaparece el deployer, el ciclo de milestones, el relayer y el índice (todo TW), y
toca construirlos + operarlos + auditarlos, con fricción extra de wallets/USDC frente
a alquiler mensual en colones/SINPE y validez legal CR del contrato de alquiler
(que ningún contrato Soroban resuelve solo). El camino de menor riesgo que prueba
Fidu es registro-on-chain primero, custodia propia después y auditada.

## 4. Pendiente pull-vs-push (explicado)

- **Pull**: el backend CCCBR descarga de WASI (con `id_company`+`wasi_token` de la
  agencia) en un job o al disparar `publication-import`, copia campos/fotos a su
  storage y marca `externalSyncedAt`/`importSource='WASI'` con `isWasiAlly=false`.
- **Push**: WASI (como portal aliado) *envía* la propiedad a CCCBR al publicarla la
  agencia (`portal/send-property`); CCCBR la recibe por webhook/API ya normalizada.
- **Señales a favor del pull** (findings 14/19): códigos crudos WASI conservados con
  etiqueta (`externalPropertyType/StatusOnPage/Availability`), `externalSyncedAt`
  por registro, fotos **copiadas** a storage CCCBR (mismos hash en duplicados),
  `isWasiAlly=false`, y un endpoint CCCBR `publication-import` que «dispara» la
  ingesta desde la app del broker. Nada de eso es prueba: un push bien hecho podría
  imitar varias señales, y falta la huella típica del push (`isWasiAlly=true`,
  `portals[]` en el DTO, que no aparecen).
- **Para cerrarlo** (requiere cooperación/credenciales de una agencia, no está en
  este entorno): (a) *muestra real WASI* — comparar un `id_property` conocido en
  ambos sistemas campo a campo (`private_area`, unidades, owner, `features`,
  `id_Property` vs `id_property`); (b) *correlación temporal* — cambiar un dato en
  WASI y observar cuándo cambia `externalSyncedAt`/el contenido en CCCBR: lag de
  minutos tras el cambio sugiere push o sync frecuente; lag solo tras tocar
  «importar» en CCCBR sugiere pull on-demand; actualizaciones simultáneas de muchos
  `IMP-*` sugieren cron de pull. Sin backend logs ni cuenta WASI Pro, el mecanismo
  queda **inferido**, no observado — por eso sigue 🔶 en el mapa de pendientes.
