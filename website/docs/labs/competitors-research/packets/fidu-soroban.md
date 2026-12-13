# Packet fidu-soroban — Precedente Fidu: repo Soroban propio + SOW Instawards (PDF)

## Contexto (standalone)
- Repo: rea-practice (Gap Analysis CCCBR, ver `website/docs/gap-analysis/competitors/lendara.md`:
  Lendara depende de Trustless Work API key + SDK testnet).
- Pregunta madre (gap-analysis): ¿qué pasaría si CCCBR quisiera **no usar Trustless Work**
  y programar sus **propios smart contracts Soroban**? Fidu es el precedente a medir.
- Tus slices: SOLO (a) repo `alejandroqueru/fidu` y (b) su PDF de SOW Instawards.

## Fuentes (únicas)
- https://github.com/alejandroqueru/fidu (clon shallow SOLO en /tmp/opencode/fidu-rea)
- https://github.com/alejandroqueru/fidu/blob/main/Fidu%20-%20Instawards%20SOW.pdf
  (crudo: https://raw.githubusercontent.com/alejandroqueru/fidu/main/Fidu%20-%20Instawards%20SOW.pdf)

## Método obligatorio
1. Cloná shallow en `/tmp/opencode/fidu-rea`. Inventario: árbol, README, workspace Cargo
   (¿contratos Soroban? versión del SDK de Soroban, targets), módulos de contrato
   (escrow/token/vault/milestones/rewards según haya), eventos, storage, roles/admin,
   tests (`#[test]`), scripts de deploy, frontend/integraciones si existen.
2. Grep de acoplamiento: `trustless`/`apiKey`/`horizon`/`soroban-rpc`/`stellar` en todo el árbol.
   Determiná qué está implementado on-chain propio vs delegado a servicios externos.
   No ejecutes builds ni tests pesados (solo lectura de código; `cargo tree` no, alcanza manifest).
3. PDF: descargalo a `/tmp/opencode/fidu-rea/Fidu-SOW-Instawards.pdf` y convertilo con
   markitdown vía uvx (`uvx --from "markitdown[pdf]" markitdown ...`, método que funcionó en
   Webprop) o pdftotext como control cruzado. Guardá el `.md` derivado en
   `website/docs/labs/competitors-research/fidu-soroban/raw/` si pesa menos de 200 KB.
   Extraé: alcance, fases/entregables, timeline, equipo/perfiles, supuestos/exclusiones,
   criterios de aceptación, y montos/horas **solo si el SOW los declara** (citá página/sección).
   REDACTÁ emails/teléfonos/personas si aparecieran (roles sí, datos de contacto no).
4. Scrapling/webfetch solo si un enlace del repo es imprescindible; la evidencia es repo+PDF.

## Entregable: website/docs/labs/competitors-research/fidu-soroban/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets) — foco: ¿Fidu probó contratos Soroban propios sin Trustless Work?
2. Método/fuentes: tabla con artefactos (ruta clon, commit HEAD, PDF páginas/bytes, conversión).
3. Repo: stack, contratos (tabla: módulo, responsabilidad, funciones clave, eventos, tests),
   roles/admin/upgrade, y lista de dependencias externas (qué sigue delegado y a quién).
4. SOW Instawards: alcance por fases, timeline, entregables, supuestos/exclusiones y
   esfuerzo declarado (horas/meses/equipo si figura; si no figura, decirlo: no inventar).
5. Transferencia a CCCBR: qué piezas serían reusables para un escrow de alquiler/depósito
   propio (hitos, roles, custodia, eventos) y qué NO resuelve (contrato de alquiler,
   inquilino, moneda local, dispute legal CR).
6. Veredicto slice: viabilidad + orden de magnitud del trabajo propio sin Trustless Work,
   anclado en el SOW (no en intuición). Cerrar con `FIDU_SOROBAN_DONE`.
No edites otros archivos. Sin credenciales. Sin ejecutar builds. Sin tocar teléfono/app CCCBR.
