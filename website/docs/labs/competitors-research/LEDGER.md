# Ledger competitors research (subagents-opencode / herdr)

| Slice | Worker | Packet | Salida | Estado |
|---|---|---|---|---|
| chozi-search | comp-chozi-search | packets/chozi-search.md | chozi-search/RESULTADOS.md | done+reviewed (tab cerrada) |
| chozi-rent | comp-chozi-rent | packets/chozi-rent.md | chozi-rent/RESULTADOS.md | done+reviewed (tab cerrada) |
| lendara | comp-lendara | packets/lendara.md | lendara/RESULTADOS.md | done+reviewed (tab cerrada) |
| grok-bot | comp-grok-bot | packets/grok-bot.md | grok-bot/RESULTADOS.md | done+reviewed (tab cerrada) |

Integración: `SINTESIS.md` (controlador) + finding 21 + páginas «CCCBR vs XYZ» dentro
de la pestaña Gap Analysis (`website/docs/gap-analysis/competitors/`), enlazadas desde
el dropdown Competidores del navbar. Árbol validado por el usuario (A adentro / B todos
los PRMs también / C profundidad aprobada).

## Extensión Soroban sin Trustless Work (2026-12-13)

| Slice | Worker | Packet | Salida | Estado |
|---|---|---|---|---|
| lendara-sdk (npm @lendara/sdk, RE) | comp-lendara-sdk | packets/lendara-sdk-npm.md | lendara-sdk/RESULTADOS.md | pending |
| fidu-soroban (repo + SOW PDF) | comp-fidu | packets/fidu-soroban.md | fidu-soroban/RESULTADOS.md | pending |

Reglas: inspección API solo de tráfico público del navegador (sin login, sin mutaciones,
sin credenciales; redactar tokens/cookies/datos de contacto). Workers no editan fuera de
su slice. Integración posterior = controlador (finding 21 + síntesis).
Fase 2 CCCBR (captura Frida) sigue en pausa: no tocar teléfono/app en este research.
