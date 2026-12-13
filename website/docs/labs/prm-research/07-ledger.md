# Ledger PRM research (subagents-opencode / herdr)

| Slice | Worker | Packet | Salida | Estado |
|---|---|---|---|---|
| prm-cloudbeds | prm-cloudbeds | packets/prm-cloudbeds.md | cloudbeds.md | done+reviewed (tab cerrada) |
| prm-pricelabs | prm-pricelabs | packets/prm-pricelabs.md | pricelabs.md | done+reviewed (tab cerrada) |
| prm-xamplify | prm-xamplify | packets/prm-xamplify.md | xamplify.md | done+reviewed (tab cerrada) |
| prm-market | prm-market | packets/prm-market.md | market.md | done+reviewed (tab cerrada) |
| prm-webprop | prm-webprop | packets/prm-webprop.md | webprop.md | done+reviewed (tab cerrada) |

Integración: `index.md` (controlador) + finding 20 en website/docs/bitacora/.

Reglas: workers no editan fuera de su slice; clones xAmplify solo en /tmp/opencode;
sin credenciales; sin tocar teléfono/app CCCBR. Integración posterior = controlador
(finding + síntesis), nunca merge directo de workers.
