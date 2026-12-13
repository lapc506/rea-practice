# Ledger competitors research (subagents-opencode / herdr)

| Slice | Worker | Packet | Salida | Estado |
|---|---|---|---|---|
| chozi-search | comp-chozi-search | packets/chozi-search.md | chozi-search/RESULTADOS.md | done+reviewed (tab cerrada) |
| chozi-rent | comp-chozi-rent | packets/chozi-rent.md | chozi-rent/RESULTADOS.md | done+reviewed (tab cerrada) |
| lendara | comp-lendara | packets/lendara.md | lendara/RESULTADOS.md | done+reviewed (tab cerrada) |
| grok-bot | comp-grok-bot | packets/grok-bot.md | grok-bot/RESULTADOS.md | done+reviewed (tab cerrada) |
| lendara-sdk (npm @lendara/sdk, RE) | comp-lendara-sdk | packets/lendara-sdk-npm.md | lendara-sdk/RESULTADOS.md | done+reviewed (tab cerrada) |
| fidu-soroban (repo + SOW PDF) | comp-fidu | packets/fidu-soroban.md | fidu-soroban/RESULTADOS.md | done+reviewed (tab cerrada) |

Integración: `SINTESIS.md` (controlador) + findings 21 y 23 + páginas «CCCBR vs XYZ»
dentro de la pestaña Gap Analysis (`website/docs/gap-analysis/competitors/`), enlazadas
desde el dropdown Competidores del navbar. Árbol validado por el usuario (A adentro /
B todos los PRMs también / C profundidad aprobada). La extensión Soroban se documenta
como **hipótesis aparte** en la pestaña «Hipótesis Soroban» del navbar, no en este
ledger (este archivo es solo tracking de workers).

Reglas: inspección API solo de tráfico público del navegador (sin login, sin mutaciones,
sin credenciales; redactar tokens/cookies/datos de contacto). Workers no editan fuera de
su slice. Integración posterior = controlador (findings 21/23 + síntesis).
Fase 2 CCCBR (captura Frida) sigue en pausa: no tocar teléfono/app en este research.
