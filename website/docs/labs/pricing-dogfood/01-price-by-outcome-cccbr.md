# Dogfood — `price-by-outcome-not-seats` aplicado a `com.orbitas.cccbr_app`

Pregunta del dogfood: ¿cómo se supone que monetiza esto alguien — la Cámara
Costarricense de Corredores de Bienes Raíces (CCCBR) o la desarrolladora Orbitas?
Método: evidencia previa de REA en rea-practice (API reconstruida de 118 ops, dumps
Blutter de Dart 3.13.7) + scrape público 2026-12-13 (camara.cr, orbitascr.com).
Sin tocar el teléfono; flujos autenticados no observados en vivo.

## Veredicto corto

No hay pricing por feature ni por outcome **dentro de la app para el usuario final**.
La monetización observable vive fuera de la app, en dos capas:

1. **Cámara → asociados:** membresía/afiliación (página pública «Pago en línea») y un
   convenio WASI con precio único publicado: miembro activo recibe suscripción WASI
   por 18 meses con un solo pago de **US$288** («todos los beneficios de la herramienta
   de manera ilimitada», camara.cr/beneficios-de-los-asociados).
2. **Orbitas → Cámara:** Orbitas es una desarrolladora de software a medida
   (orbitascr.com: apps móviles/web/cloud con Flutter, .NET, Azure). Su monetización
   es el contrato B2B de desarrollo/mantenimiento con el cliente, no transacciones
   de la app. [Inferido del modelo de negocio publicado; el contrato CCCBR–Orbitas
   no es público.]

## Evidencia observada (O)

- **O1 — Cero riel de pago en la API reconstruida.** De 118 paths en `openapi.json`,
  los términos `pay`, `subscri`, `premium`, `billing`, `purchase`, `checkout`,
  `credit`, `plan`, `order`, `invoice`, `transaction` dan **0 rutas**. Los únicos
  hits son `/PropertyAd/featured` (listado público) y
  `/PropertyListing/update-price/{propertyId}` (el agente cambia el precio de su
  anuncio; no es un cobro).
- **O2 — Un solo string de entitlement en todo el dump.** En `pp.txt` de Blutter hay
  exactamente una mención comercial: «Tu cuenta necesita el beneficio **Premium de
  importación**» (pp+0x4d8a0). Cero strings de `in_app_purchase`, RevenueCat, Paddle,
  Stripe, SINPE o checkout en el pool.
- **O3 — Existe un endpoint de acceso a importación.** `GET /PropertyAd/publication-import/access`
  («Acceso/qué puede importar el broker») y `POST /PropertyAd/publication-import`
  están en la API reconstruida como *detected-strings-app; método inferido* (no
  observados en vivo por ser autenticados). Es el lugar donde el backend puede
  responder el entitlement Premium de O2.
- **O4 — Convenio WASI público con precio.** camara.cr: «A través del convenio
  suscrito con WASI se le otorga a cada miembro que esté activo en la CCCBR el
  beneficio de suscripción por 18 meses con un solo pago de $288» (beneficios de
  asociados). Es precio por **tiempo + membresía**, no por outcome.
- **O5 — Existe página pública «Pago en línea»** de la Cámara, sin montos en el
  texto scrapeado (la página no expuso cuotas en el fetch).

## Evidencia del codebase del APK (Blutter, dump Dart 3.13.7)

La feature completa vive en `features/publication/` del dump
(`work/blutter_out/asm/cccbr_app/features/publication/`):

- **O6 — Pre-check de entitlement al abrir la pantalla.** `_PublicationStartScreenState._loadImportAccess()`
  (`publication_start_screen.dart:450`) llama `PublicationImportService.hasAccess()`
  (`publication_import_service.dart:10`, addr `0x9132ac`), que hace GET a
  `PropertyAd/publication-import/access` y parsea el campo **`enabled`** de la
  respuesta (`0x9133ec: r2 = "enabled"`) devolviendo `Future<bool>`.
- **O7 — El análisis de fuente es el POST.** `PublicationImportService.analyze()`
  (`publication_import_service.dart:157`) envía a `PropertyAd/publication-import`
  (línea 727) con campos `file` (multipart, mime pdf detectado vía `fileMime()`) o
  `url` (método `sourceUrl()`): el «Importar con IA» analiza un enlace o un archivo
  y devuelve datos para revisar en `_PublicationImportScreenState._review()`
  (con `_useSelection`, `_showEvidence`, `_showSource`) antes de `saveDraft()`.
- **O8 — El gate Premium se aplica en el analyze, con códigos propios del backend.**
  `_message()` (`publication_import_service.dart:1124`) mapea códigos de error del
  servidor: `0x322`=802 sesión vencida · **`0x326`=806 «Tu cuenta necesita el
  beneficio Premium de importación.»** · `0x33a`=826 archivo supera 8 MB ·
  `0x35a`=858 otra lectura en curso o límite alcanzado. O sea: el entitlement se
  verifica dos veces — pre-check booleano `enabled` (O6) y rechazo server-side
  código 806 durante el análisis (O7) — y es un gate sobre la feature de importar
  con IA, no un premium genérico de la app.
- **O9 — Strings de flujo.** «Importar con IA» y «Retomá la publicación en curso
  antes de importar.» (`publication_start_screen.dart`) confirman que importar es
  un flujo guiado con borrador reanudable, no un botón suelto.

## Inferencias (I) — hipótesis de monetización

- **I1. La app es un beneficio de membresía, no un producto de pago al usuario.**
  El buscador/visitante entra gratis; el valor se captura en la cuota de asociado,
  no en la transacción. [O1+O4+O5]
- **I2. «Premium de importación» = entitlement atado a membresía/WASI activo, no a
  compra in-app.** Confirmado como gate server-side en dos capas: pre-check
  `enabled` vía `publication-import/access` (O6) y rechazo código 806 en el
  `analyze()` (O8). Importar con IA exige beneficio Premium; cómo se paga ese
  Premium (cuota anual, plan WASI, cargo a la agencia) **no** está en la evidencia:
  no hay endpoint de cobro (O1). [O2+O3+O6+O8, mecanismo observado; pago inferido]
- **I3. Orbitas monetiza por contrato de desarrollo, no por outcome de la app.**
  Su sitio se presenta como custom software development (Flutter/Azure, que calza
  con el stack observado: app Flutter, backend en Azure). El ingreso por outcome
  de usuarios finales no aparece en ninguna superficie. [Inferido]
- **I4. El «featured» no es un placement pago observable.** `/PropertyAd/featured`
  es lectura pública; no hay endpoint de compra de destacado (O1), así que si se
  cobra destacado, se vende fuera de la app (comercial/agencia) o no se cobra.

## Aplicación del skill (¿qué outcome se podría cobrar y por qué hoy no?)

Outcomes candidatos y su estado:
- **Publicación importada exitosa** (agente): hoy gateada por Premium (O2), cobrada
  fuera de la app o vía membresía — es ya un *feature gate*, no pricing por outcome.
- **Lead/contacto entregado al agente**: ocurre en la app (contactar), sin riel de
  cobro (O1). Cobrarlo exigiría medición acordada — el problema de confianza que
  la crítica OaaS señala: quien mide el outcome es quien cobra.
- **Cierre de alquiler** (match → contrato): fuera de la app por diseño (la app no
  resuelve contrato/pago/entrega, conclusión legal previa en rea-practice); sin
  medición compartida no hay outcome cobrable.

Conclusión del dogfood para el skill: CCCBR/Orbitas monetizan con el modelo clásico
que `price-by-outcome-not-seats` cuestiona — suscripción/membresía + convenio por
tiempo (US$288/18 meses) + contrato de desarrollo B2B. El único germen de
feature-pricing es el **Premium de importación**: una feature con nombre propio
detrás de un entitlement server-side. Si algún día se cobra por outcome, el primer
candidato natural es esa importación medida (publicación viva importada), no el lead.

## Incertidumbre declarada

- Monto y estructura de la cuota de afiliación CCCBR (no expuestos en las páginas
  scrapeadas; el documento de requisitos/afiliación existe en Scribd según búsqueda,
  no fetchado por ser fuente secundaria).
- Si «Premium de importación» se paga aparte de la membresía o viene incluido vía
  convenio WASI: el endpoint `publication-import/access` lo diría en vivo, pero
  requiere sesión autenticada del teléfono del usuario (no intervenido).
- Términos comerciales Cámara–Orbitas y Cámara–WASI: privados, no inferibles del APK.
