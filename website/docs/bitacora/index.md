---
title: Bitácora
sidebar_label: Bitácora
---

# Bitácora — diario de inspección CCCBR

Hallazgos documentados a medida que se ejecuta cada paso (con el comando, el porqué y la evidencia). Desde el finding 26 la bitácora vive en esta pestaña: plano en disco, agrupada en el sidebar (Hallazgos / Decisiones y cierres).

| # | Nota | Tipo | Qué cubre |
|---|---|---|---|
| 00 | `00-entorno-toolchain.md` | Hallazgo | Toolchain instalado (REA 7.1.0, Node 24.24.0, JDK 17, JADX 1.5.7, Apktool 3.0.3), env vars y diagnóstico ADB inicial |
| 01 | `01-cccbr-flutter-pairip.md` | Hallazgo | Inspección completa: firma, manifiesto, permisos, `.env` embebido, endpoints Azure/Vercel, 194 archivos Dart, PairIP/R8 |
| 02 | `02-paso-a-paso-adb-pm-path.md` | Hallazgo | Paso a paso explicado: secuencia USB→WiFi→instalación→extracción y qué es `adb shell pm path` |
| 03 | `03-es-flutter-blutter.md` | Hallazgo | Evidencia de que es Flutter (8 señales), qué vio REA/JADX vs. qué vive en `libapp.so`, y qué haría Blutter |
| 04 | `04-arquitectura-diccionario.md` | Hallazgo | Arquitectura (feature-first, no Clean/Hexagonal), Riverpod, REST×2+Socket.IO sin GraphQL, sin SQLite (SharedPreferences+Secure Storage), conteos de ofuscación R8/Dart y diccionario de estructura |
| 05 | `05-socketio-cli.md` | Hallazgo | Socket.IO v4 (adapter, client-testing, emit/listen/broadcast) y CLI cliente desde la PC en `labs/socketio-lab/` — cuándo hace falta el celular y cuándo no |
| 06 | `06-frida-dinamico-preflight.md` | Hallazgo | Frida en el HONOR: frida-server enumera pero attach/spawn denegados sin root; caminos viables sin root (gadget, emulador, captura gnirehtet) |
| 07 | `07-secuencia-dinamico-y-blutter.md` | Hallazgo | Secuencia acordada: Fase 1 gnirehtet/tshark → Fase 2 Frida Gadget (SSL) → Fase 3 Blutter, solo sobre `com.orbitas.cccbr_app` |
| 08 | `08-fase1-captura-hosts.md` | Hallazgo | Resultados Fase 1: host API único en vivo (`cccbr-prod-api.azurewebsites.net`), auth/mapbox por ventana, anomalía del mensaje enviado, hallazgo UX de login |
| 09 | `09-duplicado-torres-bambu-106.md` | Hallazgo | Caso real: mismo apartamento (Torres Bambú 106) publicado dos veces por dos agentes HELCOR (clasificados 3464 y 5306, importados de WASI sin deduplicar) |
| 10 | `10-categorias-web-vs-app.md` | Hallazgo | Categorías web (59, con conteos de faceta) vs app (8 chips horneados): misma API `Category/get-all`, distinta presentación; mapeo etiqueta→ID y el caso «Casa» sin ID exacto |
| 11 | `11-ley7527-deep-research.md` | Hallazgo | Deep research Ley 7527 (arrendamientos urbanos/suburbanos): cero menciones en binario, DEX, recursos, assets y web examinada; únicos hits de «7527» son falsos positivos documentados |
| 12 | `12-legal-intermediacion-alquiler.md` | Hallazgo | Dossier aparte: la app no resuelve el contrato de alquiler — mapa paso a paso (contacto/ofertas/CRM presentes; contrato, depósito, pago, entrega y marco legal ausentes) |
| 13 | `13-arquitectura-backend-y-ofertas.md` | Hallazgo | Veredicto: frontend feature-first (no hexagonal) + backend monolito modular Express/Azure (hexagonal interno indeterminable); disección del Sistema de Ofertas (modelo, estados, flujo, lenguaje de compraventa) |
| 14 | `14-wasi-crm-comunicacion.md` | Hallazgo | WASI: la APK no habla con el CRM (`wasi`=0 en el binario); el backend importa server-to-server con `id_company`/`wasi_token` de la agencia hacia registros `IMP-*` |
| 15 | `15-api-schema-openapi-docusaurus.md` | Hallazgo | Schema completo reconstruido (`website/openapi.json`, 117 operaciones con `x-evidence`) renderizado estilo Holocron con docusaurus-openapi-docs (build estático OK) |
| 16 | `16-dogfood-api-testing.md` | Hallazgo | Dogfood con subagentes herdr (Playwright/Newman/Dart-Dio): catálogos y PropertyAd verificados en vivo (13+29+7 PASS), forma real de smart-search/brands y 401 volcados al spec; resto sigue sin verificar |
| 17 | `17-bff-y-patrones.md` | Hallazgo | ¿BFF o backend compartido? (veredicto: compartido, monolito modular) + patrones observables con nivel de confianza por patrón |
| 18 | `18-verify-evidence-ishikawa-patrones.md` | Hallazgo | /verify-evidence + /ishikawa sobre «sin evidencia de estos patrones / *Repository=0 / backend caja negra»: PASS acotado, NOT VERIFIABLE absoluto, causa raíz y contra-medida (Fase 2/3) |
| 19 | `19-wasi-crawl-mapeo.md` | Hallazgo | Crawl Scrapling completo de la guía WASI (43 págs. vía subagente herdr) y mapeo WASI→CCCBR: códigos `external*` conservados, tipos 31 vs categorías 59, pérdida de `private_area`/unidades, evidencia a favor de pull |
| 20 | `20-prm-research-y-gap-wasi.md` | Hallazgo | Research PRM con 5 workers herdr (Cloudbeds RMS, PriceLabs API/MCP mid-term, xAmplify Partner≠Property clonado en /tmp/opencode, mercado Property vs Partner vs lending, Webprop CR): significado de las pérdidas WASI y gap CCCBR por capas; síntesis en `website/docs/labs/prm-research/index.md` |
| 21 | `21-competidores-vs-y-tree-sitio.md` | Decisión y cierre | Competidores con API calls inspeccionadas (Chozi dual/mapa bbox, Lendara escrow testnet, Grok Bot solo ficha) vía 4 workers herdr + reestructura Docusaurus: Gap Analysis en subpáginas con 8 «CCCBR vs XYZ» adentro, dropdown Competidores y `labs/*` navegable en `/labs/**`; síntesis en `website/docs/labs/competitors-research/index.md` |
| 22 | `22-fase2-frida-gadget-cierre.md` | Decisión y cierre | Cierre Fase 2: Blutter PR #229 (Dart 3.13.7) → hook `DioMixin::fetch` + decodificador propio de Maps → 11 requests públicos en claro (analytics, app-version, featured/stats, detalle nuevo `PropertyAd/{id}`); OpenAPI a 118 ops `observed-app-fase2`; límites autenticados explícitos y restauración del teléfono (Play manual por PairIP) |
| 23 | `23-move-labs-a-docusaurus-y-soroban-propio.md` | Decisión y cierre | Corrección Jidoka: markdown de `labs/` **movido** a `website/docs/labs/` (38 archivos, sin instancia paralela, 0 `.md` en `labs/`); política logs (anonimizar derivados + gitignorear crudo); determinación Soroban sin Trustless Work (`@lendara/sdk` delegado vía 12 rutas TW, sin key no hay escrow; precedente Fidu = registro propio + custodia TW, SOW sin horas de custodia custom); explicación pull-vs-push pendiente |
| 24 | `24-normalizacion-tree-labs.md` | Decisión y cierre | Normalización del tree de Labs aprobada: fuera los 15 `RESULTADOS.md` en mayúsculas repetidos; un archivo-tema kebab-case por competidor/fuente (Chozi search+rent fusionados en `chozi.md`, Lendara ejemplo+SDK en `lendara.md`), packets intactos como procedencia, `ledger.md`/`index.md` por línea; rutas nuevas `/docs/labs/<línea>/<tema>/` |
| 25 | `25-numeracion-todo-el-sitio.md` | Decisión y cierre | Numeración `01-`, `02-…` en todo el markdown de autor del sitio (raíz, endpoints, gap-analysis con carpetas, labs con packets); fuera solo `docs/api/` (generado por el plugin). Docusaurus quita el prefijo de slug e id: 180/180 rutas idénticas antes/después; índices de carpeta sin número por diseño |
| 26 | `26-bitacora-tab-y-move-journal.md` | Decisión y cierre | Todo `docs/journal/` **movido** a esta pestaña (plano, una copia por entrada); sidebar explícita con grouping Hallazgos (00–20) y Decisiones y cierres (21–26); regla de escritura futura en `website/docs/bitacora/NN-…` |
| 27 | `27-ingenieria-diataxis-y-mui.md` | Decisión y cierre | Ingeniería (Diátaxis) reemplaza Docs/Arquitectura/Flujos y absorbe Labs; API Reference con sidebar propia; patrón MUI completo (Root/MuiTheme/toggle sincronizado) + dark por default en ambos sistemas; Infima queda solo como fallback interno del preset |
| 28 | `28-pricelabs-inventory-exhaustivo.md` | Hallazgo | Inventario exhaustivo de integraciones PriceLabs: 195 entradas / 191 únicos reales (los ~243 eran strings en el HTML; `mid-term-rentals` = 0 membresías). 145 potenciales con criterio documentado, 134 homepages scrapeadas; Streamline y Net2Rent mencionan Costa Rica, Stays es la única con `tenant`/`inquilino` |
| 29 | `29-pairip-redirect-instalador.md` | Hallazgo | PairIP tiene dos chequeos: firma (rota por el resignado Gadget) e **instalador** — los splits originales por ADB muestran el redirect «Descarga esta app de Google Play» porque el instalador no es `com.android.vending`; la restauración legítima solo puede hacerse desde Play Store |

Evidencia cruda (JSON de REA, logs, strings): `evidence/`, `logs/`, `work/` en la raíz del repo de práctica.
