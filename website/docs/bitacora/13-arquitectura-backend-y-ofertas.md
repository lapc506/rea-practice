# 13 — Arquitectura (¿hexagonal? ¿monolito modular?) + disección del Sistema de Ofertas

> Preguntas: (1) ¿qué arquitectura usa —hexagonal, monolito modular— y hasta dónde se puede
> llegar del lado del backend? (2) Diseccionar el sistema de ofertas (`Enviar/Aceptar/Cancelar
> oferta`, `expirationDate`, lenguaje de compraventa) detectado en findings 04/12.
> Fuentes: strings/modelos Dart, red web observada, captura Fase 1, sondas públicas de solo lectura.
> Diagrama vivo: `docs/arquitectura.md`. API documentada en Docusaurus local: `website/`.

## 1. Veredicto de arquitectura

### Frontend (observable directamente): feature-first, **no** hexagonal

`features/<x>/{screens,widgets} → providers (Riverpod) → services → models`, con `core/` compartido.
Sin capa de dominio, casos de uso, entidades separadas de los DTO JSON, repositorios ni puertos
(todos = 0 archivos; finding 04). Los *services* son a la vez datasource y lógica de aplicación.
Es el patrón Flutter pragmático frecuente — llamarlo «Clean» sería impreciso; hexagonal, no.

### Backend (caja negra): **monolito modular** en la frontera observable

Un solo host despliega **todo**: `cccbr-prod-api.azurewebsites.net` (Azure App Service,
`x-powered-by: Express`, cookie `ARRAffinity`, CORS solo-origen `marketplace.camara.cr`).
Módulos por familia de rutas en un mismo proceso aparente: `PropertyAd`, `PropertyListing`,
catálogos `*/get-all`, `Auth`/`auth`, `crm`, `chats`, `brands`, `broker-website`, `analytics`,
`marketplace/presence`, `storage`. Eso es un **monolito modular** (módulos por dominio en un
despliegue) — la única afirmación defendible desde fuera.

**¿Hexagonal por dentro? Indeterminable.** Ninguna evidencia externa puede confirmar o negar
puertos/adaptadores internos de un backend ajeno. Sí se observan *adaptadores de frontera*
(los que tendría cualquier sistema): WASI (importación), Firebase/Google (auth y mapas),
Mapbox, SMTP Microsoft 365, BCCR (tipo de cambio). Sin docs/swagger/health públicos
(404 JSON verificado en `/api/docs`, `/api/openapi.json`, `/swagger`, `/api/health`).

### Hasta dónde se puede llegar del lado del backend (límites y vías)

| Vía | Alcance real | Estado |
|---|---|---|
| Sondas públicas de solo lectura | Catálogos completos (categorías 59, amenidades 9, usos 18, modos 2, servicios 6, estados 6, provincias, tipo de cambio) + endpoints de listado/facetas de la web | ✅ Hecho (200, sin auth) |
| Tráfico de la propia cuenta (Fase 2, gadget SSL) | Método/ruta/payload/status reales de *todos* los flujos ejercidos con cuenta propia, incl. ofertas y Socket.IO | ⏳ Siguiente fase |
| Headers/cookies/etags | Stack (Express/Azure), CORS, afinidad ARR, caché | ✅ Hecho |
| Bundles web (Nuxt JS) | Rutas y parámetros construidos por el cliente web | Parcial (red observada) |
| **No alcanzable (y no se intenta)** | Código fuente, esquema de BD, colas/workers, secretos, datos de terceros, bypass de auth, enumeración de cuentas | 🚫 Fuera de alcance |

## 2. Sistema de Ofertas — reconstrucción completa desde el cliente

### Piezas en la app (strings/modelos Dart)

- **UI:** `PropertyOfferSheet` (formulario de monto, estado `_PropertyOfferSheetState`),
  `BrokerOffersTab` (bandeja del corredor), textos de éxito/error por rol.
- **Servicio/modelos:** `PropertyOfferService` (`createOffer`, `getOffer`),
  `PropertyOffer.fromJson`, `PropertyOfferBuyer.fromJson`, `PropertyOfferProperty.fromJson`,
  `PropertyOfferHistoryItem.fromJson`, `PropertyOffersPage.fromJson`, `PropertyOfferException`,
  helpers `formatPropertyOfferAmount`, `propertyOfferStatusLabel`.
- **Rutas:** `property-offers` · `property-offers/ad/` · `property-offers/conversation/` ·
  `property-offers/received` (las ofertas viven **dentro de la conversación** del anuncio).

### Campos del modelo (tokens del snapshot, agrupados)

```text
buyer: PropertyOfferBuyer { … }
property: PropertyOfferProperty { … }
offeredAmount        ← monto inicial del cliente
currentAmount        ← monto vigente tras contraofertas
agreedAmount         ← monto acordado al aceptar
amount · status · finalStatus (setFinalStatus/withFinalStatus) · estatus (clave ES?)
expirationDate · expires · expiredDate · isExpired · expiredCount
history: [PropertyOfferHistoryItem]   ← hilo de eventos de la negociación
```

Estados etiquetados en UI (strings sueltos ×1): `Pendiente`, `Enviada`, `Recibida`, `Aceptada`,
`Rechazada`, `Cancelada` (+ `Expirado/Expirados` para caducidad y `expiredCount`).

### Flujo (textos literales de la UI)

1. **Cliente:** «Hacer oferta» → completa monto (validación: mayor a cero, máx. 2 decimales,
   sin separadores de miles) → **Enviar oferta** → *«Oferta enviada. Te avisaremos cuando el
   corredor responda.»* El precio publicado **no cambia** durante la negociación
   («El precio publicado no cambia», vista del corredor).
2. **Corredor:** ve la oferta (`received` / pestaña Ofertas) → **Aceptar oferta**,
   **Rechazar oferta** o **Contraofertar** un monto.
3. **Cliente:** *«El corredor hizo una contraoferta. Puedes aceptarla, rechazarla o proponer
   otro monto»* → **Enviar contraoferta** → *«Enviaste una contraoferta. Ahora responde el comprador»* (vista corredor).
4. **Aceptación:** cliente *«Tu oferta fue aceptada. El corredor te contactará…»*;
   corredor *«Hay un acuerdo registrado con el comprador»* + `Monto acordado`.
5. **Cancelación:** «Cancelar mi oferta» / **Cancelada por el comprador**; «Oferta cancelada».
6. **Caducidad:** `expirationDate` — la oferta pendiente **expira** («Expira pronto», contador
   `expiredCount`); la duración exacta la fija el servidor (se ve en Fase 2).
7. **Post-acuerdo:** se genera un **«negocio»** en el CRM (`Monto acordado` → pipeline de deals,
   finding 12). Hasta ahí llega el sistema: **sin contrato, depósito ni pago**.

### El problema de lenguaje (compraventa, no alquiler)

Todo el vocabulario de roles es de **venta**: «comprador» (10 hits), «vendedor», «responde el
comprador», «precio publicado». No hay campos de alquiler en el modelo
(sin `depósito`, `garantía`, `plazo`, `mensualidad`: 0). El único token en dirección contraria es
`offerRent` (1 aparición, sin contexto en strings) — insuficiente para afirmar una variante de
alquiler. En la **web** el sistema ni siquiera existe: su único «oferta» en las fichas es texto
libre de un anuncio («amplia oferta de comercio»). El sistema de ofertas es **solo app**.

### Qué falta para cerrar la disección (Fase 2)

Con SSL en claro y cuenta propia, al ejercitar la hoja de oferta se obtienen, sin inventar nada:
método y ruta exactos (`POST /api/property-offers`…), payload completo (¿`offeredAmount` en JSON?
¿moneda? ¿incluye `conversationId`?), la duración real de `expirationDate` que devuelve el servidor,
los valores de `status` en crudo y la respuesta al aceptar (¿crea el deal en la misma llamada?).
La identidad del broker en las pruebas sería la ya contactada por el usuario (14:19), sin spam:
una sola oferta real de bajo monto o cancelar tras crearla, a decisión del usuario.
