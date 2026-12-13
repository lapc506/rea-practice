# Síntesis PRM research + gap WASI→CCCBR (controlador)

Fecha: 2026-12-13. Método: 5 workers herdr (`website/docs/labs/prm-research/packets/*`) con Scrapling
(markitdown vía `uvx` solo para el PDF de Webprop; clones xAmplify solo en `/tmp/opencode`).
Reportes por slice: `prm-cloudbeds/`, `prm-pricelabs/`, `prm-xamplify/`, `prm-market/`,
`prm-webprop/` (cada uno con su archivo-tema + `raw/`). Este documento integra y responde
las dos frases preguntadas por el usuario.

## 1. Qué significan las dos frases

### 1a. «CCCBR expone solo landArea/constructionArea en m² — private_area y las unidades se pierden»

- **Modelo WASI (fuente: guía oficial crawleada, `fields/areas`)**: cada propiedad guarda
  **tres** superficies, cada una con valor + unidad + etiqueta (9 campos):
  `area` (terreno), `built_area` (construida) y `private_area` (privada); ejemplo de la doc:
  1000 m² de terreno / 100 m² construidos / 90 m² privados. Unidades (`id_unit_*`):
  1=m², 2=cuadras, 3=hectáreas, 4=varas.
- **Modelo CCCBR observado** (payload de listings web 3464/5306, 77 claves):
  solo `landArea` y `constructionArea`, como **string** (`'48'`), sin campo de unidad;
  la web las renderiza siempre con sufijo «m²» fijo («Área terreno 48 m²»).
- **La pérdida**: (1) no existe clave `privateArea` entre las 77 → el área privada no tiene
  dónde ir en el DTO expuesto (no se sabe si el backend la guarda y el DTO la descarta);
  (2) las unidades tampoco se preservan → un lote medido en hectáreas o varas se mostraría
  como «m²» (error de escala silencioso). Advertencia de muestra: en Torres Bambú 106
  terreno=construcción=48, así que ni siquiera se puede confirmar cuál campo fuente alimentó
  a cada uno; hace falta una ficha con terreno ≠ construcción (pendiente Fase 2).

### 1b. «Se pierden además: for_transfer y la doble operación venta+alquiler (colapsa a un typeOperation), posición/360 de fotos, owner/comisión y el id_property de WASI (no expuesto)»

- **`for_transfer`**: en WASI es un boolean más (`for_sale`/`for_rent`/`for_transfer`,
  al menos uno en `true`). En CCCBR el catálogo `Mode` verificado es solo
  `{1: Venta, 2: Alquiler}` → la permuta/intercambio no tiene representación.
- **Doble operación venta+alquiler**: WASI permite `for_sale=true` y `for_rent=true` a la vez
  (con `sale_price` y `rent_price` propios). CCCBR guarda **un solo** `typeOperation`
  (ej. muestra: `rentPrice=385000`, `salePrice=null`) → si la fuente traía ambas, una se
  pierde en la traducción (cuál gana no está observado).
- **Posición/360 de fotos**: WASI `galleries[]` trae por foto `id?`, `url`, `position?` y
  `description` (`spherical` = foto 360). CCCBR expone `photos[]` como URLs planas
  reescritas a su storage (`storage/imported/wasi/properties/<id>/<hash>.jpeg`) →
  se pierden orden, marca 360 e ids de galería/foto. No hay forma de detectar un tour 360.
- **Owner/comisión**: WASI tiene endpoint de propietario (`GET /v1/property/owner/{id}` →
  `id_client`, nombre, contacto) y conceptos internos de comisión/portales. El DTO CCCBR
  no expone owner (el broker visible es el agente: `brokerExternalId`, nombre/teléfono/foto)
  ni comisión/portales. Coherente con no filtrar PII del dueño en un marketplace público;
  si existen en el backend, no son observables desde el DTO.
- **`id_property` de WASI no expuesto**: CCCBR reasigna registro propio `IMP-<id_Property>-26`
  y storage por ese id; entre las 77 claves **no hay** `externalPropertyId`. No se puede
  verificar si `id_Property` CCCBR coincide con el `id_property` WASI (las dos fichas
  duplicadas de Torres Bambú traen ids CCCBR distintos, 3522 vs 5365). Sin clave externa
  estable expuesta no hay join verificable fuente↔CCCBR ni deduplicación observable.

## 2. ¿Dónde queda documentado? ¿Hay gap-analysis?

No existe un archivo titulado literalmente «gap-analysis». El análisis de brecha
**es** la tabla de mapeo WASI→CCCBR del crawl, en tres capas:

| Capa | Archivo | Qué contiene |
|---|---|---|
| Evidencia completa (worker) | `website/docs/labs/wasi-crawl/01-crawl-resultados.md` §4 (tabla campo a campo), §5 «Foco: áreas», §7 pull-vs-push y evidencia faltante | Las dos frases salen de ahí, fila por fila |
| Destilado (finding) | `docs/journal/findings/19-wasi-crawl-mapeo.md` puntos 3–4 | Resumen ejecutivo de las pérdidas |
| Superficie sitio/docs | `docs/arquitectura.md`, `website/docs/03-arquitectura.md`, `website/docs/endpoints/05-wasi-import.md` | Mencionan la pérdida de `private_area`/unidades |

Este research PRM (finding 20) agrega la capa de comparación de mercado contra ese gap.

## 3. Mapa de homónimos (leer antes de comparar cualquier «PRM»)

| Fuente | «PRM» significa | Tipo real |
|---|---|---|
| RealPage, Investopedia (Buildium/TurboTenant/AppFolio…), RPM Pro | Property (Rental) Management | PMS de alquiler largo plazo, pre+post lease |
| Cloudbeds | — (no usa PRM) | PMS hotelero + Channel Manager + RMS de corta estancia |
| PriceLabs | — (RMS/pricing) | Motor de precios/calendarización para PMS de hospitalidad, con capa mid-term |
| Webprop | — (se define CRM SaaS para agencias) | CRM/agencias CR: listings, web, MLS entre agencias, firma electrónica, billing de suscripción |
| xAmplify (core+UI clonados) | **Partner** Relationship Management | Canal/vendor: partners, deals, leads, MDF, DAM, LMS |
| Zinfi (glosario) | **Partner** Relationship Management | Canal/vendor SaaS |
| PRMCore | ninguno (marca) | Loan servicing para bridge lenders; `PropertyCore` recién «COMING 2027» sobre colateral |

Contar xAmplify/Zinfi/PRMCore como «brecha CCCBR» sería error de categoría por homonimia
(demostrado en código clonado: cero entidades de propiedad/inquilino/renta en xAmplify).

## 4. Capacidades por sistema vs. CCCBR (evidencia por slice)

- **PriceLabs (API parseada: 37 paths / 47 ops, `X-API-Key`, 321 schemas)**: calendario
  diario de precios, descuento mensual 0–75 %, LOS pricing, min-stay market-driven
  `mid_term`, perfiles estacionales, neighborhood data/comps, push a PMS con rate limits
  (3 syncs/día/listing), Report Builder/Listing Optimizer, MCP con OAuth custom-clients
  (mismo procedimiento para cuenta propia y para RM Partner). Presupone `listing_id`+PMS
  nocturno ya conectado: mecanismo reusable como referencia, no integrable tal cual a
  `rentPrice` fijo de largo plazo.
- **Cloudbeds (guía RMS hotelera)**: precios dinámicos ADR/ocupación, restricciones de
  duración, mezcla de canales/segmentos, sobreventa, forecast estacional (GOPPAR/TRevPAR).
  Sin mención a alquiler mensual/largo plazo. Transferencia solo analógica.
- **Property PM largo plazo (RealPage/Investopedia/RPM Pro)**: pipeline CRM pre-lease
  (leads/fuente/historial/follow-up), tours agendados con no-show tracking, aplicación +
  screening/verificación, e-signature de lease (DocuSign en Propertyware), lease admin
  (vencimientos, month-to-month, renovaciones), cobro online con fees explícitos,
  accounting/taxes/billing, maintenance/work orders + vendor portal, tenant portal.
  El depósito/garantía **no** aparece como módulo en ninguna de las 5 fuentes del slice.
- **Webprop CR (pricing + deck PDF vía markitdown-uvx)**: CRM SaaS US$29,99–99,99/mes por
  cupos (sin comisión % sobre transacciones), Dodo Payments como Merchant of Record
  (factura con cédula jurídica; hoy sin IVA agregado en CR), web propia+dominio, portales,
  MLS entre agencias con comisión pactada, firma electrónica con cupo mensual (10/50/100),
  Copilot IA, app móvil Pro/Max. No documenta channel manager vacacional ni módulo de
  administración de alquiler largo plazo (el perfil Tamarindo es una agencia operadora
  corta-estancia listada en su directorio, no un módulo WebProp). Su billing es el de
  **su suscripción**, no cobro de rentas a inquilinos.
- **xAmplify (benchmark negativo)**: Java 8/Spring Boot 1.2.5 + Angular 4.3.6 legacy,
  licencia ambigua en backend (sin `LICENSE`; pom declara `xAmplify`, UI declara MIT),
  ~2 tests backend. Único patrón transferible: ids externos por CRM
  (`sfDealId`, `crm_reference_id`, etc.) — analogía para el `id_property` no expuesto.

## 5. Gap CCCBR actualizado (inventario → transacción → operación → revenue)

1. **Inventario (gap WASI)**: sin `private_area`/unidades, sin dual venta+alquiler,
   sin `for_transfer`, sin metadatos de foto (posición/360/ids), sin owner en DTO,
   sin `id_property` externo estable. Todo sistema serio presupone este inventario limpio.
2. **Transacción**: sin contrato/e-signature de arrendamiento, sin depósito/garantía
   documentado, sin pago de renta ni invoicing (Webprop firma genérico y factura su
   suscripción; no es rent collection). CCCBR se detiene en contacto/ofertas/chat.
3. **Operación post-firma**: sin pipeline formal de leads/tours/screening, sin lease admin,
   sin accounting, sin maintenance/work orders, sin tenant portal, sin renovaciones.
4. **Revenue**: sin calendario de precios, sin tiers por duración de contrato, sin
   min-stay, sin datos de mercado por zona que justifiquen el precio. PriceLabs/Cloudbeds
   prueban el mecanismo, pero en hospitalidad nocturna; el análogo largo-plazo sería
   tiers 6/12/24 meses + reglas anti-hueco, inexistente hoy.

## 6. Veredicto

CCCBR hoy es un **marketplace de discovery/contacto/ofertas/chat**, no un PRM:
el gap no es un campo faltante sino las capas inventario-fiel → contrato/pago →
operación → revenue. El análogo CR más cercano relevado es Webprop (CRM de agencias
por suscripción), útil como referencia comercial/firmas/billing SaaS, no como motor
de alquileres. Para alquiler largo plazo las referencias de capacidad son los PMS
Property (RealPage/Buildium/TurboTenant/RPM Pro); para pricing por duración, PriceLabs
(vía mecanismos, no integración directa). xAmplify/Zinfi/PRMCore se excluyen por homonimia.

## 7. Artefactos y límites

- Workers: 5/5 `done` verificados (archivo-tema + marcador + raw/); tabs herdr retiradas.
- Clones: `/tmp/opencode/xamplify-prm-core` (23 MB) y `/tmp/opencode/xamplify-prm-ui` (637 MB),
  `--depth 1`, solo en /tmp/opencode como se pidió; no se ejecutó build/runtime.
- Fuentes comerciales (marketing/rankings con disclosure): describen promesa de categoría,
  no eficacia auditada. La única API especificada y parseada es la de PriceLabs.
- Pendiente que no se tocó en este slice: cerrar Fase 2 autenticada (login/contacto/ofertas
  con captura Frida v2, ya validada en público) y el payload real de `publication-import`.
