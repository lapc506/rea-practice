# 24 — Normalización del tree de Labs: un archivo-tema por competidor (fuera los `RESULTADOS.md` en mayúsculas)

> Aprobado por la usuaria («Aprobado tal cual» al tree propuesto, y corrección posterior:
> una misma fuente/competidor = un solo archivo de evidencia).

## Qué cambió

- **Move previo** (finding 23): todo el markdown salió de `labs/` a `website/docs/labs/`.
  Este paso normaliza *nombres y agrupación* de ese árbol, sin tocar contenido
  (solo democión de headings al fusionar y actualización de referencias).
- **De 41 a 39 archivos**: los 15 `RESULTADOS.md` repetidos en carpetas-slice
  desaparecen; cada slice pasa a un archivo-tema kebab-case en la carpeta de su línea:
  - `api-testing/`: `dart-dogfood.md`, `newman.md`, `playwright.md`, `notas-flutter-testing.md`
  - `competitors-research/`: `chozi.md` (fusiona search+rent), `lendara.md` (fusiona
    ejemplo GitBook + RE del SDK npm como Parte B), `grok-bot.md`, `fidu-soroban.md`,
    `index.md` (ex-SINTESIS), `ledger.md` (ex-LEDGER), `raw/` único por línea
  - `prm-research/`: `cloudbeds.md`, `pricelabs.md`, `xamplify.md`, `market.md`,
    `webprop.md`, `index.md`, `ledger.md`, `raw/webprop-billing-deck.md`
  - `fase2-frida/capture-summary.md`, `socketio-lab/index.md`,
    `wasi-crawl/crawl-resultados.md`, landing `website/docs/labs/index.md` (ex-README)
- **Packets intactos** (`packets/*.md`, ya kebab-case): son los contratos de origen de
  cada worker; la evidencia se fusiona por competidor, la procedencia no se borra.
- **Ledger por competidor**: una fila por archivo-tema (Chozi y Lendara fusionados
  citan sus dos packets/workers).

## Reglas de nombre resultantes (para todo markdown nuevo)

1. Vive en Docusaurus desde el inicio (`website/docs/…`), nunca nace en `labs/`.
2. Nombre = tema en minúsculas-kebab (`chozi.md`), nunca genéricos en mayúsculas
   (`RESULTADOS`, `LEDGER`, `SINTESIS`) ni repetidos entre carpetas.
3. Una fuente/competidor = un archivo; las superficies distintas van como `Parte A/B`
   dentro del mismo archivo.
4. `raw/` solo para dumps derivados en `.md` dentro de la carpeta de su línea.

## Rutas

Las rutas viejas `/docs/labs/**/RESULTADOS/` dejan de existir (sin plugin de
redirects instalado; links internos actualizados). Las nuevas son
`/docs/labs/<línea>/<tema>/` — p. ej. `chozi-search/RESULTADOS` → `chozi`,
`lendara-sdk/RESULTADOS` → `lendara` (Parte B: SDK npm).
