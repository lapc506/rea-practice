# Webprop (Costa Rica): agencias, pricing y deck PDF — RESULTADOS

Slice único: Webprop. Fuentes limitadas a las 3 del packet (`website/docs/labs/prm-research/packets/05-prm-webprop.md`).
Fecha de captura: 2026-12-13 (hora del entorno, UTC-06:00).

## 1. Resumen ejecutivo

- WebProp se presenta en estas fuentes como un CRM SaaS genérico para agencias inmobiliarias
  («manage properties, clients and listings from one place»), **no** como un PRM de vacation
  rentals: en pricing y en el deck no aparecen módulos de reservas cortas, channel manager
  ni integraciones nombradas con Airbnb/Booking/VRBO.
- El ejemplo Tamarindo sí es de corta estancia: el perfil de RPM Vacation Rentals & Real Estate
  se etiqueta «Short-term rentals» y «Property management», con 107 propiedades en diciembre
  de 2026 según su propio texto. Eso describe a la agencia listada, no un módulo WebProp.
- Para alquiler de largo plazo las fuentes tampoco detallan un flujo propio (contratos de
  arrendamiento largo, cobro mensual al inquilino, garantías/depósitos): lo documentado es
  venta/listings, CRM, firma electrónica, portal web de la agencia y red entre agencias.
- El cobro es suscripción plana en USD a la agencia (Lite/Pro/Max, mensual o anual −20 %),
  procesada por Dodo Payments como Merchant of Record, sin IVA agregado hoy en Costa Rica;
  no se publica ninguna comisión porcentual de WebProp sobre ventas o alquileres.
- Frente al gap CCCBR/WASI del packet, estas fuentes muestran capacidad comercial/billing
  (web propia, dominio, portales, MLS entre agencias, firma electrónica, facturación de la
  suscripción con cédula jurídica), pero **no** prueban equivalencia de campos
  (`private_area`, `for_transfer`, dual venta+alquiler, fotos 360, `id_property`).

## 2. Fuentes

| URL | Método | Estado | Fecha | Artefacto |
|---|---|---|---|---|
| https://webprop.co.cr/real-estate-agencies/rpm-vacation-rentals-real-estate-tamarindo | Scrapling `Fetcher` (`work/scrapling-venv/bin/python`, scrapling 0.5.4); texto completo re-extraído con `Selector.get_all_text()` desde el HTML guardado | HTTP 200, HTML 152.015 bytes, SHA-256 `ddda2370d798d52d5df396c6f3c2b51950e30e853ddcf010a3bc81a6255431e0` | 2026-12-13 | `website/docs/labs/prm-research/prm-webprop/raw/agency-tamarindo.html`, `raw/agency-tamarindo.txt`, índice `raw/fetch-index.json`, log `raw/scrapling-fetch.log` |
| https://webprop.co.cr/pricing | Scrapling `Fetcher` (mismo venv); texto completo re-extraído con `Selector.get_all_text()` desde el HTML guardado. Sin fallback webfetch | HTTP 200, HTML 551.436 bytes, SHA-256 `db3b005d786d92e576dc959208b4b187689d70de35944022b6b9fc992ff51cc9` | 2026-12-13 | `website/docs/labs/prm-research/prm-webprop/raw/pricing.html`, `raw/pricing.txt`, índice `raw/fetch-index.json`, log `raw/scrapling-fetch.log` |
| https://wprop-static.net/marketing/decks/co_cr/webprop-billing-co-cr-en-US.pdf | Descarga `curl -L` del PDF original + **markitdown vía uvx**: `uvx --from "markitdown[pdf]" markitdown …` (markitdown 0.1.10). Las otras dos vías del packet fallaron (ver abajo) | HTTP 200, PDF 17 páginas / 780.999 bytes (pdfinfo), SHA-256 `d5297344b83e4c6fa324f63e3861a5ae846ecd5d175cb0136386adf5ce72fc59`; conversión OK con warnings `Could not get FontBBox…` en `raw/markitdown-uvx.log` | 2026-12-13 (PDF: `CreationDate: Mon Dec 7 19:57:37 2026 CST`, según pdfinfo) | `website/docs/labs/prm-research/prm-webprop/raw/webprop-billing-co-cr-en-US.pdf`, `raw/webprop-billing-deck.md`, intentos en `raw/markitdown-attempts.log` |

Vías markitdown probadas, en orden del packet:

1. `markitdown` en PATH: **falla** — `ModuleNotFoundError: No module named 'markitdown'`
   (el venv pipx enlaza a Python 3.14 pero sus paquetes instalados son cpython-312).
2. `work/scrapling-venv/bin/python -m markitdown`: **falla** — `No module named markitdown`
   (el venv de Scrapling no trae markitdown).
3. `uvx --from "markitdown[pdf]" markitdown`: **funciona** (markitdown 0.1.10) y es la salida
   guardada en `raw/webprop-billing-deck.md`. No hizo falta fallback a `pdftotext` como
   método principal; `pdftotext -layout` se usó solo como control cruzado de montos.

Nota de método Scrapling: el primer pase guardaba solo el `main` y truncaba pricing
(464 caracteres frente a 16.581 del texto completo); por eso el `.txt` final salió de
`Selector.get_all_text()` sobre el HTML ya descargado con `Fetcher`. No se usó webfetch.

## 3. Producto según fuentes

### 3.1 Qué es

El footer de ambas páginas lo define así:

> "WebProp is a SaaS CRM for real estate agencies to manage properties, clients and listings from one place. It brings Agentic Relationship Management (ARM) into the daily workflow, so staff and AI agents work from the same history." — `raw/pricing.txt:55`, `raw/agency-tamarindo.txt:135`

La razón social en el footer es «WEBPROP SpA» (© 2026). La infraestructura se declara en
Google Cloud con certificaciones ISO/IEC 27001, 27017, 27018, 27701, 9001 y 22301, y los
pagos vía Dodo Payments bajo PCI DSS 4.0.1 / GDPR / CCPA (`raw/pricing.txt:56-77`). Son
afirmaciones de la página, no auditadas en este slice.

### 3.2 La agencia ejemplo: RPM Vacation Rentals & Real Estate (Tamarindo)

Perfil de directorio WebProp, no una página de producto (`raw/agency-tamarindo.txt`):

- Nombre y zona: «RPM Vacation Rentals & Real Estate», «Real estate agency in Guanacaste»,
  dirección «Playa Tamarindo, Santa Cruz, Guanacaste»; área declarada: Tamarindo.
- Contacto publicado: teléfono `+506 2653-0738`; email ofuscado como `[email protected]`
  en la extracción; sitio `rpmvacationrentals.com`.
- Servicios etiquetados: «Residential sales», «Short-term rentals», «Property management».
- Texto de la agencia: fundada en 1999, trabaja «exclusively along the coast of Tamarindo
  and Playa Langosta»; más de cuarenta personas en reservas, housekeeping, jardinería,
  reparaciones internas y servicios al propietario; abre todos los días del año.
- Cartera declarada: «in December 2026 our catalogue lists 107 houses, villas,
  condominiums, and suites sleeping up to seventeen guests», con línea de mantenimiento
  on-call nocturna.
- Venta además de estancias: ayuda a compradores/vendedores en transacciones costeras y
  ofrece traslados al aeropuerto, vela, pesca deportiva, buceo y canopy.
- Contabilidad interna de la agencia (no atribuida a WebProp): el dueño Kevin Herman lidera
  un departamento contable con cuarenta años combinados, «paying utility bills and issuing
  clear monthly statements».
- La propia página pide reclamar el perfil («Is this your agency? Claim this profile») y
  cierra con el CTA de WebProp: «Organize listings, follow up on every lead, and close
  deals with WebProp» / «Try free for 15 days» / «15 days free on Pro and Max · Cancel anytime».

Conclusión del ejemplo: RPM es una operadora de **alquiler temporal/vacacional + venta +
property management** en la costa de Guanacaste. Nada en su perfil dice con qué plan de
WebProp opera ni que WebProp procese sus reservas.

### 3.3 Módulos y features para agencias (pricing)

La página de pricing afirma que cada plan incluye «every feature» y que los planes difieren
en capacidad; el deck lo repite salvo la app móvil (ver §3.5). Features incluidas en los
tres planes (Lite, Pro, Max), según la tabla comparativa de `raw/pricing.txt`:

- **Website**: sitio público de la agencia en subdominio WebProp, con listings, desarrollos
  y formularios; editable desde el portal. **Own domain**: dominio propio con verificación
  DNS y certificado HTTPS emitido por el portal.
- **Portal integration**: envía los listings a «the available portals it connects» y trae
  las consultas al portal; la agencia elige qué listings van a cada portal y quién recibe
  las consultas. No se nombran los portales en esta página.
- **Priority in the agency directory**: agencia destacada arriba del directorio público, en
  páginas de ciudad/zona, con logo en vez de iniciales.
- **Copilot AI** (asistente que busca listings/clientes/calendario/visitas y pide
  confirmación antes de cambiar algo), **Copilot SmartFill** (rellena formularios desde
  texto o audio, sin guardar hasta aplicar) y **Copilot Rank** (compara el precio del
  listing con comparables cercanos).
- **Network between agencies (MLS Network)**: comparte listings con agencias socias bajo
  una comisión pactada, sin porcentaje publicado; nunca comparte listings privados.
- **Private listings**: no aparecen en la web pública ni en la MLS; se comparten por enlace
  con código por email o el catálogo completo pasa a solo-invitación.
- **Financing and lenders**: tarjeta de financiamiento en cada listing de venta con pago
  mensual (valores de referencia o propios de la agencia) y prestamistas con tasas/cargos.
- **Analytics**: dashboards de listings, leads y funnel de conversión, con «each agent's
  commission splits ready to export» (exportable, sin porcentaje publicado).
- **Capacidades por plan** (`raw/pricing.txt:208-286`): agentes 5 / 10 / 25; propiedades
  10 / 50 / 100 (cuentan borradores y vendidas; archivar libera el cupo sin borrar el
  registro); desarrollos 10 / 50 / 100 (proyectos nuevos con tipologías, galerías y
  documentos, cada uno en su página); landing pages 10 / 50 / 100; almacenamiento
  10 GB / 50 GB / 100 GB; AI credits 1.000 / 3.000 / 5.000 por mes; Copilot Automations
  (reglas, hasta 5 acciones) 10 / 50 / 100; firma electrónica 10 / 50 / 100 solicitudes
  por mes (PDF firmado con certificado de finalización); Copilot Images 10 / 50 / 100
  ediciones por mes (quitar personas/desorden, amueblar ambientes vacíos, cambiar el
  cielo, imágenes para redes).
- **Mobile app** (iOS/Android: listings, clientes, mensajes, agenda, escáner de pase de
  visita): solo Pro y Max; Lite «Not available» (`raw/pricing.txt:413-420`).
- **Soporte**: asistente automatizado en los tres planes; casos humanos 1 / 3 / 5 por mes
  con tiempos objetivo de respuesta «Under 48 business hours» (Lite), «Under 24 business
  hours / With priority» (Pro) y «Under 8 business hours / With the highest priority»
  (Max) — la propia página aclara que es objetivo, no garantía; casos de ventas/billing no
  cuentan como casos humanos.
- **Contratos online** (sección «What WebProp Does»): «Send contracts for electronic
  signature and keep the sealed PDF with its audit trail» (`raw/pricing.txt:504-505`).
- **Adaptación CR declarada** (`raw/pricing.txt:530-532`): publicar cada propiedad en USD
  y colones y en español e inglés; la consulta de WhatsApp nocturna queda en la bandeja a
  la mañana siguiente junto a la propiedad, con visita agendada y acuerdos firmados en el
  mismo expediente. No hay un módulo de alquiler largo plazo nombrado como tal.

### 3.4 Pricing: planes, montos y moneda

Moneda: **USD en todos los casos** (precios «before tax»). Formato tal cual publicado
(decimal con coma). El toggle es mensual vs. anual («Annual (save 20% with annual
billing)», `raw/pricing.txt:80-81`).

| Plan | Mensual (launch) | Anual: equivalente/mes | Anual facturado | Tras las primeras 100 agencias | Usuarios | Propiedades | AI credits/mes | Automations |
|---|---|---|---|---|---|---|---|---|
| Lite — «For an agency starting to set up its account» | $29,99 USD/mo | $23,99 USD/mo | $287,88 USD billed annually | $41,99 USD/mo mensual; $33,59 USD/mo anual | 5 | 10 | 1,000 | 10 |
| Pro — «Most Popular», «For agents working on their own and small and medium agencies» | $49,99 USD/mo | $39,99 USD/mo | $479,88 USD billed annually | $69,99 USD/mo mensual; $55,99 USD/mo anual | 10 | 50 | 3,000 | 50 |
| Max — «For large agencies with many employees» | $99,99 USD/mo | $79,99 USD/mo | $959,88 USD billed annually | $139,99 USD/mo mensual; $111,99 USD/mo anual | 25 | 100 | 5,000 | 100 |

Fuente: `raw/pricing.txt:82-173`. Los valores coinciden con la diapositiva 2 del deck
(`raw/webprop-billing-deck.md:15-34`): Lite $29,99/mes o $287,88/año, Pro $49,99/mes o
$479,88/año, Max $99,99/mes o $959,88/año.

Condiciones asociadas en pricing:

- **Founding members**: «The first 100 agencies to pay an annual plan become founding
  members, each with a number of its own, from #001 to #100, kept for good» y el precio
  fundador se mantiene en cada renovación anual mientras siga anual. Incluye nombre en los
  créditos con badge numerado («Founding agency #038») y consejo de fundadores (línea
  directa con el fundador, acceso anticipado y voto trimestral). Al momento de la captura:
  «0 of 100 spots taken», «Confirmed: 0», «Founding spots left: 100». Los beneficios
  arrancan en la primera renovación anual: solo cuenta un plan anual pago y no reembolsado,
  60 días después del primer pago anual; la prueba gratuita sola nunca cuenta. «Prices are
  before tax» (`raw/pricing.txt:174-197`).
- **Prueba gratuita**: Pro y Max arrancan con 15 días gratis («Starts with 15 free days»,
  «15 days free on Pro and Max · Cancel anytime»). Lite no declara prueba en esta página.
- **Cambiar/cancelar** (FAQ): «You can upgrade or downgrade at any time. Changes take
  effect immediately and prorations are applied automatically»; «Cancel anytime… Your
  subscription will remain active until the end of the current billing period»
  (`raw/pricing.txt:510-515`).

Add-ons (solo Pro y Max; Lite «Not available»), de `raw/pricing.txt:287-323` y del deck
diapositiva 13 (`raw/webprop-billing-deck.md:176-193`):

| Add-on | Precio pricing | Precio deck (equivale) |
|---|---|---|
| Agente extra | $9,99 USD per agent a month / $7,99 USD per agent a month billed annually | $9,99 USD per agent a month, or $95,88 USD a year with annual billing |
| Pack de propiedades extra | $9,99 USD per 10 properties a month / $7,99 billed annually | $9,99 USD per pack of 10 properties a month, or $95,88 USD a year with annual billing |
| Pack de AI credits extra | 1,000 AI credits a month for $9,99 USD / $7,99 USD billed annually | $9,99 USD per pack of 1,000 AI credits a month, or $95,88 USD a year with annual billing |

Topes del deck: en Pro hasta 15 agentes extra, 5 packs de propiedades y 2 packs de créditos
(«which bring it to what Max includes»); en Max, «as many as you need, each billed». Se
conservan al moverse entre Pro y Max hasta los límites de Pro, se agregan/quitan desde
Billing (dueños o rol Billing) con prorrateo y se facturan en la misma factura de Dodo.

**Extended Support**: $299,94 USD facturado mensualmente y por separado del plan, igual en
Pro y Max (`raw/pricing.txt:456-465`; deck diapositiva 14: «$299,94 USD a month, the same
on both plans», suscripción mensual propia, no disponible en Lite ni durante la prueba).
Incluye setup, carga de listings (también desde Excel), sitio web, métricas, demos y
capacitación por videollamada, una persona en WhatsApp, revisión de reportes 1-a-1 dos
veces por mes y soporte prioritario; se puede agregar por un mes y cancelar.

### 3.5 Billing y comisiones según el deck

El deck (17 diapositivas, «Billing · Costa Rica · en-US») detalla el cobro de la suscripción:

- **Quién vende y factura**: Dodo Payments es «official reseller and Merchant of Record» de
  cada orden: procesa el pago, agrega el impuesto que aplique y emite la factura; la página
  de pago, el email de confirmación y la factura vienen de Dodo. «WebProp never sees or
  stores» los datos de tarjeta, tipeados en la página de Dodo (PCI DSS / GDPR). Soporte de
  cobros/reembolsos: `customer.dodopayments.com` y `support@dodopayments.com`; soporte de
  plan/cuenta: `support@webprop.co.cr`.
- **Impuestos en Costa Rica** (diapositivas 2 y 5, y FAQ de pricing): «Published prices
  exclude tax. Today Dodo Payments adds no VAT (IVA) in Costa Rica, so you pay the
  published price»; la factura de Dodo es de proveedor extranjero («ask your accountant how
  to record it»); «Not tax advice». Si cambia, el impuesto se agregará y se mostrará antes
  de pagar. Al pagar como empresa se ingresan nombre, dirección y número tributario
  («cédula jurídica») para que aparezca en la factura; hay guía «Taxes and invoices» y la
  FAQ de pricing indica que Dodo calcula si aplica IVA según la dirección de facturación.
- **Facturas**: cada cargo queda listado en Billing con su estado; Dodo envía cada
  confirmación con su factura por email. Para una factura especial de facturación anual:
  «Write to us» / «Contact us if you need a custom invoice» (pricing).
- **Moneda del cargo**: «In USD, WebProp's currency in Costa Rica» (deck, diapositiva 16).
- **Prueba de 15 días** (diapositiva 3): para Pro y Max, mensual o anual, una vez por
  agencia, con método de pago obligatorio para empezar; todo el producto con límites de
  prueba de 1,000 AI credits, 5 ediciones de imagen IA y 3 firmas por mes; al terminar,
  continúa en el ciclo elegido salvo cambio/cancelación. La viñeta destaca «0 charged until
  the trial ends» y «$49,99 per month for Pro after the trial · USD».
- **Cambios de plan** (diapositiva 9): subir cobra la diferencia del tiempo restante de
  inmediato, visible antes de confirmar; bajar deja la diferencia como crédito para cargos
  siguientes y no se permite si equipo o listings superan los límites del plan nuevo;
  cambiar de mensual a anual (o viceversa) exige cancelar y elegir de nuevo al terminar el
  período pago. «Annual billing saves 20% on Pro and Max and 20% on Lite».
- **Pago fallido** (diapositivas 10-11): la suscripción pasa a «Past due» con reintentos y
  emails los días 0, 3, 7, 14, 21 y 28; 14 días de acceso completo; desde el día 14,
  read-only (el sitio sigue online; responder clientes, notas, quitar miembros y archivar
  listings siguen disponibles); el día 30 sin pago la cuenta queda «Frozen» hasta pagar, y
  al cobrarse vuelve el acceso completo de inmediato. Estados: Trialing, Active, Past due,
  Unpaid, Canceled, Incomplete · Expired before payment.
- **Cancelación y reembolsos** (diapositiva 12): cancelar en cualquier momento desde
  Billing, activo hasta el fin del período ya pago; reembolso completo si se pide dentro de
  los 14 días de cualquier pago, y después solo cuando la ley lo exige, por cargo doble o
  erróneo, o si WebProp no funciona como se describe; reembolsa Dodo Payments.
- **Comisiones**: el deck **no** publica ninguna comisión porcentual de WebProp sobre
  ventas, alquileres o reservas. Las únicas menciones a comisiones en las tres fuentes son
  entre agencias/usuarios: la MLS Network comparte listings «under an agreed commission»
  (monto pactado, sin % en la página) y Analytics exporta los «commission splits» de cada
  agente (`raw/pricing.txt:381-388` y `raw/pricing.txt:405-406`). La frase del deck
  «Every plan has every feature but the mobile app: plans differ in capacity» resume el
  posicionamiento: se paga por capacidad (cupos), no por transacción.

## 4. Relevancia CCCBR / gap en CR

El packet prohíbe en este slice responder qué pierde CCCBR al perder campos WASI; lo que
sigue es solo el contraste que estas tres fuentes permiten, sin evidencia CCCBR propia.

- **Modelo de cobro a la agencia**: WebProp cobra a la agencia una suscripción plana en USD
  (Lite/Pro/Max + add-ons + Extended Support opcional), con descuento del 20 % anual y
  precio fundador para las primeras 100 agencias anuales. No se cobra por listing publicado
  ni por reserva/venta según pricing y deck. El Merchant of Record es Dodo Payments, que
  emite la factura de la suscripción; en Costa Rica hoy no agrega IVA y admite cédula
  jurídica en el checkout. Esta slice no trae el modelo de cobro de CCCBR, así que la
  comparación de modelos queda limitada a describir el de WebProp.
- **Facturación y pagos**: la capacidad documentada es facturar/cobrar **la suscripción del
  propio WebProp** (Billing con estado por cargo, factura por email de Dodo, cambio de
  tarjeta, prorrateo de altas/bajas, reembolsos en 14 días). No se documenta que WebProp
  facture a los clientes finales de la agencia, cobre alquileres, pague a propietarios ni
  emita liquidaciones de owner: los «monthly statements» de RPM son contabilidad interna
  de esa agencia en su perfil, no un módulo WebProp en estas fuentes.
- **Contratos**: sí hay capacidad de firma electrónica con cupo mensual por plan (10/50/100
  solicitudes) y PDF sellado con certificado/audit trail, anunciada como «Contracts signed
  online». No se detalla en estas fuentes una biblioteca de contratos de arrendamiento de
  largo plazo costarricenses ni flujos de garantía/depósito; el contrato documentado es
  genérico de la agencia (venta/listings).
- **Operación local CR visible**: dominio propio + HTTPS, integración con portales no
  nombrados, directorio público de agencias, red MLS entre agencias con comisión pactada,
  listings privados por enlace, tarjeta de financiamiento con prestamistas en listings de
  venta, publicación en USD y colones y en español/inglés, app móvil Pro/Max con escáner de
  visitas y soporte humano con persona de WhatsApp en Extended Support. Es la capa de CRM/
  marketing/billing de suscripción, no la de administración de alquileres de largo plazo.
- **Respecto de los campos gap citados en el contexto** (`private_area`/unidades,
  `for_transfer`, dual venta+alquiler, fotos 360, owner/comisión, `id_property`): las
  fuentes muestran conteo de propiedades y tipologías en desarrollos, pero no nombran
  esos campos ni su equivalencia; no mencionan fotos 360 (Copilot Images es edición IA de
  fotos, no tour 360), ni lector de `id_property`, ni transferencia entre agencias más allá
  de compartir listings en la MLS con comisión pactada. El dual documentado es de moneda e
  idioma; venta + corta estancia aparecen como servicios de la agencia RPM, no como un
  switch de producto WebProp.

## 5. Límites

- Solo tres fuentes públicas en inglés (pricing en inglés pese a ser la página CR, deck
  «en-US»); no se exploraron Features, Help Center, términos ni versiones en español.
- Precios «launch» dinámicos: la página muestra simultáneamente el precio actual y el
  posterior a las primeras 100 agencias, con 0/100 cupos ocupados al capturar. Los montos
  son una foto del 2026-12-13 y pueden cambiar al completarse los cupos.
- Scrapling `Fetcher` trabajó sobre HTML server-rendered/embebido; en pricing conviven los
  valores mensual y anual en el mismo HTML (el orden se verificó contra el deck). El primer
  pase truncaba el texto y fue corregido con re-extracción completa (§2).
- El deck convertido con markitdown (uvx) preserva los montos pero desordena visualmente
  varias diapositivas (3, 4, 9 y 13, tablas): los números citados se cruzaron con
  `pdftotext -layout` como control, sin reemplazar el artefacto pedido.
- Sin credenciales ni prueba registrada: features, certificaciones ISO/PCI y tiempos de
  respuesta son afirmaciones comerciales de las fuentes, no resultados de un dogfood.
- El perfil de RPM es un listado de directorio reclamable por la agencia; su texto (107
  propiedades, statements mensuales) es declaración de la agencia. Que figure en el
  directorio no prueba plan ni condición de cliente pago de WebProp.
- Ninguna de las tres fuentes trae datos de CCCBR/WASI ni de otros PRM/CRM: la sección 4
  es un contraste prospectivo desde WebProp, no una medición del déficit de CCCBR.

## Veredicto

WebProp, según estas fuentes, es un CRM SaaS en USD para agencias —web propia, portales, MLS entre agencias, firma electrónica y copilot IA— que cobra por cupos y no por transacción.
Ni pricing ni el deck documentan un PRM de vacation rentals ni un módulo de alquiler de largo plazo: el caso Tamarindo es una agencia operadora de corta estancia listada en su directorio, no evidencia de producto.
Contra el gap CCCBR, lo relevante es la capa comercial y de billing de suscripción vía Dodo Payments (factura con cédula jurídica, sin IVA hoy en CR); la equivalencia con los campos WASI perdidos no está probada en ninguna de las tres fuentes.

PRM_WEBPROP_DONE
