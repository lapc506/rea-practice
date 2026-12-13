# Síntesis competitors research (controlador)

Fecha: 2026-12-13. Método: 4 workers herdr con Chrome DevTools MCP (network/perfomance)
+ Scrapling; solo tráfico público, sin login/mutaciones, datos de contacto redactados.
Reportes (un archivo por competidor): `chozi.md`, `lendara.md`, `grok-bot.md`, `fidu-soroban.md` (+ `raw/`).

## Veredictos por slice

- **Chozi (rival directo)**: mapa por bbox con dos POST públicos (`public-search` paginado
  20/pág. y `public-search-markers` con cap 1000/`truncated`), respuesta GeoJSON con
  `prices{crc,usd}` y **dual venta+alquiler** (`price_type:"both"` con ambos precios a la
  vez). La landing SEO no expone API de listado: SSR/RSC + `ld+json`, 384 ítems declarados.
  Gana el gap dual/depósito/doble moneda, pero comparte las pérdidas de CCCBR:
  `property_area` único sin unidad (0 en ~50 %), sin `private_area`, sin `for_transfer`,
  sin 360 (371/371 imágenes), sin owner/comisión/`id_property` externo. Expone además
  más contacto en SSR (`whatsapp` 24/24, `contact` en detalle; redactado, nunca usado).
- **Lendara (adyacente)**: protocolo/SDK de inversión on-chain en **testnet**
  (`@lendara/sdk`): proyecto de 12 unidades / 100.000 USDC, escrow por hitos
  (70/20/10 + retornos trimestrales), `platformFee` 2 %, inversores que compran con
  USDC y reclaman del vault. Sin marketplace, sin contrato con inquilino, sin depósito
  de alquiler: la renta es la fuente del ROI que recauda el `operator`. Aprovechable
  como patrón escrow-por-hitos/vault, no como modelo de propiedad.
- **Grok Bot Directory (señal)**: ficha SSR de un bot comunitario de pricing nightly
  para Airbnb (min/max + target de ocupación, «13 adds», precio 0 USD en schema).
  Sin API observada de contenido, sin menciones a calendar/API/canales, enlace `x.ai`
  registrado y no seguido. Valor solo como patrón transferible (banda min/max +
  objetivo, a granularidad mensual en CCCBR), no como competidor de alquiler mensual.

## Lectura conjunta contra el gap CCCBR

| Brecha CCCBR | ¿Quién la cierra? |
|---|---|
| Dual venta+alquiler colapsado | **Chozi sí** (`both` + ambos precios); Lendara/Grok no aplican |
| Sin depósito/garantía como dato | Chozi expone `deposit` en `prices` (sin flujo de cobro); Lendara escrow es de inversión, no de alquiler |
| `private_area`/unidades perdidas | **Nadie** en lo relevado (Chozi: escalar sin unidad; Lendara: prosa) |
| `for_transfer` | Nadie lo expone en búsqueda pública observada |
| Fotos 360/posición | Nadie (Chozi conserva `id`+categoría de medio, todo `image`) |
| Owner/comisión/`id_property` | Chozi expone contacto de agente pero no owner/comisión ni id externo limpio |
| Pricing dinámico | Chozi: precios CRC+USD precalculados; Grok/PriceLabs: patrón min/max (ver `website/docs/labs/prm-research/`) |

## Publicación en el sitio

Páginas «CCCBR vs XYZ» dentro de la pestaña Gap Analysis (`/docs/gap-analysis/competitors/*`),
con dropdown «Competidores» en el navbar que enlaza a las mismas rutas (decisión A:
adentro, fuente única). Los reportes crudos son navegables en `/docs/labs/competitors-research/*`.
