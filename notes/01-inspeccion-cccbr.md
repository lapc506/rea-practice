# 01 — Inspección de CCCBR (`com.orbitas.cccbr_app`) con REA + JADX + Apktool

> Análisis **estático** de una APK pública de Play Store, extraída del teléfono del usuario vía ADB
> (USB-C + WiFi `192.168.1.168.1.86:5555`). Sin ejecución del código de la app.
> Claves encontradas en la APK: se reportan **nombre/longitud/prefijo**, nunca el valor completo.

## Resumen ejecutivo

**CCCBR 1.1.4 (code 34)** — app oficial de la Cámara Costarricense de Corredores de Bienes Raíces
(Orbitas Software Development). Es una app **Flutter** (Dart AOT en `libapp.so`) con mapas Mapbox +
Google Maps, autenticación Firebase/Google, y **protección PairIP** de Google Play.
La lógica de negocio **no está en el DEX**: está en el snapshot Dart de `libapp.so` (split arm64, 52 MB).
Del snapshot se recuperaron **194 archivos Dart** (`package:cccbr_app/...`) por strings.

Backends públicos embebidos en el cliente:
- `cccbr-marketplace-*.azurewebsites.net` (Canada Central) — marketplace
- `cccbrpropertymanager-*.azurewebsites.net/broker/` (US Central) — property manager / brokers
- `marketplace.camara.cr` — web de clasificados
- `cccbr-property-manager.vercel.app/asociados/` — portal de asociados
- Firebase Auth (`identitytoolkit.googleapis.com/...signInWithIdp`), Google Places/Geocode, Nominatim (OSM), WhatsApp (`wa.me`)

## 1. Identidad, firma y archivos

| Campo | Valor |
|---|---|
| package | `com.orbitas.cccbr_app` |
| versionName / versionCode | `1.1.4` / `34` |
| minSdk / targetSdk / compileSdk | 24 / 36 / 36 |
| base.apk | 7.466.007 B — sha256 `72525196e79513b6593f127fbf678417e8db70040033697d3763d56587f6a2ac` |
| split arm64 | 53.937.014 B — sha256 `a4df357e732ef6c5e11d52ca08aca4ca78b65af3b3339a48391b7c3d75b62ba2` |
| split es / xhdpi | 29.081 B / 190.594 B |
| Firma (REA `inspect-apk-signature`) | v1 ausente, **v2+v3 presentes**, digest sha512 `matches_apk: true`; firmante de distribución Play (`O=Google Inc.`, `CN=Android`, sha256 `bb2633a9…e3791`) |
| Protección | **PairIP**: `com.pairip.application.Application` + `com.pairip.licensecheck.LicenseActivity`, permiso `CHECK_LICENSE`, sello Play `STAMP_TYPE_DISTRIBUTION_APK` |
| Ofuscación | R8: clases DEX renombradas a paquetes de 1 letra (`A`, `B0`, …); `MainActivity extends AbstractActivityC0231e` (FlutterActivity ofuscada) |

Nativo (split `arm64_v8a`): `libapp.so` 15,0 MB (Dart AOT), `libflutter.so` 11,8 MB,
`libmapbox-maps.so` 18,7 MB, `libmapbox-common.so` 7,0 MB (Mapbox **11.31.1** / common 24.31.1),
`libdartjni.so`, `libc++_shared.so`. Gradle plugin 8.11.1 (`app-metadata.properties`).

## 2. Herramientas REA usadas (lección: morluto/rea)

REA 7.1.0 vía `npx rea-agents@latest`, Node 24.24.0 (nvm), JDK 17, JAR pineado
`jadx-headless-mcp-0.8.0-all.jar` (sha256 verificado contra `JadxRelease.ts` de REA).

```sh
export PATH="$PWD/tools/bin:$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export REA_JADX_MCP_JAR="$HOME/.local/share/rea/android/jadx-headless-mcp-0.8.0-all.jar"
export REA_APKTOOL_COMMAND="$PWD/tools/bin/apktool"   # Apktool 3.0.3

npx -y rea-agents@latest doctor --provider jadx --json              # healthy:true
npx -y rea-agents@latest inspect-apk-signature work/apk/base.apk --json
npx -y rea-agents@latest inspect-artifact work/apk/base.apk --json  # inventario ZIP (971 entradas)
npx -y rea-agents@latest inspect-android-package work/apk/base.apk \
  --detail summary --evidence_output evidence/rea_android_package_full.json --json
npx -y rea-agents@latest search-android-classes work/apk/base.apk MainActivity --json
npx -y rea-agents@latest inspect-android-class work/apk/base.apk com.orbitas.cccbr_app.MainActivity --json
npx -y rea-agents@latest inspect-apktool-client --json              # apktool 3.0.3 OK
```

Resultados REA clave: **4.620 clases, 343 recursos, 17 componentes** declarados
(7 activities, 4 services, 3 receivers, 3 providers; `exported=true` en 3).
`MainActivity`: solo constructor `<init>()V` → shell Flutter, sin lógica propia.
Evidencia completa en `evidence/` (JSON por operación, con sha256 del target y del motor).

Contraste clásico (sección «Android and managed code» de awesome-reverse-engineering):
- **JADX 1.5.7** standalone → `work/jadx_base/sources/` (19 errores de decompilación, esperables con R8+PairIP)
- **Apktool 3.0.3** (`-d --no-src`) → `work/apktool_base/AndroidManifest.xml`, `res/`, `assets/`
  (warnings de referencias no resueltas: se decodificó solo `base.apk`, sin los splits)

RE​A sobre `base.apk` **no** incorpora splits (así lo documenta su guía Android):
el código Java/Kotlin analizado es solo la cáscara; lo nativo/Dart quedó fuera.

## 3. Manifiesto y permisos

Permisos (10): `INTERNET`, `ACCESS_FINE/COARSE_LOCATION`, `RECORD_AUDIO`,
`ACCESS_NETWORK_STATE`, `ACCESS_WIFI_STATE`, `USE_BIOMETRIC`/`USE_FINGERPRINT`,
`DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` (firma propia), `CHECK_LICENSE` (PairIP/Play).

- Launcher: `com.orbitas.cccbr_app.MainActivity` (`exported=true`, `singleTop`, tema Flutter `LaunchTheme`)
- Foreground service de ubicación: `GeolocatorLocationService` (`foregroundServiceType=location`)
- Providers no exportados: Flutter image picker, share_plus, AndroidX Startup (incluye inicializadores Mapbox)
- `queries`: VIEW http/https/tel/mailto/whatsapp, GET_CONTENT, paquete Google Maps, PROCESS_TEXT (url_launcher/share)
- API key de Google Maps/Geo en meta-data `com.google.android.geo.API_KEY` (valor redactado; clave de cliente
  que debe estar restringida por paquete+SHA-256 en Google Cloud)
- Sin `android:debuggable` explícito (release), sin `usesCleartextTraffic` explícito; `extractNativeLibs=false`
- `requiredSplitTypes="base__abi,base__density"` + `splits.required=true` → bundle AAB servido por Play

## 4. `.env` embebido en assets (hallazgo de higiene)

`assets/flutter_assets/.env` (625 B) trae configuración de cliente horneada en la APK.
Nombres (valores redactados): `MAPBOX_ACCESS_TOKEN` (`pk.`…, público por diseño, 93 chars),
`API_BASE_URL`, `API_DEBUG_URL`, `API_DEBUG=false`, `GOOGLE_MAPS_API_KEY` (`AIza…`, 39),
`WEB_ROOT_URL`, `CLASIFICADOS_URL`, `GOOGLE_IOS_CLIENT_ID`, `FIREBASE_API_KEY`, `GOOGLE_SERVER_CLIENT_ID`.

Lectura: normal en Flutter (Firebase/Mapbox keys son de cliente y deben acotarse por
restricciones), pero merece revisión: **existe una URL de debug compilada en producción**
(`API_DEBUG_URL`) y las claves solo son seguras si sus restricciones (Maps: app+SHA; Mapbox: URL/app;
Firebase: package) están efectivamente aplicadas en consola.

## 5. Estructura Dart recuperada de `libapp.so` (194 archivos)

Features (`package:cccbr_app/features/...`): `auth` (login/register/Google sign-in, roles),
`broker` (CRM clientes/citas/deals, comunidad+chat grupal, portfolio, editor de propiedades,
zonas homogéneas en mapa), `chat`, `main` (discover estilo swipe, explore con **búsqueda IA** y
mapa de propiedades, home, perfil/favoritos), `publication` (editor, flyer/PDF, import, recompensas),
`offers`, `notifications`, `brands`, `app_version` (gate de actualización obligatoria).
Core: `dio_client` (red), `auth_storage`, `google_maps_service`, `property_pdf_service`,
`user_location_service`, `whatsapp`, `analytics`. Lista completa: `logs/dart_files.txt`;
strings crudos: `work/apk/libapp_strings.txt` (72.141 líneas); URLs: `logs/libapp_urls.txt`.

## 6. Limitaciones y próximos pasos (según la lista awesome)

1. **Flutter/Dart**: correr **Blutter** (o reFlutter/r2flutter) sobre `libapp.so`+`libflutter.so`
   para desensamblar el snapshot AOT — REA/JADX no decompilan Dart. *(Language runtimes)*
2. **Dinámico**: Frida + objection/Medusa por el ADB WiFi ya probado; hooking de Dio/SSL pinning
   y captura con mitmproxy hacia los dos backends Azure. *(Dynamic instrumentation + OWASP MASTG)*
3. **Automatizado**: MobSF sobre el set base+splits para reporte de superficie (permisos, trackers, secretos).
4. No se verificó comportamiento en runtime ni se probaron endpoints: todo lo anterior es estático.
