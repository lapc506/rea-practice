# Ledger PRM research (subagents-opencode / herdr)

| Slice | Worker | Packet | Salida | Estado |
|---|---|---|---|---|
| prm-cloudbeds | prm-cloudbeds | packets/prm-cloudbeds.md | prm-cloudbeds/RESULTADOS.md | done+reviewed (tab cerrada) |
| prm-pricelabs | prm-pricelabs | packets/prm-pricelabs.md | prm-pricelabs/RESULTADOS.md | done+reviewed (tab cerrada) |
| prm-xamplify | prm-xamplify | packets/prm-xamplify.md | prm-xamplify/RESULTADOS.md | done+reviewed (tab cerrada) |
| prm-market | prm-market | packets/prm-market.md | prm-market/RESULTADOS.md | done+reviewed (tab cerrada) |
| prm-webprop | prm-webprop | packets/prm-webprop.md | prm-webprop/RESULTADOS.md | done+reviewed (tab cerrada) |

Integración: `SINTESIS.md` (controlador) + finding 20 en docs/journal/findings/.

Reglas: workers no editan fuera de su slice; clones xAmplify solo en /tmp/opencode;
sin credenciales; sin tocar teléfono/app CCCBR. Integración posterior = controlador
(finding + síntesis), nunca merge directo de workers.
