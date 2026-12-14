# PriceLabs — inventario exhaustivo de integraciones y scrape de homepages de potenciales

> Packet: `packets/07-pricelabs-inventory.md`. Fuente única de la lista: `https://hello.pricelabs.co/es/integrations/`.
> Fecha del scrape fresco: 2026-12-13. Esta evidencia nace directo en Docusaurus; los derivados tabulares
> van en `raw/pricelabs-inventory.csv`. Sin login, sin formularios, sin credenciales.

## 1. Resumen ejecutivo

- Lista reconciliada desde el JSON embebido fresco: **195 entradas, 191 nombres únicos** (categorías por membresía en §3).
- Potenciales detectados con el criterio del §2: **124 sí + 21 ? = 145**; no-potenciales: 46.
- Scrape de homepages de los 145 potenciales: **134 OK** (Scrapling Fetcher), **7 fallidos en homepage** (Avantio, Hoone, LosjiTech, MotoPress, Shopbnb, StayNow365, Vreasy) y **4 sin link al vendor en el detalle de PriceLabs** (Felix, Freemium, Rentdari, The Host Hub).
- Señales de largo/mediano plazo en homepages scrapeadas: sí 58, no 71, no-verificable 16. LATAM visible: sí 40, no 89, no-verificable 16.
- 10 más relevantes para CCCBR (motivo entre paréntesis): **Streamline** (única con monthly+long-term+deposit y 11 países LATAM incl. Costa Rica en su homepage), **Stays** (única con `tenant`/`inquilino`; presencia LATAM), **Lodgify** (major vacacional, `monthly`, español), **Hostaway** (major multicanal Airbnb/Vrbo/Booking, español), **Guesty** (major operadores cortos→portafolios, español), **Smoobu** (major PYME: PMS+channel+mensajería en su pitch, español), **Hospitable** (operación «autopilot», huecos y revenue por propiedad en su pitch), **Hostfully** (hit `mid-term`, español), **Icnea** (hit `mid-term`, español, PMS+channel manager), **Net2Rent** (`monthly` y mención explícita a Costa Rica; owner statements para agencias/propietarios).
- Corrección al slice previo (`../prm-research/03-pricelabs.md` §5): sus ~243 «nombres» y conteos por categoría eran **ocurrencias de strings en todo el HTML** (incl. navegación), no el array de integraciones. Parseado el array real hay 195 entradas y **0 membresías `mid-term-rentals`** (detalle en §3).

## 2. Método

- **Fuente y técnica (lista):** Scrapling Fetcher (`work/scrapling-venv/bin/python`) sobre `https://hello.pricelabs.co/es/integrations/` el 2026-12-13 (Fetcher, HTTP 200, 293394 bytes). HTML crudo guardado solo en `/tmp/opencode/pricelabs-inv/integrations.html`; script de extracción `/tmp/opencode/pricelabs-inv/extract.py`. El array `integrations` del payload RSC embebido se decodificó a JSON (`integrations-parsed.json`, misma carpeta) y se parseó completo: cada entrada trae `name`, `slug` interno de PriceLabs, `categories[]` e imagen; **ninguna trae URL externa al vendor**.
- **Criterio de potencial (documentado, aplicado por nombre/categoría/slug, sin scrape previo):** `sí` si la unión de categorías del payload incluye `short-term-rentals` (gestión de alquiler para hosts/agencias/propietarios), salvo exclusión por nombre inequívoco — Booking.com (OTA/canal), AdvanceCM y OTA Sync (channel-only distinguible por el nombre). Doble categoría `short-term-rentals`+`hotels` cuenta como potencial (no es hotelero puro). `?` si no trae categoría en ninguna entrada, o si trae una combinación hotel/RV sin `short-term` (duda marcada y también scrapeada, nunca excluida en silencio). `no`: hoteles/hostels puros, RV/campgrounds puro, `others` puro y las tres exclusiones por nombre.
- **Descubrimiento de dominios sin inventar:** por cada potencial se abrió su página de detalle de PriceLabs (`/es/integrations/<slug>/`, slug del payload) y se tomó el primer link externo al vendor (filtrados pricelabs/social/CDN/chat). El dominio es ese host (confirmado por la redirección final de la homepage); si el detalle no enlaza al vendor, el dominio queda `no-verificable` y no se adivina (§7).
- **Scrape de homepages (los 145 potenciales):** Scrapling Fetcher sobre la URL del vendor enlazada desde PriceLabs, **delay ≥1 s entre requests** (1,2 s), 1 reintento Fetcher ante fallo y 1 intento StealthyFetcher — que en este venv **no pudo ejecutarse** (falta el browser de Playwright en caché; el error quedó registrado por vendor en el checkpoint). Sin login, sin formularios, sin seguir a pricing/paywalls. Scripts: `/tmp/opencode/pricelabs-inv/scrape_pool.py` (+ `repair_homepages.py` para 1 falso negativo de filtro —Lodgix, descartado por substring `x.com`— y 2 reintentos documentados), checkpoint `/tmp/opencode/pricelabs-inv/scrape-results.jsonl`.
- **Extracción por homepage:** dominio final, `<title>`, meta description/H1 y pitch de 1 línea (meta description o primer párrafo ≥60 caracteres). Señales de largo/mediano plazo por grep sobre el texto visible: `monthly`, `long-term`, `mid-term`, `tenant`, `lease`, `deposit` (términos del packet) más equivalentes en español buscados como extensión documentada (`mensual`, `largo plazo`, `mediano plazo`/`estadía media`, `inquilino`, `renta/alquiler mensual`); `sí` si hay ≥1 hit, `no` si hay texto suficiente sin hits, `?` si la homepage falló o el texto visible es escaso (JS-only). LATAM visible: grep de países/región en español-inglés sobre el mismo texto.
- **CSV derivado:** `raw/pricelabs-inventory.csv` con los 191 nombres únicos (inventario completo), ordenado por categoría/nombre, con dominio y señales de las homepages scrapeadas.

## 3. Conteo por categoría (payload vs. extraído)

| Categoría del payload | Membresías (entradas) | Nombres únicos |
|---|---|---|
| `short-term-rentals` | 129 | 127 |
| `hotels` | 89 | 89 |
| `hostels` | 4 | 4 |
| `rv-campgrounds` | 7 | 7 |
| `others` | 3 | 3 |
| `mid-term-rentals` | 0 | 0 |
| *(sin categoría)* | 18 entradas | 16 únicos sin categoría en ninguna entrada |
| **Total** | **195 entradas** | **191 únicos** |

Reconciliación contra el slice previo del 2026-12-13 (`../prm-research/03-pricelabs.md` §5), que reportó ~243 nombres y `short-term-rentals` ~130 / `hotels` ~91 / `hostels` ~5 / `mid-term-rentals` ~4:

- En el HTML fresco, las ocurrencias del string `"name":` en todo el documento (JSON embebido + navegación + metadatos) suman **243**: ese era el conteo del slice previo, no el tamaño del array. El array `integrations` parseado trae 195 entradas / 191 únicos.
- Ocurrencias de `"current":"short-term-rentals"` en el HTML fresco: **130** (incluye usos fuera del array, p. ej. navegación); membresías reales en el array: **129**.
- Ocurrencias de `"current":"hotels"` en el HTML fresco: **91** (incluye usos fuera del array, p. ej. navegación); membresías reales en el array: **89**.
- Ocurrencias de `"current":"hostels"` en el HTML fresco: **5** (incluye usos fuera del array, p. ej. navegación); membresías reales en el array: **4**.
- Ocurrencias de `"current":"mid-term-rentals"` en el HTML fresco: **4** (incluye usos fuera del array, p. ej. navegación); membresías reales en el array: **0**.
- Las 4 ocurrencias de `mid-term-rentals` están en links de navegación («Mid-Term Rentals» / «Extended stay pricing»), **no en ninguna entrada del array**: la cobertura declarada por categorías de la lista es 0 en mediana estadía. El claim visible «200+ PMS y Channel Managers» es del propio vendor; el array scrapeado trae menos (195 entradas).
- Duplicados en el payload (4 nombres con 2 entradas): Haven y HosBooking (ambas `short-term-rentals`), Hotel Link y Mangobeds (una entrada `hotels` y una sin categoría). Airbnb y Vrbo no están como entradas del array (solo se anuncian en la meta description de la página); Booking.com sí está (`hotels`+`short-term-rentals`).

## 4. Los potenciales (tabla completa: 124 sí + 21 ?)

`?` tras el nombre = potencial dudoso según el criterio del §2 (también scrapeado). Señal = grep de términos de largo/mediano plazo sobre el texto visible de la homepage (detalle de términos en el CSV).

| Nombre | Dominio | Tipo inferido | Pitch (1 línea, de homepage) | Largo/mediano plazo | LATAM visible |
|---|---|---|---|---|---|
| Domits (?) | bookdomits.com | sin categoria en payload (tipo no determinable) | A global strategic advisor to grow the hospitality ecosystem. Streamline operations, transform people, grow revenue and distribute | no | no |
| dubizzle (?) | www.dubizzle.com | sin categoria en payload (tipo no determinable) | As you were browsing something about your browser made us think you were a bot. There are a few reasons this might happen: | no | no |
| Fantastic Stay (?) | www.fantasticstay.com | sin categoria en payload (tipo no determinable) | Browse vacation rentals on FantasticStay | si | no |
| Felix (?) | no-verificable (sin link en detalle) | sin categoria en payload (tipo no determinable) | — detalle PriceLabs sin link externo al vendor | ? | ? |
| Fewoflow (?) | www.fewoflow.de | sin categoria en payload (tipo no determinable) | fewoFlow - Ihr Spezialist von der Westküste für Buchungssysteme | no | no |
| Jade PMS (?) | jadepms.com | PMS de alquiler vacacional | Manage pricing, bookings, listings, and guests from one smart platform. AI-powered property management for hotels, vacation rentals, and more. | ? | ? |
| MAPRO  (?) | mapro.io | sin categoria en payload (tipo no determinable) | MAPRO vacation rental software brings reservations, channels, operations, owner accounting and guest messaging together for property management companies. | no | si |
| MotoPress (?) | motopress.com | sin categoria en payload (tipo no determinable) | — homepage no scrapeable (ver CSV: estado_scrape) | ? | ? |
| Rentdari (?) | no-verificable (sin link en detalle) | sin categoria en payload (tipo no determinable) | — detalle PriceLabs sin link externo al vendor | ? | ? |
| RezStream (?) | www.rezstream.com | sin categoria en payload (tipo no determinable) | Easy property management software for independent lodging. Reservations, booking engine, channel manager, POS and 24/7 US support. Book a free demo. | no | no |
| Shopbnb (?) | www.shopbnb.com | sin categoria en payload (tipo no determinable) | — homepage no scrapeable (ver CSV: estado_scrape) | ? | ? |
| Symplehost (?) | www.symplehost.ai | sin categoria en payload (tipo no determinable) | SympleHost is the AI Co-Host and property management software for short-term rentals: guest replies, pricing, calendars and operations across every OTA. | no | si |
| The Host Hub (?) | no-verificable (sin link en detalle) | sin categoria en payload (tipo no determinable) | — detalle PriceLabs sin link externo al vendor | ? | ? |
| Xentra (?) | www.myxentra.com | sin categoria en payload (tipo no determinable) | Vacation rental PMS and channel manager with online check-in, tourist tax, guest registration and invoices. €9.90 per unit. | si | si |
| Your.Rentals (?) | your.rentals | sin categoria en payload (tipo no determinable) | Vacation rentals software with channel manager, website builder and easy payments. 21,500 listings, great support. Pay only per booking. | si | si |
| ZAK (?) | en.wubook.net | sin categoria en payload (tipo no determinable) | The ideal cloud PMS for hotels, B&Bs and vacation homes. Zak by WuBook unites bookings, OTA channels, accounting and advanced modules. Activate it now | no | si |
| Cloudbeds | www.cloudbeds.com | PMS/gestion de alquiler vacacional | Cloudbeds powers the world’s most ambitious hotels. 2021-2026 Best Hospitality Management Software, Top Channel Manager, Top PMS, and more. | no | si |
| Booking Automation (?) | www.bookingautomation.com | gestion de alquiler (categoria mixta) | Integrate flawlessly with Airbnb, Booking.com, Expedia, and many more. Use features such as our channel manager, payment management system, website builder, property management… | si | no |
| Booking Experts (?) | www.bookingexperts.com | gestion de alquiler (categoria mixta) | Streamline your hospitality business, increase guest satisfaction, and maximize revenues with BEX PMS. Wonder what Booking Experts can do for you? | no | si |
| FreeOnlineBooking (?) | www.freeonlinebooking.com | gestion de alquiler (categoria mixta) | freeonlinebooking is an award winning all-in-one cloud-based property management system (PMS), channel manager and zero commission online booking service. | si | no |
| NewBook (?) | www.newbook.cloud | gestion de alquiler (categoria mixta) | Increase direct bookings and improve the guest experience with Newbook's all-in-one property management software for outdoor hospitality. | no | no |
| ResNexus (?) | www.resnexus.mx | gestion de alquiler (categoria mixta) | Prueba ResNexus, software de gestión de propiedades sin cargos de instalación. ¡Comienza hoy sin preocupaciones! | no | no |
| A Perfect Stay | aperfectstay.ai | PMS/gestion de alquiler vacacional | Our cloud hotel property management system (PMS) helps you automate and streamline operations,manage bookings and channels,etc. | no | no |
| Avirato | avirato.com | PMS/gestion de alquiler vacacional | PMS en la nube con channel manager de más de 450 canales, motor de reservas sin comisiones, facturación y partes de viajeros. Prueba Avirato 20 días. | si | si |
| BBPlanner | www.bbplanner.com | PMS/gestion de alquiler vacacional | Gestionale per B&B e altre piccole strutture ricettive che fa risparmiare tempo nelle attività amministrative e organizzative quotidiane | no | no |
| Beds24 | beds24.com | PMS/gestion de alquiler vacacional | Manage bookings, channels, calendars, payments and guest communications with Beds24's all-in-one software for vacation rentals, hotels and property managers. | no | no |
| Bookerville | www.bookerville.com | PMS/gestion de alquiler vacacional | Vacation Rental Property Management Software featuring booking engine, housekeeping, maintenance, owner statements, for 1 to 1000+ properties. | no | no |
| Bookipro | bookipro.com | PMS/gestion de alquiler vacacional | Software para alquiler de alojamientos turísticos. Descubre Bookipro, el PMS definitivo diseñado por profesionales del alquiler vacacional. | no | no |
| BOUK | bouk.io | PMS/gestion de alquiler vacacional | All-in-one cloud PMS, direct booking engine, and operations platform for modern hotels, resorts, spas, and venues. | ? | ? |
| e4jConnect | e4jconnect.com | PMS/gestion de alquiler vacacional | The commission-free hotel booking engine and vacation rental channel manager that lives on your own website. 30-day free trial, no credit card required. | si | no |
| eviivo | eviivo.com | PMS/gestion de alquiler vacacional | eviivo, Un software basado en la nube totalmente integrado y preparado para el futuro para su alojamiento. Automatizar. Simplificar. Crecer. | no | si |
| GraceSoft | www.gracesoft.com | PMS/gestion de alquiler vacacional | GraceSoft provides Hospitality Property Management Software for hotels and motels that will save your time, boost your revenue and drive remarkable experiences. | si | no |
| Guesty | www.guesty.com | PMS/gestion de alquiler vacacional | Guesty is the AI-powered vacation rental software for short-term rental operators, from solo hosts to large portfolios. | no | si |
| Hoone | www.hoone.io | PMS/gestion de alquiler vacacional | — homepage no scrapeable (ver CSV: estado_scrape) | ? | ? |
| HosBooking | www.hosbooking.com | PMS/gestion de alquiler vacacional | Are you looking for hotel software? Try HOS Booking today, the best Hotel Management Software with self-check-in from a single platform trusted by 300+ hotels. | no | no |
| Hotelgest | hotelgest.com | PMS/gestion de alquiler vacacional | Property management system (PMS) for hotels, vacation rentals and other accommodation. Connect bookings, payments and your team in one system. | si | si |
| Hotres | hotres.pl | PMS/gestion de alquiler vacacional | Booking engine for hotels without commision. All in one - cloud PMS connected with Channel Manager. | no | no |
| IdoBooking | www.idobooking.com | PMS/gestion de alquiler vacacional | A simple and convenient online booking system. Let your customers save time and remotely book your services themselves. | si | no |
| Innkeeper's Advantage | www.innkeepersadvantage.com | PMS/gestion de alquiler vacacional | Online Reservation System, B&B Website Design, B&B Website Promotion, B&B Website Hosting and Support | no | no |
| Jurny | www.jurny.com | PMS/gestion de alquiler vacacional | The first AI-native OS for vacation rental & short-term rental operators. Replace 6-10 disconnected apps with one intelligent platform. Built for multi-unit portfolios. Book a… | si | no |
| Lodgify | www.lodgify.com | PMS/gestion de alquiler vacacional | Simplify your hosting with Lodgify, the short-term rental software built to manage reservations, sync calendars and grow direct bookings. | si | si |
| LosjiTech | losjitech.com | PMS/gestion de alquiler vacacional | — homepage no scrapeable (ver CSV: estado_scrape) | ? | ? |
| Mini Hotel | minihotel.io | PMS/gestion de alquiler vacacional | MiniHotel PMS. Sistema para Hoteles. El software más completo para tu alojamiento. Simplifica tus tareas e incrementa las ventas. | no | si |
| Misterbooking | new.misterbooking.com | PMS/gestion de alquiler vacacional | Système de gestion des réservations 100% cloud. Misterbooking, solution tout-en-un sur mesure. Modules à la demande. | no | no |
| MisterPlan | misterplan.com | PMS/gestion de alquiler vacacional | — sin texto visible extraíble (JS-only) | ? | ? |
| MyRent | my-rents.com | PMS/gestion de alquiler vacacional | Manage reservations, prices and guests in one place. MyRent connects sales channels and uses AI to automate guest communication and support direct bookings. | no | si |
| Octorate | www.octorate.com | PMS/gestion de alquiler vacacional | Octorate's hospitality management software connects PMS, Channel Manager, Booking Engine, payments, Self Check-in and AI guest messaging in one cloud platform. | si | no |
| Previo | www.previo.cz | PMS/gestion de alquiler vacacional | Join 4,000+ hoteliers using PREVIO hotel software & PMS system. Simplify reservations, housekeeping & guest billing ✅ More guests, less hassle! | no | no |
| RentALLS | www.rentalls.com | PMS/gestion de alquiler vacacional | — sin texto visible extraíble (JS-only) | ? | ? |
| Rentlio | rentl.io | PMS/gestion de alquiler vacacional | PMS stands for a property management system, and hotel staff and management use it to run the entire property from pre-booking to check-out and beyond. | no | no |
| Resly | www.resly.com.au | PMS/gestion de alquiler vacacional | Simplify your holiday rental management with Resly. Automate bookings, sync channels, manage trust accounting and delight guests—all in one platform. | si | no |
| RoomCloud | www.roomcloud.net | PMS/gestion de alquiler vacacional | Hotel reservation and management tools Go over the border: sell on more than 400 portals RoomCloud’s integrated systems for centralized control of hotel and… | no | si |
| RoomRaccoon | roomraccoon.com | PMS/gestion de alquiler vacacional | Boost revenue with all-in-one hotel management software. Manage reservations, pricing, check-ins, and channels from one powerful, easy-to-use platform. | si | no |
| SabeeApp | www.sabeeapp.com | PMS/gestion de alquiler vacacional | SabeeApp is an all-in-one cloud hotel management system that combines PMS, Channel Manager, Booking Engine, Payments and Guest Communication. | si | no |
| Smoobu | www.smoobu.com | PMS/gestion de alquiler vacacional | Simplify your short-term rental business with our Channel Manager, Property Management System (PMS), Guest Communication, and more! | no | si |
| Stayflexi | stayflexi.com | PMS/gestion de alquiler vacacional | The first hospitality platform where AI agents automate reservations, pricing, guest communication, operations, and revenue optimization. | ? | ? |
| Track PMS | trackhospitality.com | PMS de alquiler vacacional | TrackPMS is a cohesive property management software that's designed for vacation rentals and other hospitality businesses. Learn more today. | si | no |
| Update247 | update247.cloud | PMS/gestion de alquiler vacacional | Update247: All-in-one hotel channel manager, booking engine & PMS. Commission-free. Connect to 125+ channels. Free trial, no credit card required. | si | no |
| Virtual Resort Manager (VRM) | www.streamlinevrs.com | PMS/gestion de alquiler vacacional | Streamline is the best Vacation Rental Property Management Software in the industry! Offering a complete suite of tools to improve operations, revenue management, and… | si | si |
| WooDoo | en.wubook.net | PMS/gestion de alquiler vacacional | The hotel management software trusted by thousands worldwide. Choose WuBook: cloud PMS, Channel Manager, Booking Engine and real support. Try it today | si | si |
| Ynnov | ynnov.pt | PMS/gestion de alquiler vacacional | Solução all-in-one para gestão de alojamento: channel manager, PMS, App, comunicação AIMA, motor de reservas e mais. Simplifique a sua gestão com a Ynnov. | no | no |
| Zeevou | zeevou.com | PMS/gestion de alquiler vacacional | Manage bookings, automate guest tasks and reduce OTA fees with Zeevou’s vacation rental management software. Book a free consultation today. | si | no |
| PropertyStack | propertystack.ai | PMS/gestion de alquiler vacacional | We handle guest communication, bookings, cleaning, and more—so you don't have to. PropertyStack is the agentic platform that runs your rentals 24/7. | no | no |
| res:harmomics | www.resharmonics.com | PMS/gestion de alquiler vacacional | Integrated property management software for coliving, serviced apartment and build to rent | si | no |
| Maxxton | maxxton.com | PMS/gestion de alquiler vacacional | Outdoor hospitality management software for holiday park and campsite groups. Manage accommodations, locations, brands and countries on one platform. | si | no |
| Anystay | anystay.io | PMS/gestion de alquiler vacacional | Anystay runs the everyday work of short-term rental operators and cleaning companies: bookings, schedules, staff, customer messages and payments. | no | no |
| AvaiBook | www.avaibook.com | PMS/gestion de alquiler vacacional | Mejora tu gestión de alquileres vacacionales con nuestro software especializado. Simplifica tus reservas y aumenta tu rentabilidad. | no | si |
| Avantio | www.avantio.com | PMS/gestion de alquiler vacacional | — homepage no scrapeable (ver CSV: estado_scrape) | ? | ? |
| Barefoot | www.barefoot.com | PMS/gestion de alquiler vacacional | Barefoot has the best support and the most trusted accounting in Rental Management. Under continuous development for 20+ years, Barefoot is an innovative partner for our PMS… | si | no |
| Base360 | base360.ai | PMS/gestion de alquiler vacacional | Base360 is property management software for short-term rental operators: channels, pricing, guests, cleaning, team and finance in one platform. | si | no |
| BedLoop | bedloop.com | PMS/gestion de alquiler vacacional | BedLoop is the all-in-one vacation rental management software: PMS, Channel Manager, your own website, and 50+ synced channels (Airbnb, Booking.com, and more). Automate bookings… | si | no |
| Biloki | www.biloki.fr | PMS/gestion de alquiler vacacional | Centralize, automate and orchestrate your vacation rental lifecycle. PMS, Channel Manager, AI Messaging for concierges. | no | no |
| BookingMood | www.bookingmood.com | PMS/gestion de alquiler vacacional | Commission-free booking software for vacation rentals, holiday homes, bed and breakfasts, boutique hotels, and villas. Accept direct bookings with a flexible booking calendar and… | no | si |
| Boom | www.boomnow.com | PMS/gestion de alquiler vacacional | Choose Boom Host for 1–19 listings or Boom AI-PMS for 20+. Run reservations, guest messaging, operations and accounting with AI built in. | si | no |
| BrightSide | bookonthebrightside.com | PMS/gestion de alquiler vacacional | BrightSide Rental Software & PMS. Get your life back! Phone support included. Call if you manage ten units or hundreds. | si | no |
| Buqipi | www.buqipi.com | PMS/gestion de alquiler vacacional | Channel manager, PMS, check-in online y motor de reservas en una sola plataforma. Más de 50.000 horas de producto. Prueba 30 días gratis. | no | no |
| Chorus PMS | reverb-properties.com | PMS de alquiler vacacional | REverb LLC is a full-service property management firm proudly serving greater Nashville, TN — offering passive investors integrated capabilities spanning the entire property… | si | no |
| Ciirus | ciirus.com | PMS/gestion de alquiler vacacional | Family-owned vacation rental management software since 2008. Trusted for trust accounting, channel management, reservations, and guest messaging. | no | no |
| Direct | directsoftware.com | PMS/gestion de alquiler vacacional | Sign In Home Platform Blog Contact Sign In From property management to property performance Every basic rental software runs the property.. only Direct shows what it's producing | no | no |
| Egluu | egluu.com | PMS/gestion de alquiler vacacional | ✅ Customized solutions to grow business online / programming / web development / e-commerce / vacation rentals / online marketing | no | si |
| Escapia | www.escapia.com | PMS/gestion de alquiler vacacional | Vacation rental trust accounting, robust owner reporting, a vacation rental channel manager - learn what makes Escapia the #1 Vrbo property management system around. | si | no |
| Estar Booking | www.estarbooking.com | PMS/gestion de alquiler vacacional | Estar Booking, vacation rentals software, on line booking management, booking software | no | no |
| Feather | featherpms.com | PMS/gestion de alquiler vacacional | Feather is the front-of-house & back-of-house PMS built by veteran vacation-rental operators for professional operators managing 10+ properties. | si | no |
| fewo.cloud | fewo.cloud | PMS/gestion de alquiler vacacional | Software für Ferienwohnungen und Ferienhäuser: Buchungssystem, Channelmanager, Buchungswebseite, Meldescheine und Rechnungen in einem – provisionsfrei. | no | no |
| Freemium | no-verificable (sin link en detalle) | PMS/gestion de alquiler vacacional | — detalle PriceLabs sin link externo al vendor | ? | ? |
| Guestlucky | www.guestlucky.com | PMS/gestion de alquiler vacacional | GuestLucky Pro combines a channel manager and a built-in PMS. Sync Airbnb and Booking.com rates and availability, automate messages and coordinate cleaning. | si | no |
| GuestWisely | guestwisely.io | PMS/gestion de alquiler vacacional | 365Villas is now GuestWisely. A smarter, all-in-one PMS trusted by professional vacation rental managers in 60+ countries. | si | si |
| HANS | hans-suite.com | PMS/gestion de alquiler vacacional | Hotel software from South Tyrol: occupancy calendar, portal connections, direct bookings, guests and payments in one PMS. For guesthouses, B&Bs and hotels. | si | no |
| Haven | www.bookwithhaven.com | PMS/gestion de alquiler vacacional | Connect PriceLabs to Haven and turn your data-driven nightly rates into commission-free direct bookings on your own branded site. PriceLabs users get their first two months on… | si | no |
| HomeResa | www.homeresa.com | PMS/gestion de alquiler vacacional | Vous êtes une agence immobilière et vous êtes mandatée pour gérer des biens pour lesquels vous effectuez de la location saisonnière et location courte durée. Vous avez besoin d'un… | no | no |
| Homhero | homhero.com.au | PMS/gestion de alquiler vacacional | Homhero provides Property Management and Channel Management tools to Holiday Property Managers to automate their day to day business tasks. | si | no |
| Hospitable | hospitable.com | PMS/gestion de alquiler vacacional | Run your properties on autopilot. List on multiple platforms without double-booking, fill in gap nights, and earn more revenue per property. | no | no |
| Host Tools | hosttools.com | PMS/gestion de alquiler vacacional | Host Tools syncs calendars, prices and guest messages across Airbnb, VRBO and Booking.com from one account. 14-day free trial, no card needed. | si | no |
| Hostaway | www.hostaway.com | PMS/gestion de alquiler vacacional | Manage your short-term rental properties across multiple channels like Airbnb, Vrbo and Booking.com with Hostaway's #1 vacation rental software. | no | si |
| Hosteeva | www.hosteeva.com | PMS/gestion de alquiler vacacional | Condos, houses and villas designed for travel and work in the best neighborhoods. Book direct for the best price today. | no | si |
| Hostex | hostex.io | PMS/gestion de alquiler vacacional | The most cost-effective PMS to automate your short-term rentals across Airbnb, Booking.com, VRBO, Google Vacation Rentals & direct booking website effortlessly. | si | si |
| Hostfully | www.hostfully.com | PMS/gestion de alquiler vacacional | Do less & earn more! Hostfully helps property managers scale and grow their businesses with industry-leading vacation rental management software. | si | si |
| Hosthub | www.hosthub.com | PMS/gestion de alquiler vacacional | Hosthub is the top-rated channel manager and PMS for vacation rentals. Sync 200+ channels in real time with a Zero Double Booking Guarantee. Try it free. | si | si |
| Hostify | hostify.com | PMS/gestion de alquiler vacacional | Powerful Airbnb management software for short-term rentals. Simplify operations, boost bookings, and scale with Hostify’s all-in-one PMS. | no | si |
| Hosty | hostyapp.com | PMS/gestion de alquiler vacacional | Check out Hosty Native Airbnb Management App that helps you to perform all day-to-day operations on the go. | si | no |
| Icnea | www.icnea.com | PMS/gestion de alquiler vacacional | Icnea is the most complete vacation rental management software, with PMS and Channel Manager for vacation rentals. Request a free demo! | si | si |
| iGMS | www.igms.com | PMS/gestion de alquiler vacacional | iGMS brings Airbnb, Vrbo and Booking.com calendars and messages into one vacation rental PMS. Start a 14-day free trial with no credit card. | si | si |
| iPro Software | ipro-software.com | PMS/gestion de alquiler vacacional | Modernise your rental agency and boost your revenue with our cutting-edge Holiday Rental Software & Online Booking System. Try it today! | no | no |
| Kimchee PMS | kimchee.io | PMS de alquiler vacacional | Software de gestión hotelera (PMS) con channel manager para hoteles, hostels, hosterías, cabañas y alquileres temporarios. Un calendario en tiempo real con Airbnb, Booking.com,… | si | si |
| Kross Booking | www.krossbooking.com | PMS/gestion de alquiler vacacional | Gestionale in Cloud per Hotel e B&B. Facile. Veloce. Completo. PMS + Channel Manager + Booking Engine in un'unica soluzione | no | si |
| LiveRez (Ignite) | www.liverez.com | PMS/gestion de alquiler vacacional | LiveRez goes beyond standard vacation rental management software. Replace your accounting software, booking software, CRM, and operations software. | no | no |
| LMPM | lmpm.com | PMS/gestion de alquiler vacacional | LMPM is a proud sponsor and attendee of the VRMA International Conference. Visit the LMPM Booth #415 to hear all about the new LMPM v4.4 features – with a sneak preview of v4.5… | no | no |
| Lodgix | www.lodgix.com | PMS/gestion de alquiler vacacional | Vacation rental software since 2008: channel management, guest messaging, automation, direct bookings, and payments. | si | no |
| Loggia | www.revplus.com | PMS/gestion de alquiler vacacional | Automate PMS, sync channels, enhance guest experiences, and manage finances in one cloud-based solution. | no | no |
| Loomky | www.loomky.com | PMS/gestion de alquiler vacacional | Gérez vos locations courte durée, Airbnb, Booking.com et réservations directes depuis Loomky : PMS, Channel Manager et agent IA réunis sur une seule plateforme. | no | no |
| MyTourist | mytourist.cloud | PMS/gestion de alquiler vacacional | Easy-to-use cloud PMS with channel manager, booking engine and website builder. For hotels, B&Bs and holiday homes. Try free for 7 days, no card needed. | si | no |
| Net2Rent | net2rent.com | PMS/gestion de alquiler vacacional | Net2Rent, the PMS with channel manager for vacation rental agencies: bookings, channels, guest registration and owner statements. See your price. | si | si |
| Noé | wearenoe.fr | PMS/gestion de alquiler vacacional | Noé, channel manager et PMS des conciergeries : Airbnb, Booking.com, ménage, messagerie, livret d'accueil et facturation. 5 € HT par logement, sans engagement. | no | no |
| OkupAI | okup.ai | PMS/gestion de alquiler vacacional | Run channels, direct bookings, payments, guest registration, messaging, smart access, teams, and analytics in one DACH hospitality platform. | si | no |
| OnStay | onstay.ai | PMS/gestion de alquiler vacacional | OnStay gives every property its own concierge. It knows the place and looks after your guests day and night, so you don't have to. | no | no |
| OwnerRez | www.ownerrez.com | PMS/gestion de alquiler vacacional | Experience the difference of an “Elite” Vacation Rental Channel Manager, PMS and Website Provider | si | no |
| Pass the Keys | www.passthekeys.com | PMS/gestion de alquiler vacacional | The UK’s leading award-winning Airbnb and holiday let management experts. As the best-quality provider, we handle everything from cleaning to 24/7 guest support. | si | si |
| PlatformStay | platformstay.com | PMS/gestion de alquiler vacacional | a specialist property management (short and long stays) software and consulting company, with a focus on maximising the ease of operation, performance and profitability of your… | no | no |
| PMS Conciergerie | pms-conciergerie.fr | PMS de alquiler vacacional | Calendrier, réservations, ménage, messages aux voyageurs et relevé de chaque propriétaire, pensé pour le téléphone. 15 € HT par logement, tout compris. | no | no |
| PureStay | www.purestay.co | PMS/gestion de alquiler vacacional | Purestay is the low-tox, wellness-focused booking platform. Every stay is fragrance-free, with natural-fiber bedding and a low-tox kitchen. | si | no |
| QloApps | qloapps.com | PMS/gestion de alquiler vacacional | QloApps is free and open-source software that launches a multilingual/multicurrency hotel reservation and booking Website within a few minutes. QloApps allows you to take and… | no | no |
| Quovai | www.quovai.com | PMS/gestion de alquiler vacacional | QUOVAI PMS: the all-in-one cloud management system for hotels, B&Bs, farm stays, campsites, glamping and holiday homes. Complete, intuitive and reliable. More bookings, fewer… | no | no |
| RentalReady | www.rentalready.com | PMS/gestion de alquiler vacacional | Vacation rental software built to simplify, automate, and elevate short- and mid-term rental management of holiday homes, boutique hotels, aparthotels and more. | si | si |
| Rentals United | rentalsunited.com | PMS/gestion de alquiler vacacional | Connect your PMS to 90+ booking channels, including Airbnb, Vrbo, and Booking.com. SOC 2 compliant sync of rates, availability, and inventory. | no | no |
| RentalWise | www.rentalwise.com | PMS/gestion de alquiler vacacional | RentalWise is a PMS, Channel Manager, Website Generator, Booking Engine, Unified Inbox, and the best airbnb channel manager. | no | si |
| RNS | www.rental-network.com | PMS/gestion de alquiler vacacional | Powerful vacation rental PMS and short-term rental software built for property managers. Automate trust accounting, owner statements, and direct bookings. | no | no |
| Search and Stay | www.searchandstay.com | PMS/gestion de alquiler vacacional | Find and book the best holiday accommodation and vacation rentals worldwide with Search and Stay. Explore top destinations, from beach retreats to city escapes, and plan your… | no | no |
| Secra | www.secra.de | PMS/gestion de alquiler vacacional | secra bookings: Vacation Rental Software für mehr Buchungserfolg auf allen Portalen – einfache Verwaltung & Kommunikation. Jetzt kennenlernen! | no | no |
| Sibo | sibo.io | PMS/gestion de alquiler vacacional | Accelerate your rental business growth with sibo | no | no |
| Smily | www.smily.com | PMS/gestion de alquiler vacacional | Discover Smily, the ultimate all-in-one vacation rental management solution. Seamlessly manage your properties, attract travelers across multiple platforms, and turn them into… | si | no |
| StayHub | www.stayhub.sa | PMS/gestion de alquiler vacacional | The operating system for short-term rental managers in Saudi Arabia. Sync Airbnb, Booking.com, Gathern and more. Automate guest communication, protect your property, and grow… | no | no |
| StayNow365 | www.staynow365.com | PMS/gestion de alquiler vacacional | — homepage no scrapeable (ver CSV: estado_scrape) | ? | ? |
| Stays | stays.net | PMS/gestion de alquiler vacacional | Everything you need to list your properties, increase your bookings, create a perfect hosting experience for your guests and analyze your results. | si | si |
| Streamline | www.streamlinevrs.com | PMS/gestion de alquiler vacacional | Streamline is the best Vacation Rental Property Management Software in the industry! Offering a complete suite of tools to improve operations, revenue management, and… | si | si |
| SuperControl | www.supercontrol.co.uk | PMS/gestion de alquiler vacacional | SuperControl's channel manager software is the UK and Ireland’s leading all-in-one property management system for all self-catering holiday rentals | si | no |
| Superhote | www.superhote.com | PMS/gestion de alquiler vacacional | SuperHote est le logiciel tout-en-un pour automatiser, optimiser et scaler votre activité de location courte durée. Synchronisation multi-plateformes, messagerie automatisée,… | no | no |
| TalkGuest | www.talkguest.com | PMS/gestion de alquiler vacacional | Our innovative tools handle everything from guest communication and booking management to pricing updates and maintenance scheduling, freeing up your time to focus on strategic… | no | no |
| Tokeet | www.tokeet.com | PMS/gestion de alquiler vacacional | Al Powered PMS for Rentals: All-in-one AI property management system with 24/7 guest messaging, smart rate automation, insights, and workflows, for teams managing 5 to 1,000+… | no | si |
| Uplisting | www.uplisting.io | PMS/gestion de alquiler vacacional | Simplify, automate, and grow your short term rental business with Uplisting. Try it free for 14 days. | no | no |
| Vesta | vestapms.com | PMS/gestion de alquiler vacacional | Gestión inteligente para propietarios y agencias. | si | si |
| VRBookings | www.vrbookings.com | PMS/gestion de alquiler vacacional | VRBookings is the best vacation rental software with PMS, Channel Manager, Booking Engine, and much more. Tailor-made for Property Managers, Travel Agencies and Portals | no | no |
| Vreasy | www.vreasy.com | PMS/gestion de alquiler vacacional | — homepage no scrapeable (ver CSV: estado_scrape) | ? | ? |
| WebReady | usewebready.com | PMS/gestion de alquiler vacacional | Create your vacation rental website in 5 mins with Webready—no technical skills needed. Boost direct bookings, manage rentals, and grow your business easily. | no | no |
| WelcoMate | welcomate.it | PMS/gestion de alquiler vacacional | WelcoMate semplifica il check-in per affitti brevi: invio automatico dati Alloggiati e ISTAT, scansione documenti, firma del contratto online. Prova gratis 30 giorni. | no | no |
| ZenHost | zenhost.com | PMS/gestion de alquiler vacacional | The AI Airbnb co-host from ZenHost: agents answer your guests around the clock and coordinate your cleanings while you supervise. From €0.33 per day per property, no lock-in. | si | no |

## 5. El resto de la lista (no-potenciales, con motivo)

| Nombre | Categoría(s) del payload | Tipo inferido | Motivo de exclusión |
|---|---|---|---|
| Airhost | hostels, hotels | PMS hotelero/hostel | hoteles/hostels puro en payload |
| LobbyPMS | hostels, hotels | PMS de alquiler vacacional | hoteles/hostels puro en payload |
| STAAH | hostels, hotels | PMS hotelero/hostel | hoteles/hostels puro en payload |
| 3RPMS | hotels | PMS hotelero (hotels puro) | hotels puro en payload (hotelero excluido por criterio) |
| Amenitiz | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Apaleo | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Ayrton | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Better Hotel | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| BookandLink | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Channex | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Ciaobooking | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Easy Rent It | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Elina PMS | hotels | PMS hotelero (hotels puro) | hotels puro en payload (hotelero excluido por criterio) |
| ezCloud | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| FNS Rooms | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Galaxy Hotels | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Host-It | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| HostPMS | hotels | PMS hotelero (hotels puro) | hotels puro en payload (hotelero excluido por criterio) |
| Hotel Link | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) / 2 entradas duplicadas en payload: ['hotel-link', 'integracion-hotel-link-pricelabs'] |
| Hotelizer | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| iLoca | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Mangobeds | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) / 2 entradas duplicadas en payload: ['sincronizar-mangobeds-pricelabs-precios-dinamicos', 'sincroniza-mangobeds-pricelabs-dynamic-pricing'] |
| MasterYield | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Mews | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Millennium-Connect | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| MyBookings | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| PXSOL | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| RMS Cloud | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Roomadmin | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| RoomSoft | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Scidoo | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Sherlock PMS | hotels | PMS hotelero (hotels puro) | hotels puro en payload (hotelero excluido por criterio) |
| Smart Order | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| StayNTouch | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| SuiteClerk | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| ThinkReservations | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Travelstaytion | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| WA Check-in | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| webhotelier | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| YieldPlanet | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Zak by WuBook | hotels | PMS hotelero | hotels puro en payload (hotelero excluido por criterio) |
| Booking.com | hotels, short-term-rentals | otro (OTA/canal) | OTA/canal de reservas, no software de gestion PMS para hosts/agencias (canal distinguible por nombre) |
| OTA Sync | hotels, short-term-rentals | channel manager | channel manager / sync de canales distinguible por nombre |
| ClickBooking | others | otro | others puro en payload, sin short-term |
| Janiis | rv-campgrounds | PMS campgrounds/RV | rv-campgrounds puro en payload |
| AdvanceCM | short-term-rentals | channel manager | channel manager distinguible por nombre (CM en el nombre) |

## 6. Señales para el gap CCCBR (solo desde lo scrapeado)

- **Vocabulario de duración presente, pero en clave vacacional.** Hits en las homepages scrapeadas: `monthly`×39, `long-term`×24, `deposit`×8, `mid-term`×5, `tenant`×4, `lease`×3, `mensual`×2, `inquilino-es`×1 (sobre texto visible; una homepage puede aportar varios términos). Los pitches visibles hablan de alquiler vacacional/de corta estadía y estancias mensuales/amuebladas, no de contratos tradicionales de largo plazo: el término aparece, el modelo de negocio detrás (calendario nocturno, huéspedes, canales) es el de hospitalidad. Quien más se acerca al léxico de arrendamiento tradicional es Stays (`tenant` + `inquilino` en español en la misma homepage).
- **La operación que CCCBR no tiene (desde pitches/títulos scrapeados):** channel manager/sincronización multicanal es el pitch dominante (50 de 134 homepages OK lo mencionan en título o pitch), seguido de automatización (22), operaciones (14), booking engine/motor de reservas directas (14) y sitio web propio (14), pagos (11) y revenue/pricing (10). Ejemplos literales: Smoobu («Channel Manager, Property Management System (PMS), Guest Communication»), Lodgify (reservas + sync de calendarios + reservas directas), Hospitable («autopilot», listados sin double-booking, «fill in gap nights»), Net2Rent (reservas, canales, registro de huéspedes y *owner statements* para agencias).
- **Depósito y cobro:** solo 8 homepages contienen `deposit` y 11 mencionan pagos en título/pitch — el depósito como dato/flujo no es el centro del pitch vacacional relevado (no se afirma su ausencia en el producto, solo en lo visible scrapeado). Único precio visible en un pitch: Xentra declara «€9.90 per unit» en su homepage; no se infiere pricing de nadie más (no se siguieron páginas de precios).
- **Cobertura LATAM/español visible:** 40 homepages muestran señales LATAM (español o países/región). Streamline (también VRM, mismo dominio) enumera países de la región incl. Costa Rica; Net2Rent menciona Costa Rica explícitamente. La mayoría de los potenciales scrapeados no muestra señal regional alguna (89 `no`).
- **Para CCCBR, lo transferible sin adoptar el modelo nocturno:** tiers por duración de contrato (el patrón `monthly`/descuentos por estadía que PriceLabs y estos PMS normalizan), registro de depósito/garantía como dato, estados de cuenta al propietario/agencia (*owner statements*) y sincronización de disponibilidad — siempre que se lea como referencia de mecanismos (§6 del slice previo), no como integración directa: ninguna de las 134 homepages efectivamente scrapeadas muestra un PMS de arrendamiento tradicional CR.

## 7. Límites y veredicto

- **Sin URL en el payload:** el array de integraciones no trae dominio ni link al vendor (solo slug interno e imagen); los dominios salen de la página de detalle de PriceLabs de cada slug. 4 potenciales no tienen link externo en su detalle (Felix, Freemium, Rentdari, The Host Hub): dominio y homepage quedaron **no-verificables** sin adivinar. 7 homepages no fueron scrapeables con Fetcher (Avantio y MotoPress 403; Hoone 502; LosjiTech timeout; Shopbnb cuerpo vacío de 114 B; StayNow365 DNS sin resolver; Vreasy certificado SSL que no cubre su host) y el fallback StealthyFetcher no pudo ejecutarse en este venv (sin browser de Playwright en caché): se documenta el fallo, no se sustituyó por otra fuente.
- **Texto visible ≠ producto:** título/pitch/señales salen solo de la homepage pública (sin login ni formularios). Homepages JS-only aportaron texto escaso (MisterPlan sin texto visible extraíble; Jade PMS, RentALLS, Stayflexi y BOUK con texto mínimo) y quedaron en `?`; alguna devolvió directamente una página anti-bot (dubizzle: «…made us think you were a bot»). Algunas homepages son de la operadora y no del producto (p. ej. Chorus PMS enlaza a reverb-properties.com, firma de property management; Loggia enlaza a revplus.com) — se reporta lo scrapeado tal cual. Dos pares comparten dominio final (Streamline/VRM y WooDoo/ZAK vía WuBook).
- **Clasificación dudosa residual:** el tipo inferido sale solo de nombre/categoría/slug; los `?` (21) se resolvieron solo parcialmente con la homepage (siguen marcados). Nombres genéricos (Direct, Boom, Feather) se verificaron por el link del detalle, no por el nombre; Felix quedó sin verificar (sin link en su detalle).

Veredicto: la lista completa de PriceLabs son 191 únicos (no ~243), con 127 en `short-term-rentals` y **ninguna** membresía `mid-term-rentals` — la mediana estadía se atiende con pricing sobre PMS vacacionales, no con un ecosistema propio. De 145 potenciales scrapeables según criterio, 134 homepages respondieron y confirman el patrón: operación vacacional multicanal con vocabulario mensual/de estadía, no arrendamiento de largo plazo. Para CCCBR el valor está en los mecanismos (duración, depósito, estados al propietario), no en adoptar ninguno de estos PMS.

PRICELABS_INVENTORY_DONE
