# RESULTADOS — Paisaje de mercado PRM (RealPage, Investopedia, PRMCore, Zinfi, RPM-Pro)

_slice: `prm-market` · packet: `website/docs/labs/prm-research/packets/04-prm-market.md` · fecha de captura: 2026-12-13_

Método: Scrapling primero (`work/scrapling-venv/bin/python`, script en esta carpeta: `scrape_prm_market.py`). Las 5 fuentes respondieron HTTP 200 con `Fetcher` al primer intento: **no hizo falta fallback** (ni `StealthyFetcher`, ni webfetch, ni Chrome MCP). Textos guardados en `raw/` (`*.txt` + `*.html` + `metadata.json` + `scrape.log`). Sin credenciales.

## 1. Resumen ejecutivo

- **Mapa de homónimos PRM (verificado por fuente, no por la sigla):** Property Rental/Property Management = RealPage, Investopedia y RPM Pro; **Partner Relationship Management = solo Zinfi** (glosario SaaS PRM explícito); **PRMCore = ninguno de los dos**: es una plataforma de *loan servicing* para bridge/private lenders con marca “PRM Core”, cuyo módulo inmobiliario (`PropertyCore`) figura “COMING 2027” y está pensado para el colateral del préstamo, no para alquilar a tenants.
- En las fuentes Property, el “PRM” de alquiler largo plazo cubre dos mitades que RealPage separa con nitidez: **CRM pre-lease** (leads, tours, aplicaciones, conversión, atribución de marketing) y **property management software post-lease** (contabilidad, cobro de alquiler, mantenimiento, administración del lease, registros del residente, reporting financiero). Investopedia y RPM Pro describen sobre todo la segunda mitad, con piezas de la primera (listings/leads/screening).
- Las capacidades que se repiten en las 3 fuentes Property son: inventario con estados (available/leased/archived), leases y tenants/residentes en un mismo registro, cobro de alquiler online con facturación, portal del tenant (documentos, pagos, pedidos), service requests/work orders, screening/verificación, y reporting de cartera/pipeline. Todo eso está **a ambos lados del contrato**: no termina en discovery/contacto.
- Zinfi (Partner) y PRMCore (lending) **no aportan capacidades de alquiler**: sus módulos son deal registration, incentivos/MDF, reclutamiento y enablement de partners (Zinfi) o payoff statements, draws, escrow y delinquency reporting de préstamos (PRMCore). Contarlos como “brecha CCCBR” sería un error de categoría inducido por la sigla.
- Las fuentes son comerciales y desiguales en evidencia: un blog de vendor (RealPage), un ranking editorial con disclosure de compensación/publicidad (Investopedia), una landing de producto con trial (RPM Pro), un glosario de vendor (Zinfi) y una beta de lending (PRMCore). Sirven para mapear qué se promete como categoría, no para probar eficacia ni precios vigentes.

## 2. Fuentes

| URL | Método | Estado | Fecha | Artefacto | PRM = ¿qué significa acá? |
|---|---|---|---|---|---|
| https://www.realpage.com/blog/what-is-a-property-management-crm/ | Scrapling `Fetcher` | 200 (19.876 chars de texto) | Captura 2026-12-13; artículo 2026-06-04 | `raw/realpage.txt` / `raw/realpage.html` | **Property** — “Property Management CRM” (multifamily). La propia fuente distingue CRM pre-lease de property management software post-lease; no usa la sigla PRM. |
| https://www.investopedia.com/the-best-rental-property-management-software-11688695 | Scrapling `Fetcher` | 200 (21.548 chars) | Captura 2026-12-13; actualizado 2026-07-21 (datos relevados 2025-02-16 a 19) | `raw/investopedia.txt` / `raw/investopedia.html` | **Property** — “Rental Property Management Software”: ranking de 7 plataformas para landlords/property managers. No usa la sigla PRM. |
| https://prmcore.com/ | Scrapling `Fetcher` | 200 (3.862 chars) | Captura 2026-12-13; página 2026, “founding beta” | `raw/prmcore.txt` / `raw/prmcore.html` | **Ni Property Rental ni Partner** — marca “PRM Core”: *loan servicing* para bridge/private lenders (`LoanCore` LIVE; `PropertyCore` “COMING 2027” sobre el colateral). La página nunca expande la sigla PRM (verificado por búsqueda en txt/html). |
| https://www.zinfi.com/glossary/what-is-saas-prm/ | Scrapling `Fetcher` | 200 (7.406 chars) | Captura 2026-12-13; glosario sin fecha visible | `raw/zinfi.txt` / `raw/zinfi.html` | **Partner Relationship Management** — definición literal: “a partner relationship management platform delivered using the software-as-a-service model”; SaaS PRM ≅ cloud PRM. |
| https://rpm-pro.com/long-term-rental-property-management.php | Scrapling `Fetcher` | 200 (2.649 chars) | Captura 2026-12-13; landing sin fecha visible | `raw/rpmpro.txt` / `raw/rpmpro.html` | **Property** — “Long-Term Rental Property Management Software” (producto RPM Pro, alquiler largo plazo; dashboards separados si se mezcla con vacation). No usa la sigla PRM. |

Metadatos completos (títulos, hashes SHA-256, largos, intentos) en `raw/metadata.json`.

## 3. Por fuente

### 3.1 RealPage — blog de vendor: “What is a Property Management CRM?” (Property, multifamily)

Define el CRM de property management como la herramienta para gestionar la relación con el prospecto “from first inquiry through application, tour, lease signing and renewal”, con foco en velocidad de respuesta, visibilidad del lead y performance de leasing por portfolio. Sitúa el problema en la fragmentación (inboxes, spreadsheets, call logs) y nombra a **Knock® CRM** como ejemplo de su oferta multifamily.

Módulos/capacidades que menciona:

- **Lead management centralizado**: fuente del lead, preferencias del prospecto, historial de comunicación, estado del tour, progreso de la aplicación, tareas de follow-up, outcomes de leasing, pipeline a nivel propiedad y portfolio (incluido modelo de *centralized leasing* entre comunidades).
- **Comunicación automatizada y follow-up**: mensajes de confirmación, recordatorios de tour, emails/textos de seguimiento y comunicación de renovación.
- **Tour scheduling y calendarios**: tours auto-agendables, calendarios del equipo de leasing, confirmaciones, reminders, follow-up post-tour, tracking de no-shows.
- **AI leasing agents** (y AI resident agents post move-in): responder preguntas frecuentes (disponibilidad, rangos de precio, pet policies, opciones de tour), rutear inquiries, recolectar preferencias, soporte fuera de horario — siempre con supervisión humana sobre decisiones de leasing, pricing y excepciones.
- **Reporting de pipeline y performance**: conversión prospecto→tour→aplicación→lease, tiempo promedio de respuesta, completitud de follow-ups, performance por fuente de marketing/comunidad/mercado, actividad del equipo.
- **Integraciones**: property management software, online leasing, applicant screening, websites de propiedades, plataformas de marketing digital, herramientas de comunicación, resident portals y plataformas de pago de alquiler, analytics, otros AI agents. Énfasis en que CRM, pricing, availability, application y lease data compartan definiciones (fuente única de verdad por dominio).
- **Acceso móvil** para equipos en campo.
- **Distinción clave de la fuente**: el *property management software* “typically supports core operational and administrative functions after a lease is in place” — contabilidad, rent collection, coordinación de mantenimiento, lease administration, registros de residentes, financial reporting — mientras el CRM se concentra en marketing/leasing/relationship management **pre-lease**. Ambas capas se usan juntas e integradas.
- Casos de uso: lease-up de propiedades nuevas, renovaciones/reducción de turnover, coordinación multi-propiedad, atribución de marketing y asignación de presupuesto. Desafíos de implementación: calidad/consistencia de datos, legacy systems, change management.

### 3.2 Investopedia — ranking editorial: “Best Rental Property Management Software for 2026” (Property)

Evaluó 15 programas con una rúbrica de 4 categorías / 18 criterios (Management Features 40%, Amenities 30%, Pricing 20%, Customer Support 10%); declara independencia editorial pero también que puede recibir compensación por links y que las ofertas de la tabla provienen de partnerships publicitarias. Siete ganadores por categoría:

- **Rent Manager** (Best Overall; LCS, desde 1988; desde US$200/mes, sin free trial, solo demo): plataforma all-in-one “from single units to large portfolios” — marketing de propiedades, preparación de impuestos, tenant requests y screening, billing, interfaz customizables, numerosas integraciones y open API. Residencial, comercial y mixto.
- **TurboTenant** (Best Free; US$0 para el landlord, planes pagos desde US$149/año y premium US$199/año): ciclo “from lead generation to check out” — custom listing pages, aplicaciones y screening (fee de US$55 pagado por el tenant), verificación de ingresos, compliance por estado, lease agreements estado-específicos y form pack, pagos de alquiler online (fee 3,49% en tarjeta/débito), maintenance requests, renter’s insurance opcional; el premium suma accounting integrado.
- **Buildium** (Best for Mixed Property Portfolios; desde US$62/mes, trial 14 días): “end-to-end” — online rent collection con **tenant portal**, maintenance tracking, vacancy management, accounting, reglas customizadas para tipos de propiedad ilimitados, integraciones (con API para conectar terceros).
- **AppFolio** (Best for Advanced Features; cotización, demo): marketing y leasing end-to-end, AI-powered leasing assistant, property websites profesionales, premium leads, tenant screening, insurance tracking, online payments, maintenance contact center, automated accounts payable, tenant debt collection, además de taxes/billing/maintenance/marketing; tiers Core/Plus/Max para residencial, comercial, student housing y community associations.
- **Propertyware** (Best for Single-Family Homes; filial de RealPage; mínimo US$250/mes): rent collection online, accounting, maintenance requests, tenant screening, web design, lead tracking, listing syndication, leasing agent support, **vendor portal** y firma de lease vía integración DocuSign; app móvil. Precios por unidad (US$1–2) con mínimos pensados para ≥250 propiedades.
- **SimplifyEm** (Best Budget-Friendly; US$35 por ≤5 unidades, escala hasta 2.000): descripto con income/expense tracking, tenant y lease management, renter’s insurance y soporte email/phone; la nota no detalla screening/pagos de alquiler para este producto.
- **MRI Software** (Best for Commercial; desde US$130/mes, cotización): investment management, strategic planning & analysis, lease abstraction, space management, investment reports y analytics de alto nivel, más rent collection online; pricing por “property tree”.

Módulos transversales que el ranking presupone en la categoría: marketing/listings, screening de tenants, lease agreements/firma, cobro online, maintenance requests, accounting/taxes/billing, tenant portal, integraciones/API y soporte.

### 3.3 PRMCore — landing de vendor: loan servicing para bridge lenders (tercer homónimo)

Titular: “PRM Core — Loan servicing built for bridge lenders”. **LoanCore (LIVE)**: borrower portal (statements, documentos, draw requests, mensajes; TOTP 2FA y audit logs), payoff engine (payoff statements en minutos: default interest, per-diem, legal fees, forbearance credits, PDF), checklists de post-closing y extensiones con vencimientos/alertas, ledgers de pagos wire/ACH con sync a QuickBooks Desktop, escrow, compliance flags y reporting de portfolio/delinquency, property intelligence (datos municipales, violaciones y compliance por propiedad), API de 100+ endpoints y webhooks HMAC. Precios publicados: US$999 /equipo chico a US$3.999/mes enterprise, beta fundadora sin setup fee.

**PropertyCore (COMING 2027)**: “Property management for the collateral you already track” — property records, violaciones y datos municipales en una vista, maintenance & work-order tracking, REO/workout management enlazado al loan file. Es decir: al momento de la captura **no está disponible** y, cuando salga, servirá al lender sobre su colateral, no al operador de alquileres frente a tenants. Clasificación: **no es Property Rental Management ni Partner Relationship Management**; “PRM” funciona como marca de la familia LoanCore/PropertyCore.

### 3.4 Zinfi — glosario de vendor: “What is SaaS PRM?” (Partner Relationship Management)

Definición literal de la fuente: plataforma de **partner relationship management** entregada como SaaS/cloud por suscripción, donde el vendor (Zinfi) aloja, mantiene y asegura la plataforma y el cliente la configura para su programa de canal. Alcance descripto para su “Unified Partner Management”: ciclo completo vendor–partner — **partner recruitment, onboarding y enablement, co-marketing, deal registration, incentive management (incl. MDF management), performance analytics**, partner portal, Business Intelligence Reports y Deal Registration Management como módulos relacionados, con integraciones a CRM, ERP y marketing automation del cliente. El resto de la página es guía de implementación (claridad estratégica, ejecución técnica, change management; riesgos: subestimar adopción de partners, sobre-customizar antes de lograr valor baseline, no medir métricas de éxito) y criterios de evaluación (profundidad funcional, arquitectura de integración/API, metodología, costo total). Nada de tenants, leases ni alquileres: el “partner” acá es un revendedor/socio de canal tecnológico.

### 3.5 RPM Pro — landing de producto: long-term rental management (Property)

Página de venta de alquiler largo plazo (con dashboards separados si el portfolio mezcla LTR y vacation). Propuesta: inventario, leases, tenants, rent y service requests en un solo lugar, con portales que los residentes “actually use”. Módulos mencionados:

- **Inventario con tres estados**: Available / Leased (con tracking separado de month-to-month) / Archived.
- **Property records**: dirección, datos HOA, fotos bulk drag-and-drop, residentes, service requests abiertas y owner details en la ficha de la propiedad.
- **Lease management**: términos, estado month-to-month y documentos adjuntos.
- **Cobro online**: online invoices y pagos vía Stripe.
- **Tenant portal**: documentos, invoices/pagos y service requests.
- **Service requests / work orders** como flujo operativo central (alternativa a “service requests buried in email threads” y al chase de renovaciones/rentas entre inboxes y planillas).
- Onboarding en 3 pasos: agregar propiedades → adjuntar leases & tenants → cobrar renta y manejar requests; trial full/demo con datos de muestra sin sales call.
- Lo que esta página **no** menciona: accounting completo, screening/aplicaciones, listings/syndication ni firma de contrato — ausencia en la landing, no prueba de que el producto carezca de ello.

## 4. Capacidades “esperables” de un PRM de alquiler largo plazo según estas fuentes

Solo fuentes Property (RealPage, Investopedia, RPM Pro). Zinfi y PRMCore quedan fuera de esta lista a propósito (categorías distintas).

1. **Inventario de propiedades/unidades** con estado (available/leased/archived u ocupado), fotos, notas y datos del owner en la ficha [RPM Pro; Investopedia].
2. **Marketing y exposición**: listing pages propias, property websites, listing syndication, premium leads [Investopedia: TurboTenant, AppFolio, Propertyware].
3. **CRM de prospectos pre-lease**: fuente del lead, preferencias, historial de comunicación multicanal, tareas de follow-up y pipeline prospecto→tour→aplicación→lease a nivel propiedad y portfolio [RealPage].
4. **Tour scheduling**: auto-agendamiento, calendarios del equipo, confirmaciones/reminders, follow-up post-tour y no-show tracking [RealPage].
5. **Aplicación y screening**: application workflow, screening del tenant, verificación de ingresos y compliance aplicable (en las fuentes, marcos por estado de EE. UU.); firma de lease vía templates o integraciones tipo DocuSign [Investopedia; RealPage vía integración con screening/online leasing].
6. **Lease administration post-firma**: términos, vencimientos, estado month-to-month, documentos del acuerdo y renovaciones con comunicación programada [RPM Pro; RealPage; TurboTenant].
7. **Rent collection online**: invoices, pagos por tarjeta/débito/ACH según plataforma, fees transparentados (p.ej. 3,49% tarjeta en TurboTenant) [Investopedia; RPM Pro vía Stripe].
8. **Contabilidad y billing**: income/expense tracking, billing, accounts payable automatizado, impuestos/tax documents, debt collection, financial reporting [Investopedia; RealPage: capa post-lease].
9. **Mantenimiento**: service requests del tenant, work orders, maintenance contact center y vendor portal [RPM Pro; Investopedia: Buildium, AppFolio, Propertyware].
10. **Tenant/resident portal**: documentos, pagos/invoices, service requests, insurance tracking y comunicación post move-in (incl. AI resident agents con supervisión humana) [RPM Pro; Buildium; RealPage].
11. **Renovaciones y retención**: tracking de fin de lease/month-to-month, comunicación de renovación y visibilidad de turnover [RPM Pro; RealPage].
12. **Reporting y atribución**: conversión por etapa y por fuente de marketing, tiempos de respuesta, performance por comunidad/agente, analytics de cartera/inversión (MRI) [RealPage; Investopedia].
13. **Integraciones y acceso**: API abierta/webhooks o integraciones con screening, pagos, accounting (QuickBooks aparece en PRMCore, fuera de esta categoría), portales y marketing; acceso móvil de campo [RealPage; Investopedia; RPM Pro].

## 5. Relevancia CCCBR / gap

Premisa del packet (no verificada en este slice): CCCBR hoy es discovery/contacto/ofertas/chat, **sin contrato/pago/depósito**. Contrastando solo contra las capacidades de las fuentes Property (§4), las brechas que el mercado da por resueltas y CCCBR —según esa premisa— no tiene son:

- **Del contacto al pipeline formal**: las fuentes esperan lead con fuente, historial, próxima tarea y etapa (tour/aplicación/lease), no solo mensajes sueltos; sin eso no hay conversión medible ni atribución de marketing [RealPage §3.1].
- **Tours calendarizados** con confirmaciones, reminders y no-show tracking [RealPage]. Nada de esto surge de un chat genérico.
- **Aplicación + screening + verificación de ingresos/compliance**: en las 4 de 7 plataformas de Investopedia que lo describen es un módulo central; sin él, oferta/chat no equivale a calificación del tenant.
- **Contrato/lease firmado y administrado**: templates por jurisdicción y e-signature (DocuSign en Propertyware) + lease admin (términos, vencimientos, month-to-month) [Investopedia; RPM Pro]. Es la brecha “sin contrato” del packet.
- **Pago de alquiler online e invoicing** con fees explícitos y financial reporting asociado [Investopedia; RPM Pro]. Es la brecha “sin pago”.
- **Depósito**: con honestidad de fuente — en los cuerpos leídos **ninguna** de las 5 describe un módulo de security deposit/escrow del tenant (PRMCore sí tiene escrow, pero de préstamos); Investopedia solo lo roza en un título de artículo relacionado (“Do Landlords Need Escrow Accounts for Security Deposits?”). No se puede afirmar desde estas fuentes cómo se espera resolverlo.
- **Operación post-firma completa**: accounting/taxes/billing, maintenance/work orders con vendor portal y contact center, tenant portal (documentos/pagos/pedidos) y gestión de renovaciones [RealPage capa post-lease; Investopedia; RPM Pro]. Discovery/contacto/ofertas/chat cubren, como mucho, la franja de listing/lead origination de §4 (ítems 2–3), y aun ahí las fuentes presuponen página de listing estructurada, historial y follow-up.

Lo que **no** es brecha CCCBR desde estas fuentes: deal registration, MDF/incentivos, recruitment/enablement de resellers (Zinfi) ni payoff/draws/delinquency de préstamos bridge (PRMCore). Y el `PropertyCore` de PRMCore (records de colateral, violaciones municipales, REO) tampoco cuenta como capacidad disponible: es anuncio para 2027 de un producto de lending, no de rental management.

## 6. Límites

- **Marketing sin mecanismo**: RealPage (blog del vendor) afirma mejoras de velocidad de leasing, conversión, ocupación y ROI sin datos, denominadores ni casos medibles; RPM Pro es una landing con CTA de trial y casi ningún detalle funcional/de precios; Zinfi es un glosario promocional (“hundreds of enterprise technology vendors”, sin fuente); PRMCore vende una beta fundadora con métricas auto-declaradas. Todo el corpus describe intenciones de categoría, no resultados auditados.
- **Rankings sponsor**: Investopedia declara a la vez independencia editorial y compensación por links/tabla publicitaria (“offers … from partnerships … may impact how and where listings appear”); su relevamiento es de febrero 2025 para un artículo “2026” actualizado en julio 2026, con pesos de rúbrica propios (40/30/20/10) no replicables desde la página. Precios y planes son snapshots en USD pensados para EE. UU. (screening crediticio, forms por estado, insurance), no transferibles sin más a Costa Rica.
- **Alcance de captura**: se leyó una página por fuente. Ausencias señaladas (p.ej. accounting en la landing de RPM Pro, depósito en todo el corpus) son ausencias **en esa página**, no del producto completo. `PropertyCore` figura “COMING 2027”: cualquier capacidad suya es promesa, no evidencia.
- **Homonimia irresoluble por sigla**: PRMCore nunca expande “PRM”; clasificarlo exigió leer el producto (lending), no el nombre. Lo mismo aplica a cualquier “PRM” futuro que aparezca sin definición en la fuente.

**Veredicto**
En este corpus, “PRM” de alquiler largo plazo = gestión Property completa pre y post lease (CRM de leasing + operación), mientras Partner (Zinfi) y lending (PRMCore) son homónimos a excluir de la comparación.
El gap CCCBR, contra estas fuentes, no es de discovery sino de todo lo posterior al contacto: pipeline/tours/screening, contrato, cobro, contabilidad, mantenimiento, portal y renovaciones — con el depósito sin evidencia en el corpus.
Usar estas 5 URLs como mapa de promesas de categoría verificadas por captura Scrapling (5/5 HTTP 200); para precios, eficacia o encaje legal CR hace falta evidencia de producto y de mercado local que este slice no relevó.

PRM_MARKET_DONE
