# Grok Bot — «Airbnb Revenue Manager» (grok-bot.directory)

Fuente única: https://grok-bot.directory/bots/airbnb-revenue-manager

## 1. Resumen ejecutivo

- Es un bot comunitario de Grok (categoría Personal) de un solo párrafo descriptivo: afirma ajustar a diario el precio nightly de listings de Airbnb dentro de reglas min/max del host, buscando maximizar revenue con un target de ocupación por propiedad.
- Acceso afirmado: enlace «Add to Grok Bot» a `x.ai/bot/uww79xyKXyg6UXnaabch_`. **No se siguió** (prohibido interactuar); no se verificó qué pide adentro (cuenta, datos del listing, API o pegado manual).
- La ficha no menciona calendar sync, estadías mínimas, channel manager, APIs, integraciones ni precios de suscripción del robot; lo único publicado es `Offer price 0 USD` en el schema (probablemente precio del listing en el directorio, no prueba de costo total de uso).
- Señales de actividad débiles: «13 adds» y `datePublished 2026-11-18`. Sin ratings, reviews, repo ni documentación enlazada desde la ficha.
- Para CCCBR el valor es de patrón de diseño (repricing diario acotado por min/max + target de ocupación), **no** un competidor directo de alquiler mensual CR.

## 2. Método / fuentes

Cumplimiento: solo lectura de la ficha. Sin conversación con el bot, sin mensajes/datos enviados, sin login, registro ni pagos. No se abrió el enlace «Add to Grok Bot» ni ningún outbound. Los `?_rsc=` de abajo son prefetch automático de Next.js sobre enlaces ya visibles en la ficha (sin navegación ni click).

| Técnica | Evidencia | Artefacto |
|---|---|---|
| Scrapling `Fetcher.get` (`work/scrapling-venv/bin/python`, 13-12-2026) | HTTP 200, `content-type: text/html`, `server: Vercel`, `x-matched-path: /bots/[slug]`, HTML 34.588 bytes con texto de la ficha + `ld+json` | `raw/index.html`, `raw/scrapling-meta.json`, `raw/scrapling-run.log`, `raw/scrapling-run2.log` |
| Chrome DevTools MCP: `new_page` (contexto aislado) + `list_network_requests` | 45 requests, todas 200; consola sin mensajes | `raw/devtools-network.txt` |
| Chrome DevTools MCP: `take_snapshot` + `evaluate_script` (solo lectura: metas, ld+json, links, texto) | Título, descripción, autor, «13 adds», metadatos OG/Twitter y schema.org transcriptos en la evidencia | `raw/devtools-network.txt` |

### API / content calls observadas

No se observó una API JSON de contenido separada para esta ficha: el contenido viene en el documento SSR (`GET /bots/airbnb-revenue-manager` 200) y en su `ld+json`.

| Llamada | Tipo | Rol |
|---|---|---|
| `GET grok-bot.directory/bots/airbnb-revenue-manager` | document | La ficha (SSR) |
| `GET grok-bot.directory/_next/static/immutable/chunks/*.js` (13) + `*.css` (1) | static | JS/CSS de Next.js/Turbopack |
| `GET grok-bot.directory/brand/lockup-*.svg`, `/rig/*.svg#body`, `/icon.svg?...` | static | Marca e íconos |
| `GET service.cursor.directory/storage/v1/object/public/avatars/.../hq23dr9za0v.png` | image | Avatar del bot |
| `GET grok-bot.directory/_vercel/insights/script.js` | analytics | Vercel Insights |
| `GET grok-bot.directory/<ruta>?_rsc=<token>` (22, fetch/xhr) | RSC prefetch | Prefetch automático de Next para rutas enlazadas visibles en la página (`/`, `/?tab=apps`, `/login`, `/u/alonsarias`, `/categories/personal`, `/submit`, `/my-bots`, fichas de otros bots, etc.). No es navegación del investigador ni interacción con el bot. |

### Outbound links (registrados, NO seguidos)

| Plataforma / rol | Texto visible | URL |
|---|---|---|
| X/Grok — alta del bot ⭐ (el único propio del bot) | Add to Grok Bot | https://x.ai/bot/uww79xyKXyg6UXnaabch_ |
| X/Grok — plantilla del directorio | Guides | https://x.ai/bot/guides |
| X/Grok — plantilla del directorio (footer) | Overview / Marketplace / Use cases | https://x.ai/bot · https://x.ai/bot/marketplace · https://x.ai/bot/use-cases |
| GitHub — **del directorio** (footer «Community»), no del bot | GitHub | https://github.com/cursor/community-plugins |
| Interno directorio | Alonso (autor) | https://grok-bot.directory/u/alonsarias |
| Interno directorio | Personal (categoría) | https://grok-bot.directory/categories/personal |

Sin shorteners. El token opaco de `x.ai/bot/uww79xyKXyg6UXnaabch_` queda tal cual, sin resolver: figura como «no resuelto a propósito», porque abrirlo violaría la prohibición de interactuar. Los «Add» de la sección «More in Personal» (Deal Hunter, Ghost, Live Bot Map) son de otros bots y no se listan como salidas de este.

## 3. Ficha del bot

| Campo | Dato (literal de la ficha) |
|---|---|
| Nombre | Airbnb Revenue Manager |
| Autor | Alonso (`/u/alonsarias`) |
| Categoría | Personal (`applicationSubCategory: Personal Bot`; breadcrumb Bots › Personal › Airbnb Revenue Manager). Schema: `applicationCategory: UtilitiesApplication`, `operatingSystem: Cross-platform` |
| Descripción literal | «Sets your Airbnb listings' nightly prices every day to maximize revenue while hitting each property's occupancy target, always inside your min/max rules. For hosts who want dynamic pricing without a paid tool.» |
| Fecha / actividad | UI: «listed 24d ago»; `ld+json`: `datePublished 2026-11-18T23:59:10.855+00:00`; `interactionStatistic`: 13 (DownloadAction) = «13 adds» de la UI |
| Precio publicado | Solo el schema: `offers.price 0 USD`. La ficha no publica precio de suscripción, plan del bot ni costo de Grok. |

### Capacidades afirmadas (y no afirmadas)

- **Afirmado:** pricing dinámico diario por noche; objetivo doble (maximizar revenue + cumplir target de ocupación por propiedad); respeto de reglas min/max definidas por el host; posicionado para hosts que no quieren pagar una herramienta de pricing.
- **No afirmado en la ficha** (ausencias verificadas sobre el texto extraído — `calendar`, `sync`, `minimum`, `channel`, `API`: 0 menciones): calendar sync, estadía mínima, canales (Vrbo/Booking/directo), conexión a API de Airbnb, channel manager, reglas por temporada/día de semana, reportes, ni automatización sin supervisión. Nada de esto puede descartarse para adentro de la conversación con el bot, porque interactuar estaba prohibido.
- **Requisitos:** no se publica ninguno. Se infiere solo lo que la propia descripción presupone: tener listings de Airbnb como host y definir min/max y target de ocupación. Cómo se entregan esos datos al bot (integración, credenciales, carga manual) es desconocido desde la ficha.

## 4. Relevancia para CCCBR

Premisa del packet: CCCBR es alquiler/venta de largo plazo con `rentPrice` fijo, sin pricing dinámico ni operación de renta. Este bot es de STR/hospitalidad (nightly, por noche, listings Airbnb).

- **Mecanismo análogo transferible (patrón, no producto):** repricing periódico acotado por reglas min/max del propietario + un objetivo explícito (acá: ocupación; en mensual CR podría ser vacancia/tiempo-a-alquilar en vez de revenue por noche). Traducido a CCCBR sería: `rentPrice` no fijo para siempre, sino banda [piso, techo] por propiedad revisada semanal/mensual según demanda y días en plaza — el mismo esqueleto «regla dura min/max + objetivo» sin la granularidad diaria.
- **Lo que no aplica:** precio por noche y calendario diario; rotación de huéspedes y turnover; revenue maximization por noche ocupada; dependencia de una plataforma STR (Airbnb) con su inventario de listings; targets de ocupación nocturna (en alquiler mensual la «ocupación» es binaria: ocupado/vacante por meses).
- **Lectura competitiva:** no compite con CCCBR en alquiler mensual CR; evidencia que «dynamic pricing sin herramienta paga» ya es una promesa empaquetada como bot de consumo. El gap de CCCBR no es «no tiene un bot», es que su modelo de precios es estático por diseño.

## 5. Límites

- **Marketing de directorio:** una sola oración descriptiva, sin screenshots del bot funcionando, sin casos, sin métricas de performance (¿cuánto subió el revenue? ¿con qué ocupación?). «sin una herramienta paga» es posicionamiento, no evidencia.
- **Schema auto-generado:** precio 0 USD y contador de 13 descargas provienen del template del directorio; «adds» ≠ usuarios activos ni retención, y 0 USD ≠ uso gratuito (puede requerir Grok paga adentro de `x.ai`, no verificado por prohibición).
- **Bot potencialmente prompt-only o inactivo:** la ficha no prueba que el bot se conecte a Airbnb de verdad; bien podría limitarse a conversar/recomendar. Tampoco hay flags visibles de scam, ratings ni reviews en la ficha — ausencia de flags no es aval.
- **Alcance de esta inspección:** todo lo afirmado vale solo para la ficha pública; requisitos, integración real y comportamiento interno quedan fuera por diseño (prohibido interactuar).

## 6. Veredicto

Airbnb Revenue Manager es un bot comunitario de pricing nightly para hosts Airbnb con reglas min/max y target de ocupación — STR puro, sin evidencia pública de integración real.
Para CCCBR sirve únicamente el patrón min/max + objetivo aplicado a revisiones mensuales del `rentPrice`, no el mecanismo nightly por noche.
No seguir como competidor directo; sí como señal de que el pricing dinámico acotado ya se vende como bot barato.

GROK_BOT_DONE
