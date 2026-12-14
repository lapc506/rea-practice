# 28 — Inventario exhaustivo de integraciones PriceLabs (191 únicos, 145 potenciales scrapeados)

> Subagent herdr `comp-pricelabs-inv` (packet en
> `website/docs/labs/competitors-research/packets/07-pricelabs-inventory.md`).
> Evidencia: `website/docs/labs/competitors-research/07-pricelabs-inventory.md`
> + CSV en `raw/pricelabs-inventory.csv` (191 filas).

## Corrección al slice previo

- El «~243 nombres» y las «4 integraciones `mid-term-rentals`» del slice
  PRM eran **ocurrencias de strings en el HTML** (navegación incluida).
  El array `integrations` real trae **195 entradas / 191 únicos**:
  `short-term-rentals` 129 membresías (127 únicos), `hotels` 89,
  `hostels` 4, `rv-campgrounds` 7, `others` 3, **`mid-term-rentals` 0**.
  Errata agregada al slice previo y a la página «CCCBR vs PriceLabs».

## Scrape de potenciales (criterio documentado en el inventario)

- **145 potenciales** (124 sí + 21 dudosos `?`): homepages scrapeadas
  **134 OK** (Scrapling Fetcher, delay ≥1,2 s), 7 fallidas (403/502/
  timeout/DNS/SSL/cuerpo vacío) y 4 sin link al vendor en su detalle
  PriceLabs (dominio no-verificable, sin adivinar).
- Señales en homepages: largo/mediano plazo **sí 58** / no 71 / ? 16;
  LATAM visible **sí 40**. El vocabulario dominante es channel
  manager/sincronización (50/134), automatización (22) y booking
  engine (14) — hospitalidad, no arrendamiento tradicional.
- Más relevantes para CCCBR: **Streamline** (monthly + long-term +
  deposit; enumera Costa Rica) y **Net2Rent** (Costa Rica explícita),
  **Stays** (única con `tenant`/`inquilino`), y los majors Lodgify,
  Hostaway, Guesty, Smoobu, Hospitable, Hostfully e Icnea.

## Veredicto

La mediana estadía de PriceLabs se atiende con pricing/descuentos sobre
PMS vacacionales (0 integraciones mid-term en su propia lista), no con
un ecosistema propio — se mantiene el veredicto del slice previo, ahora
con el inventario completo scrapeado en vez de una muestra.
