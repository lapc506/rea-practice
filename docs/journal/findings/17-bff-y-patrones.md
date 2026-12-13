# 17 — ¿Backend-for-Frontend? ¿Patrones de diseño? (veredicto con evidencia)

> Preguntas: (1) ¿todas las llamadas pasan por el mismo `cccbr-prod-api`? ¿Hay patrón
> Backend-For-Frontend (BFF)? (2) ¿Usa patrones del catálogo de refactoring.guru
> (creacionales/estructurales/conductuales)?
> Fuentes: Fase 1 (SNI/relay), red web observada, strings/modelos Dart, headers CORS.

## 1. ¿Todo por el mismo host? — CCCBR sí; el resto son terceros directos

**Dominio CCCBR = un solo host** (`cccbr-prod-api.azurewebsites.net`, 90 SNI en Fase 1,
88 aperturas desde el teléfono en el relay): app **y** web consumen las mismas rutas
(`smart-search`, catálogos, storage `/api/storage/…`) del mismo despliegue Express/Azure.

**Excepciones (llamadas directas de la app a terceros, nunca pasan por prod-api):**

| Destino | Evidencia |
|---|---|
| `identitytoolkit.googleapis.com` (Firebase Auth) | SNI en vivo 14:15:20 + relay del teléfono; strings `signInWithIdp` |
| `maps.googleapis.com` Places (autocomplete/details) + Geocode | URLs completas en `libapp.so` (`google_maps_service.dart`) |
| `nominatim.openstreetmap.org/search` | URL en strings de la app |
| Mapbox (tiles nativos + `events.mapbox.com`) | `libmapbox-*.so` en el split; 5 SNI en Fase 1 |
| `wa.me`, teléfono/WhatsApp | strings + botones de la ficha (intents externos) |
| Google Play (licenciamiento PairIP, Sign-In) | DEX `com.pairip.*`, permiso `CHECK_LICENSE` |

## 2. ¿Backend-For-Frontend? **No observable — es un backend compartido**

Un BFF implica un backend dedicado por superficie (móvil/web), con despliegue y versionado
independientes. Aquí se observa lo contrario:

- **Mismo host, mismos endpoints y mismas formas** para app y web (p. ej. `smart-search`
  sirve a la web Nuxt en el navegador — CORS directo con origen `marketplace.camara.cr` —
  y a la app; el storage es el mismo `/api/storage/…`).
- **Sin versionado por cliente** (sin `/v1`, `/mobile`, `/web` en rutas) y con dos
  convenciones de nombres conviviendo (PascalCase + minúsculas) — herencia de un monolito, no de BFFs separados.
- Los headers `X-CCCBR-Client/-Session/-Visitor/-App-Version` (en CORS la web; Client/Session/Visitor
  como strings en la app) identifican al cliente para tracking/sesión, pero **no** componen
  respuestas distintas por superficie.

Si dentro del monolito hubiera módulos-route por superficie, serían invisibles desde fuera y
no darían los beneficios de un BFF (despliegue/versión independientes). Veredicto defendible:
**shared backend (backend-for-all-clients)**, monolito modular (finding 13).

## 3. Patrones (catálogo refactoring.guru) — solo los respaldados por evidencia

| Patrón | Dónde | Evidencia | Confianza |
|---|---|---|---|
| **Facade** | Servicios Dart (`CatalogService`, `AuthService`, `BrokerCrmService`, `PropertyOfferService`) | Fachadas sobre Dio/Firebase/assistant: la UI habla con un servicio, no con endpoints crudos | Alta |
| **Adapter** | Modelos `fromJson` (79 únicos), plugins platform-interface (geolocator, url_launcher, image_picker), importador WASI | Convierten formatos incompatibles (JSON PascalCase/minúsculas, `estatus`, canales Pigeon) a la interfaz interna; WASI→IMP es un adaptador anti-corrupción servidor | Alta |
| **Observer** | Riverpod (`StateNotifier`/`NotifierProvider`, 52 símbolos), Socket.IO, streams de presencia/notificaciones | Suscriptores notificados de cambios de estado/eventos | Alta |
| **Singleton** | `DioClient` compartido (`core/network/dio_client.dart`, `BaseOptions`) + providers de servicios (`*ServiceProvider` ×56) | Una instancia por aplicación para HTTP y servicios | Media-alta |
| **Proxy** | Capa de servicios + interceptores Dio | La UI accede a datos *a través* de providers/servicios que inyectan auth y headers (`X-CCCBR-*` ×3 en strings) | Media |
| **Chain of Responsibility** | Cadena de interceptores Dio (`Interceptor(s)`, ×20 símbolos) y pipeline de middleware Express (CORS/auth) | Cada eslabón procesa/enriquece la petición en orden | Media (framework) |
| **Strategy** | Login intercambiable (correo/OTP/Google/broker), `HttpClientAdapter` de Dio, implementaciones platform-interface por SO | Algoritmos intercambiables tras la misma interfaz | Media-alta |
| **State** | Ciclo de oferta (`propertyOfferStatusLabel`, `finalStatus`, `isExpired`) y sesión | El comportamiento varía según el estado (pendiente→contraoferta→aceptada/expirada) | Media |
| **Mediator** | Providers Riverpod entre widgets y servicios | Los widgets no se conocen entre sí; coordinan vía providers | Media |
| **Factory Method** (idioma Dart) | Constructores nombrados `*.fromJson` (79) | Creación de objetos desde representación externa — en Dart es el idioma estándar, no un GoF estricto | Baja-media |

**Patrones del catálogo SIN evidencia** (no se afirman): Abstract Factory, Builder, Prototype,
Bridge, Composite (la UI lo es por el framework, no por diseño propio observable), Flyweight,
Command, Iterator, Memento, Template Method, Visitor.

**Arquitectónicos (fuera del catálogo GoF):** repositorio `*Repository` como clase = 0
(los servicios cumplen ese rol ⇒ *repository-like*), inyección de dependencias vía Riverpod
(contenedor DI), y en el backend solo son observables las fronteras del monolito modular
(finding 13): módulos por ruta, middleware Express y el adaptador WASI.

## Conclusión

Un solo backend compartido para app+web (no BFF), monolito modular en Express limpio de
versiones por cliente; los terceros directos (Firebase/Google/Mapbox/OSM) salen de la app
sin pasar por CCCBR. En patrones, el cliente muestra Facade/Adapter/Observer sólidos y
Singleton/Proxy/Chain/Strategy/Mediator/State razonables — siempre con el nivel de confianza
de analizar un binario: lo que no se puede ver (interiores de `dio_client.dart` o del servidor)
queda marcado, no rellenado.
