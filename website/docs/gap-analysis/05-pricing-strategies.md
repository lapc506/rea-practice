---
title: Pricing strategies
sidebar_label: Pricing strategies
sidebar_position: 5
---

# Pricing strategies

> Sección agregada tras scrape con Scrapling (Fetcher, 1,2 s entre requests, 20/20 HTTP 200
> el 2026-12-13) de las fuentes listadas al final. Lo que sigue es lo que esas páginas
> dicen; las implicaciones para CCCBR van marcadas como lectura propia.

## 1. El precio final lo manda el canal y la duración, no la tarifa nocturna

- **Historia en tres eras** (Keycafe): 1995–2007 el internet elimina el problema de
  emparejar oferta/demanda (VRBO nace en 1995); 2008–2016 es la década de plataforma
  (Airbnb, 2008); desde 2016 manda la era regulatoria (escala, vivienda, impuestos).
- **Airbnb vs Vrbo para owners** (Furnished Finder): Airbnb cobra al host ~3 % por reserva
  (el guest paga ~14 % extra; en listings hoteleros o vía API de property managers el fee
  al host sube a ~14–16 %). Vrbo cobra 5 % + 3 % de procesamiento por reserva, o una
  suscripción anual de ~US$699 para evitar fees por reserva. Furnished Finder, en cambio,
  cobra un fee fijo anual de ~US$199 y el owner se queda con el 100 % de la renta.
- **PadSplit vs Airbnb/Vrbo vs extended stay** (PadSplit): un cuarto PadSplit cuesta
  40–50 % menos que un apartamento tradicional; Airbnb/Vrbo suman fees de servicio,
  limpieza y mascotas que en estadías largas disparan el total; el extended stay es
  conveniencia temporal, no vivienda cotidiana. Detalle de fricción: PadSplit cobra
  US$19 de aplicación (reembolsable si no aprueban) y luego renta semanal.

Lectura para CCCBR: el usuario no compara «precio por noche», compara el **total con fees
según duración**. Un marketplace de alquiler mensual compite contra el fee stack de
Airbnb/Vrbo en estadías largas y contra el fee plano de Furnished Finder, no contra la
tarifa publicada.

## 2. El stack del landlord se vende por feature (Avail)

Avail separa el oficio de rentar en servicios comprables por separado, cada uno con su
propia página de producto: screening de inquilinos, chequeo crediticio y de antecedentes,
contratos de alquiler con templates por estado, cobro de renta online, tracking de
mantenimiento, y análisis de renta con comparables (`rent-analysis`). En el texto
scrapeado de esas páginas no aparecen precios públicos: la unidad de venta es la
**función**, no un plan cerrado.

Lectura para CCCBR: el landlord stack anglosajón es modular por feature (screening,
contrato, cobro, mantenimiento, comps). Nada de eso existe hoy como superficie de pago
en CCCBR según la API reconstruida; es el mapa de features cobrables fuera del listado.

## 3. Datos de mercado y pricing como API (AirDNA)

- El acceso a la API de AirDNA se compra: un token se emite al momento de la compra vía
  account manager, y se eligen los endpoints al comprar. Hace falta entorno/datos
  propios para ingerirlos (la propia ayuda lo advierte).
- Endpoints documentados en la ayuda oficial: valuación con Rentalizer
  (`/rentalizer/estimate`, reporte de cómo rendiría una dirección como STR a 12 meses),
  datos de listings (ADR, ocupación, revenue, reviews), datos y búsqueda de mercados,
  disponibilidad hasta 12 meses, y **Smart Rates**: tarifa diaria recomendada buscada
  por ID de propiedad de Airbnb.
- `docs.airdna.co` publicó la especificación completa en la raíz (363 KB de texto
  scrapeado); `apidocs.airdna.co` devolvió solo el shell de la app (10 caracteres):
  limitación registrada, no evidencia de endpoints.

Lectura para CCCBR: el pricing serio es un producto de datos aparte (enterprise, con
token y cuota por endpoint), no un endpoint público más. Sin fuente de mercado propia o
comprada, cualquier «precio sugerido» de CCCBR saldría de sus propios listings.

## 4. Del SaaS por suscripción al OaaS por resultado

Fuentes del giro SaaS → Outcome-as-a-Service (Slashify, Expoders, Xamun, Chainweb) y su
crítica (Yucheng): el SaaS vende acceso a la herramienta y el resultado queda del lado
del cliente; el OaaS vende el resultado medido contra una métrica nombrada en contrato.
Ejemplos citados en la fuente crítica: Intercom Fin a US$0,99 por resolución resuelta,
Zendesk a US$2 por resolución automatizada, Sierra cobrando por conversación exitosa.
La misma fuente advierte el problema de confianza: quien define el resultado es quien
cobra por él.

Lectura para CCCBR: el movimiento relevante no es «subir el plan», es cambiar la unidad
de cobro — de asiento/propiedad a resultado (publicación aprobada, contrato firmado,
renta cobrada, mantenimiento resuelto).

## 5. Webprop bajo la lupa «ponle precio al feature»

La página de pricing de WebProp (scrapeada) vende tres planes por **cupos**, no por
feature: **Lite** US$29,99/mes (anual US$23,99) con 5 usuarios, 10 propiedades,
10 automatizaciones y 1.000 créditos AI/mes; **Pro** US$49,99 (anual US$39,99) con
10/50/50; **Max** US$99,99 (anual US$79,99) con 25/100/100 — y los tres planes incluyen
«every feature». El diferenciador es capacidad (asientos, propiedades, storage,
créditos AI) y un precio de lanzamiento para las primeras 100 agencias que sube después
(Lite US$41,99 tras las 100). El cobro va vía Dodo Payments como Merchant of Record.

Lectura para CCCBR: bajo el mindset «ponle precio al feature», el esquema de WebProp se
lee al revés — cobra por encerrar al cliente en cupos mientras regala el feature
completo en todos los planes. La alternativa por feature/resultado sería cobrar la
publicación, el contrato, el cobro o el matching como eventos medibles, alineado con
la sección 4 y no con el asiento.

**Caso aplicado — CCCBR:** el dogfood del skill «precio por outcome» sobre la APK
`com.orbitas.cccbr_app` (Labs → pricing-dogfood) descifra desde el disassembly cómo
monetizarían Cámara y Orbitas: sin riel de pago in-app, con un único gate de feature
(«beneficio Premium de importación», código 806 del backend) y la plata en la
membresía + el convenio WASI —cobrado por WASI Colombia a US$288/18 meses contra
~US$691 de su lista anualizada: alguien subsidia el descuento—. Ver
[dogfood precio por outcome — CCCBR](/docs/labs/pricing-dogfood/price-by-outcome-cccbr).

## 6. Referencias de pricing SaaS (video)

Títulos según las URLs aportadas (sin transcripción; material de referencia):

- [The 6 Components of a SaaS Pricing Model](https://www.youtube.com/watch?v=xCa09aqxo4Q)
- [SaaS Pricing Explained: The System Behind Every Price](https://www.youtube.com/watch?v=hq9as96CIN0)
- [Willingness to Pay — SaaS Pricing (canal)](https://www.youtube.com/@SaaSPricing/videos)
- [How to validate pricing before you raise your prices](https://www.youtube.com/watch?v=hq9as96CIN0)
- [Value-Based Pricing](https://www.youtube.com/watch?v=Rfy0MRexvb8)
- [Who owns pricing in SaaS? Why you need a pricing dictator](https://www.youtube.com/watch?v=un6OfRTq3S0)

## Fuentes scrapeadas (Scrapling Fetcher, 2026-12-13)

- Keycafe — History of Short-Term Rentals: https://www.keycafe.com/s/blog/the-history-of-short-term-rentals
- Furnished Finder — Airbnb vs Vrbo for Owners: https://www.furnishedfinder.com/blog/airbnb-vs-vrbo-for-owners
- PadSplit — Airbnb vs Vrbo vs Extended Stay vs PadSplit: https://www.padsplit.com/blog/affordable-housing/airbnb-vs-vrbo-vs-extended-stay-vs-padsplit/
- Avail — Renting vs Airbnb vs VRBO, pantalla, crédito, contratos, cobro, mantenimiento y rent analysis: https://www.avail.com/education/articles/renting-vs-vrbo-vs-airbnb y rutas `/landlords/*` citadas arriba
- AirDNA — ayuda oficial de API, docs y home: https://enterprise-help.airdna.co/en/articles/8185669-using-airdna-s-application-programming-interface-api · https://docs.airdna.co · https://www.airdna.co
- Slashify, Expoders, Xamun, Chainweb, Yucheng — SaaS/OaaS/AaaS: URLs citadas en la sección 4
- WebProp — pricing: https://webprop.co.cr/pricing (Lite/Pro/Max por cupos, vía Dodo)
