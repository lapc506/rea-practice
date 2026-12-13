# Packet lendara-sdk-npm — Reverse engineering del paquete `@lendara/sdk` (npm)

## Contexto (standalone)
- Repo: rea-practice (Gap Analysis CCCBR, ver `website/docs/gap-analysis/competitors/lendara.md`
  y `website/docs/labs/competitors-research/lendara/RESULTADOS.md`: Lendara = SDK/protocolo de inversión
  on-chain testnet con escrow por hitos, template `real-estate-rental`, fee 2 %).
- Pregunta madre (gap-analysis): ¿qué pasaría si CCCBR quisiera **no usar las API keys de
  Trustless Work** y programar sus **propios smart contracts Soroban**?
- Tu slice: SOLO el paquete npm `@lendara/sdk`, analizado estáticamente (managed code).

## Metodología REA (obligatoria)
Consultá https://github.com/morluto/awesome-reverse-engineering/blob/main/README.md
(sección de managed code / decompilación equivalente para JS) y adaptala: desempaquetar,
inspeccionar entrypoints/tipos, buscar strings/endpoints como en un binario.
Citalo en el método de tu RESULTADOS. Sin ejecutar código del paquete, sin red en runtime,
sin wallets ni claves reales (si hubiera claves de ejemplo/test, solo citá su forma).

## Fuentes (únicas)
- Paquete npm `@lendara/sdk` (registry público).
- README/URLs públicas que el propio paquete referencie (solo documentar, no navegar de más).

## Método obligatorio
1. En `/tmp/opencode/lendara-sdk-rea` (creala): `npm view @lendara/sdk` (versiones, deps,
   entrypoints, license, repo) y `npm pack @lendara/sdk` → descomprimí el tarball ahí.
   Nunca dentro del repo rea-practice; no `npm install` ejecutable del paquete.
2. Inventario: `package.json` (main/module/types/exports/scripts), árbol de archivos,
   tamaños, sourcemaps (¿vienen? ¿reconstruyen `src/`?), bundles ¿minificados?
   Si hay `.d.ts`, extraé la API pública completa (clases/métodos/firmas).
3. Strings/endpoints con `grep`/`strings` sobre dist: hosts (Trustless Work API, Stellar
   Horizon/Soroban RPC, IPFS), rutas REST, headers (`apiKey`/`authorization`), nombres de
   contratos/IDs por red, eventos. Registrá método+path+archivo:línea de la evidencia.
4. Flujo de firma: cómo se construye/retorna el XDR sin firmar, qué se espera de la wallet
   (`signTransaction`), quién envía la transacción, reintentos/polling si existen.
5. Mapa de dependencia Trustless Work: qué métodos del SDK delegan en su API (crear proyecto,
   crear escrow, milestones, claim/preview), qué config exige (apiKey, orgId, network,
   contractIds), y qué pasa si esa API/clave no está (¿fallback Soroban directo? ¿error duro?).
6. Guardá artefactos de análisis (inventarios, listas de endpoints) en
   `website/docs/labs/competitors-research/lendara-sdk/raw/` SOLO si son texto derivado de menos de 100 KB total;
   el tarball y el paquete descomprimido quedan en /tmp (fuera del repo).

## Entregable: website/docs/labs/competitors-research/lendara-sdk/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets) — foco: ¿SDK delegado en Trustless Work o cliente Soroban directo?
2. Método REA aplicado + tabla fuente/versión analizada/artefacto.
3. Paquete: estructura, entrypoints, tipos, sourcemaps, licencia, dependencias relevantes.
4. API pública del SDK (tabla: método, firma resumida, efecto).
5. Endpoints/strings observadas: tabla host+path, auth, archivo. Redactar valores de claves.
6. Dependencia Trustless Work: qué se pierde sin API key (servicios TW que el SDK envuelve),
   y qué queda si se quita (¿algo usable directo sobre Soroban RPC?).
7. Veredicto slice: esfuerzo de reemplazo (qué habría que reimplementar: contratos, factory,
   listeners, firma/custodia) en 5 líneas máx. Cerrar con `LENDARA_SDK_DONE`.
No edites otros archivos. Sin credenciales. Sin ejecutar el paquete. Sin tocar teléfono/app CCCBR.
