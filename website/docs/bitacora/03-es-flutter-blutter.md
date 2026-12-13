# 03 — ¿Es Flutter? Evidencia y qué haría Blutter

## Respuesta corta

**Sí: es 100% Flutter (Dart AOT en release).** No es una app nativa Kotlin/Java con
algunas librerías sueltas. El código de negocio no está en el DEX.

## Cadena de evidencia (cada señal, dónde se observó)

| # | Señal | Dónde se vio | Por qué es concluyente |
|---|---|---|---|
| 1 | `lib/arm64-v8a/libflutter.so` (11,8 MB) + `libapp.so` (15,0 MB) | `unzip -l split_config.arm64_v8a.apk` | `libflutter` es el **engine** de Flutter; `libapp.so` es el nombre canónico del **snapshot AOT Dart** = el código compilado de la app |
| 2 | `assets/flutter_assets/` (AssetManifest.bin, FontManifest.json, NOTICES.Z, `shaders/*.frag`, MaterialIcons) | `unzip -l base.apk` | Ruta y formato propios del empaquetado de assets de Flutter; `.frag` son shaders Impeller |
| 3 | `flutterEmbedding=2` + `io.flutter.embedding.android.NormalTheme` | `AndroidManifest.xml` (Apktool) | Metadata que el plugin de Gradle de Flutter escribe siempre; embedding v2 = engine actual |
| 4 | `MainActivity extends FlutterActivity` (ofuscada por R8 como `AbstractActivityC0231e`, vacía salvo `<init>`) | REA `inspect-android-class` + JADX | La única Activity propia es el contenedor del engine; la UI no es Views/Compose, la dibuja Flutter (`Canvas`/Impeller) |
| 5 | Providers de plugins Flutter | Manifiesto: `io.flutter.plugins.imagepicker…`, `dev.fluttercommunity.plus.share…` (share_plus), `io.flutter.plugins.urllauncher…` | Son los wrappers Android de plugins Dart publicados en pub.dev |
| 6 | `194× package:cccbr_app/…dart` + `package:cccbr_app/main.dart` | `strings libapp.so` | Son las rutas fuente Dart/Dart compiladas dentro del snapshot; 194 archivos propios (auth, broker, chat, publication…) |
| 7 | `dev.flutter.pigeon.google_maps_flutter_android.*` | `strings libapp.so` | Canales Pigeon (codegen Dart↔Kotlin) del plugin google_maps_flutter: Dart llama al SDK nativo por estos canales |
| 8 | `libdartjni.so` + `NativeAssetsManifest.json` | split arm64 / assets | Puentes `dart:ffi`↔JNI usados por paquetes como Mapbox |

Contra-prueba: si fuera nativa Kotlin, el DEX de 5,2 MB contendría la lógica y **no existirían**
`libflutter.so`/`libapp.so`/`flutter_assets` ni rutas `package:…/*.dart`. Ningún framework Android
convencional (Compose, Views, React Native —que usa Hermes JS—, Xamarin/MAUI —que usa Mono/`.dll`—)
produce este conjunto. Es la huella de Flutter.

## Qué parte vio REA/JADX y qué no

- **DEX (4.620 clases)**: embedding de Flutter + plugins Android (geolocator, url_launcher,
  image_picker, share_plus, google_maps_flutter, Mapbox Java) + AndroidX + **PairIP**.
  Todo eso es la "cáscara" que aloja al engine.
- **`libapp.so`**: el programa Dart compilado Ahead-Of-Time a **código máquina ARM64**.
  JADX/REA no lo decompilan: para ellos es un ELF opaco (REA solo lo inventarió).
  De ahí solo extrajimos `strings` (nombres de archivos, URLs, claves `.env`).

## ¿Qué es Blutter y qué haríamos con él?

**Blutter** (worawit/blutter, en la lista awesome → *Language runtimes and packagers*):
herramienta para analizar `libapp.so` de Flutter **recientes en ARM64**. En resumen:

1. Lee `libapp.so` + `libflutter.so`, identifica la **versión exacta de Flutter/Dart**
   por el hash del snapshot (por eso necesita ambas `.so`).
2. Descarga/compila el soporte de esa VM de Dart y vuelca el *object pool*:
   clases, funciones, strings y constantes del snapshot (mucho más estructurado que `strings` pelado).
3. Produce **desensamblado anotado** (ARM64 con nombres/símbolos) + plantillas Frida
   para instrumentar funciones concretas en runtime.

Límites honestos: el *build* de Blutter compila tooling nativo para la versión detectada
(puede tardar y requerir cmake/ninja/clones); la salida es ensamblador anotado, no «el
código Dart original» legible como fuente. Aun así es **el** camino estándar post-strings.

Alternativas del mismo ecosistema (awesome): **reFlutter** (instrumentar el engine en
runtime para volcar clases) y **r2flutter** (plugin rizin/radare2 sobre el snapshot).
Para una primera pasada alcanza y sobra lo ya hecho con `strings`.

## Próximo paso propuesto

```sh
python3 blutter.py work/apk/extracted/arm64/lib/arm64-v8a/libapp.so \
                    work/apk/extracted/arm64/lib/arm64-v8a/libflutter.so \
                    work/blutter_out
```

— primero clonar Blutter y verificar qué versión de Flutter detecta automáticamente
antes de compilar nada.
