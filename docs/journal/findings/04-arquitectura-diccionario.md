# 04 — Arquitectura, state management, red, caché — y diccionario de la app

> Método: conteo de símbolos/rutas en `strings libapp.so` (72.141 líneas) + estructura de los
> 194 archivos Dart propios recuperados + fuentes decompiladas por JADX.
> Cada afirmación abajo lleva su conteo. Detalle crudo: `logs/arch_*.txt`, `logs/dart_providers.txt`.

## Respuestas cortas

| Pregunta | Veredicto | Evidencia principal |
|---|---|---|
| ¿Clean Architecture? | **No formal** | `domain/usecase/repository/entity/datasource/mapper/adapter = 0` archivos; solo 1 `*_dto.dart` |
| ¿Hexagonal (puertos/adaptadores)? | **No** | `port` solo aparece dentro de «portfolio»; sin interfaces-puerto ni adaptadores |
| ¿Qué patrón hay entonces? | **Feature-first por capas livianas**: `screens/widgets` (UI) → `providers` Riverpod (estado) → `services` (red/datos) → `models` (JSON) | Conteo por carpeta abajo; `core/network/dio_client.dart` compartido |
| ¿State management? | **Riverpod** (clásico, sin codegen) | `package:riverpod` 30, `flutter_riverpod` ✔, `ConsumerWidget`/`WidgetRef` ✔, 56 providers `init:*Provider`; Bloc/GetX/MobX/Provider = **0** |
| ¿REST, GraphQL o ambas? | **REST (+ Socket.IO)**; GraphQL = **0** | `package:dio` 24, `Bearer `, 2 familias de rutas REST; `graphql/query{` = 0 |
| ¿Caché local? | **Clave-valor liviana, sin DB relacional** | `shared_preferences` ✔ (50 símbolos), `flutter_secure_storage` ✔ (`saveAccessToken`/`saveRefreshToken`); SQLite/Drift/Hive/Isar = 0 |
| ¿SQLite o API o ambos? | **API como fuente de verdad + prefs/secure-storage locales**. Sin SQLite | Sin `sqflite/drift/moor/isar/hive/sembast/objectbox/realm/flutter_cache_manager` |

## 1. Estructura: feature-first, no Clean ni Hexagonal

194 archivos Dart propios por carpeta: `screens` 62, `widgets` 54, `services` 32, `models` 21, `providers` 16.

| Feature | Archivos | models | services | providers | screens | widgets |
|---|---:|---:|---:|---:|---:|---:|
| main (discover/explore/home/profile) | 64 | 8 | 11 | 10 | 13 | 21 |
| broker (CRM/comunidad/portfolio) | 44 | 1 | 6 | 2 | 33 | 6 |
| publication (editor/flyer/import) | 22 | 5 | 4 | 0 | 5 | 8 |
| auth | 11 | 2 | 2 | 1 | 3 | 3 |
| app_version, chat, notifications, brands* , offers | 4–6 c/u | 1 c/u | 1 c/u | 0–1 | 1–4 | 0–2 |

\* `brands` es el nombre del modelo en el código; en el dominio son **agencias de corredores** (ej. HELCOR Real Estate), no marcas de producto (ver finding 09).

Lectura: cada feature agrupa su UI + estado + servicios + modelos, y `core/` concentra lo
compartido (`network/dio_client`, `utils/auth_storage|preferences|whatsapp`, `services/google_maps|pdf`,
`analytics`, widgets globales). Los **services hacen de repositorio+datasource a la vez**:
no hay capa de dominio intermedia (sin entidades de dominio separadas de los modelos JSON,
sin casos de uso). Es el patrón Flutter pragmático más común: *feature-first + providers como view-models*.

Routing: **`go_router`** presente (17 archivos `package:go_router`) + `app/router/app_router.dart` propio.

## 2. State management: Riverpod clásico

- Presencia: `package:riverpod/src/…` (30), `package:flutter_riverpod`, `package:state_notifier`,
  símbolos `ConsumerWidget`, `WidgetRef`, `NotifierProvider` (12), `StateNotifierProvider` (9).
- Ausencia total: `flutter_bloc`/`bloc`/`Cubit`/`BlocProvider` = 0 · GetX = 0 · MobX = 0 ·
  `hooks_riverpod`/`flutter_hooks` = 0 · código generado = 0 (`riverpod_annotation`, `freezed`,
  `json_serializable`, `equatable` = 0 → modelos JSON **a mano**: `fromJson` ×79, `toJson` ×4).
- **56 providers recuperados** por nombre (`init:*Provider` en el snapshot), ej.:
  `authProvider`, `discoverProvider`, `aiChatProvider`, `chatPresenceProvider`,
  `exchangeRateServiceProvider`, `favoriteCollectionsProvider`, `isBrokerAccountProvider`,
  `googleMapsServiceProvider`… (lista completa: `logs/dart_providers.txt`).
  El sufijo `*ServiceProvider` = provider Riverpod que expone la instancia del servicio
  (inyección de dependencias manual vía Riverpod).

## 3. Red: dos familias REST + Socket.IO (sin GraphQL)

Cliente HTTP principal: **Dio** (`package:dio` 24 archivos, `core/network/dio_client.dart` propio,
header `Authorization: Bearer …`, `application/json`). `package:http` también está (18) —probable
uso puntual/transitivo (ej. servicios de Places)—, pero la arquitectura de red es Dio.
Tiempo real para chat/presencia: **`socket_io_client`** (21 archivos, ruta `/socket.io`).

Las rutas recuperadas muestran **dos convenciones**, compatibles con los **dos backends Azure** del `.env`
(la asignación ruta↔host exacta requiere captura de tráfico o Blutter; se marca como inferencia).
**Corrección (finding 08, captura en vivo):** en el happy-path de cliente solo se observó el host
`cccbr-prod-api.azurewebsites.net`; las familias de rutas conviven posiblemente bajo ese único host.
Los otros hosts Azure de los strings no aparecieron en la sesión (posiblemente flujos de rol broker).

**Familia A — PascalCase (estilo controladores .NET, property-manager):**
`Auth/login|register|social-signin|token refresh`, `PropertyAd/featured|ai-search|smart-search{,/map}|by-broker/|my-ad/|chat/conversations|publication-import|publication-review`,
`PropertyListing/my-properties|get-property/|update-price|update-location|update-photos|update-specs|generate-pdf/…`,
`PropertyAdLikes/my-liked-ads|summary`, `Appointment/create|my`, catálogos `Amenity|Category|LandUse|Mode|Service|PropertyStatus/get-all`

**Familia B — minúsculas (marketplace):**
`auth/login|refresh|send-otp|verify-otp|broker-login|email-signin`, `users/me`, `brokers/me|active|profile|province/count`,
`crm/contacts|deals|deal-stages`, `chats/direct|groups|discover|online/users`, `feed/posts|comments/`,
`notifications/read-all|unread-count`, `brands/mine|public/`, `allies/properties|requests/sent|received|suggestions`,
`broker-website/properties|settings{/public/}`, `opportunities/customer-requests|marketplace/`,
`property-offers/received`, `homogeneous-zones/at|map`, `location/provinces`, `exchange-rate/current`,
`app-version/latest`, `rewards/shares/`

Auth remota adicional: Firebase (`identitytoolkit…signInWithIdp`) + Google Sign-In
(`google_sign_in` 8 archivos) — coherente con `auth/social-signin|social-signup`.

## 4. Persistencia y caché

| Mecanismo | ¿Presente? | Evidencia |
|---|---|---|
| SQLite (sqflite/drift/floor) | **No** | 0 paquetes, 0 `openDatabase` |
| Hive / Isar / ObjectBox / Realm / Sembast | **No** | 0 en todos |
| SharedPreferences | **Sí** | `shared_preferences` 7 archivos de paquete, 50 símbolos (preferencias, `core/utils/preferences.dart`, analytics, borradores) |
| Flutter Secure Storage | **Sí** | 10 archivos de paquete, canal `plugins.it_nomads.com/flutter_secure_storage`; símbolos propios `saveAccessToken`, `saveRefreshToken`, `getAccessToken`, `refreshToken`, claves `id_token`/`refresh_token` → tokens de sesión ahí (vía `core/utils/auth_storage.dart`, inferencia razonable) |
| Archivos temporales (`path_provider`) | **Sí** | PDF/flyers, imágenes compartidas (`getTemporaryDirectory`) |
| Caché HTTP/imágenes dedicada | **No detectada** | `flutter_cache_manager`, `cached_network_image`, `dio_cache` = 0 (el único hit era `audioplayers/audio_cache`); queda la caché en memoria de imágenes de Flutter |

Conclusión: modelo **server-centric** — sin BD local que sincronizar; lo local es sesión
(seguro) + preferencias/borradores (ligero). Offline-first **no** parece el diseño.

## 5. ¿Cuántos strings/clases están «ofuscadas»? (tres capas distintas)

Ojo: son **tres fenómenos diferentes**, no sumables entre sí.

| Capa | Mecanismo | Conteo | Qué significa |
|---|---|---:|---|
| DEX / R8 (Java-Kotlin) | Renombre minificador (`e3.e`, paquetes `p056m`, `G`…) — el `mapping.txt` no viaja en la APK | 2.348 de 4.619 `.java` en paquetes top-level sintéticos/cortos; **2.190** clases renombradas a nombres de 1–2 letras según la anotación `renamed from:` de JADX; 434 con display `C###…` | Es LA ofuscación deliberada. Sin mapping no hay nombre original recuperable: solo se infiere por contexto (ver diccionario) |
| Dart (libapp.so) | Nombres **privados** de la VM: `_metodo@<idLibrería>` | **9.168** ocurrencias `@<dígitos>`; 464 `_MixinApplication…@…`; 781 `init:`; 167 sintéticos `$$` | **No es ofuscación R8**: es como la VM desambigua privados entre librerías. El nombre legible va **antes** del `@` |
| Dart (rutas/strings) | El snapshot conserva strings de debug/rutas | 72.141 líneas `strings`; 194 rutas `package:cccbr_app/…` legibles | Flutter release conserva mucho texto (rutas, mensajes, endpoints): por eso este análisis es posible sin Blutter |

### Diccionario DEX (muestra del método, no lista exhaustiva)

Sin `mapping.txt`, cada clase renombrada se identifica **leyendo** su declaración (superclase,
interfaces, imports, strings). Ejemplo trabajado:

| Nombre DEX original | Display de JADX | Identidad real (inferida) | Confianza / evidencia |
|---|---|---|---|
| `e3.e` | `AbstractActivityC0231e` | `io.flutter.embedding.android.FlutterActivity` | Alta: es la superclase de `MainActivity`; extiende `Activity`, importa `FlutterJNI` y el renderer del engine, implementa el ciclo de vida que FlutterActivity implementa |
| `com.orbitas.cccbr_app.MainActivity` | (se conserva) | `MainActivity` propia | Alta: R8 mantuvo entry-points/reflexión; clase vacía → shell Flutter |
| `com.pairip.…` | (se conserva) | SDK PairIP (licensing) | Alta: paquete intacto (reglas keep del SDK) |

Para las ~2.190 restantes el diccionario honesto es: **original desconocido; rol inferible solo
caso por caso** (features usados, superint). Por eso REA/JADX son útiles acá para navegar *qué hace*,
no para recuperar *cómo se llamaba*.

### Diccionario Dart (sufijos → rol en esta app)

| Sufijo / patrón | Rol | Ejemplo |
|---|---|---|
| `*_screen.dart` (37) | Pantalla (UI) | `login_screen`, `property_detail_screen`, `conversation_screen` |
| `*_tab.dart` (12) | Pestaña dentro de una pantalla | `deals_tab`, `contacts_tab`, `feed/posts` |
| `*_provider(s).dart` (16) + 56 `init:*Provider` | Estado Riverpod / DI | `authProvider`, `exploreResultsProvider` |
| `*_service.dart` (29) | Llamadas de red / lógica de datos | `property_service`, `community_chat_service`, `dio_client` (core) |
| `*_model.dart` (5) / `*_dto.dart` (1) | Modelo JSON (de/serialización manual) | `property_model`, `auth_user`, `role_dto` |
| `*_storage.dart` (3) | Persistencia ligera local | `auth_storage`, `publication_storage`, `analytics_storage` |
| `*_skeleton.dart` (6) | UI de carga (shimmer) | `property_card_skeleton` |
| `*_helper.dart` | Utilidad puntual | `whatsapp`, `property_contact_helper` |

## 6. Lo que esto NO prueba (límites)

- Sin runtime no se puede afirmar la **estrategia de caché en uso** (TTL, revalidación) ni qué
  host atiende cada familia de rutas REST: hace falta captura (mitmproxy/Frida) o Blutter.
- `flutter_secure_storage` presente + símbolos `save*Token` hacen **muy probable** que los tokens
  vivan ahí, pero la asignación exacta storage↔clave es inferencia, no observación directa.
- Los conteos de ofuscación del DEX son la vista de JADX (display names), no el conteo exacto de
  R8: el número autoritativo exigiría parsear el DEX crudo (Androguard) o el `mapping.txt` del build.
