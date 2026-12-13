# 02 — Paso a paso: qué ejecuté, por qué, y qué es `adb shell pm path`

## La secuencia completa (en orden)

| # | Comando | ¿Para qué? | Resultado que guiaba el siguiente paso |
|---|---|---|---|
| 1 | `lsusb` + `lsusb -v -d 339b:107d` | ¿El sistema ve el teléfono por USB a bajo nivel, antes de culpar a adb? | Sí: HONOR LGN-LX2, pero solo interfaces MTP + Mass Storage → **depulación USB apagada** |
| 2 | `adb devices -l` | ¿adb (host) ve algún dispositivo en modo `device`? | Vacío → confirmar diagnóstico 1; tras habilitar depuración USB en el teléfono → `ACAL…1016 device` |
| 3 | `adb shell pm list packages` (+ `grep orbitas`) | Inventario: ¿qué apps hay instaladas? ¿está CCCBR? | 480 paquetes, **ninguna `orbitas`** → no se puede extraer nada todavía |
| 4 | `adb tcpip 5555` + `adb shell ip -f inet addr show wlan0` + `adb connect 192.168.1.86:5555` | Habilitar adb por WiFi (el modo se activa por USB) y probar el transporte de red | `connected to 192.168.1.86:5555`, shell por WiFi responde |
| 5 | `adb shell am start … play.google.com/store/apps/details?id=com.orbitas.cccbr_app` | Abrir Play en el teléfono para instalar la app objetivo | Usuario toca Instalar |
| 6 | **`adb shell pm path com.orbitas.cccbr_app`** | **Localizar en disco LOS archivos de la app instalada** (ver abajo) | 1ª vez: vacío (no instalada) · 2ª vez: **4 rutas** (base + 3 splits) |
| 7 | `adb -s 192.168.1.86:5555 pull <ruta> <destino>` (×4) | Traer cada APK al host por WiFi | `work/apk/*.apk` (59 MB en total) |
| 8 | `sha256sum` + `file` + `unzip -l` | Identidad e inventario sin analizar: ¿qué trae cada APK? | base 7,2 MB; split arm64 52 MB con `libapp.so`/`libflutter.so`/Mapbox → **Flutter** |
| 9 | REA/JADX/Apktool (pasos 01) | Análisis estático: firma, manifiesto, clases, recursos, strings Dart | Ver `01-cccbr-flutter-pairip.md` |

## ¿Qué es `adb shell pm path <paquete>`?

Desarmado por partes:

- **`adb`** — herramienta del host (PC) que habla con `adbd`, el demonio de depuración **del teléfono**.
- **`shell`** — le pide a `adbd` que ejecute el comando **adentro del teléfono**, no en la PC.
  Todo lo que sigue a `shell` corre en Android, como el usuario `shell`.
- **`pm`** — CLI del **PackageManagerService** de Android: la autoridad del sistema sobre
  paquetes instalados (instalar, listar, consultar rutas, permisos…). Es el equivalente a
  preguntarle a Android, no a mirar archivos a ciegas.
- **`path <paquete>`** — imprime, una por línea con prefijo `package:`, la **ruta en disco de cada
  APK que compone el paquete instalado** en `/data/app/…`.

### ¿Para qué lo usé concretamente? Tres usos distintos

1. **Test de existencia** — si la salida es **vacía**, el paquete **no está instalado**.
   Lo corrí antes de instalar (vacío, dos veces: por USB y por WiFi) y después (4 líneas).
   Es la forma puntual y barata de responder «¿está?» sin listar los 480 paquetes.
   *(Contraste: `pm list packages` enumera todo; `pm path` consulta uno solo.)*
2. **Descubrir la composición en splits** — Android/Play entrega un *bundle* (AAB) como
   **varios APK**: el `base.apk` + splits de configuración según el dispositivo
   (`split_config.arm64_v8a`, `split_config.es`, `split_config.xhdpi`).
   Sin este paso no sabrías que existe el split arm64… que pesa 52 MB y contiene
   `libapp.so`/`libflutter.so`/Mapbox, o sea **donde vive la app real (Flutter)**.
   Analizar solo el base habría dado una imagen incompleta y engañosa.
3. **Obtener rutas exactas para `pull`** — Android guarda cada instalación en un directorio
   con nombres aleatorios generados al instalar, imposibles de adivinar:
   `/data/app/~~2t0gN1CAtV4DsDJfFZPdfg==/com.orbitas.cccbr_app-z2WWCsotx8erzkYDV10UFw==/base.apk`.
   `pm path` es la fuente oficial de esas rutas; con ellas, `adb pull <ruta> destino` copia
   el archivo al host. Sin `pm path`, el `pull` no tiene qué pedir.

### Lo que `pm path` NO hace

- No copia nada (para eso está `adb pull`), no analiza código, no verifica firma.
- No dice versión/permisos (eso sería `pm list packages -f`, `dumpsys package`,
  o en nuestro caso REA `inspect-android-package` sobre el archivo ya extraído).
- Si el paquete no existe, no da error: sale vacío. Por eso siempre hay que interpretar
  la salida vacía como «no instalado», no como «falló adb» (adb ya se probó en el paso 2/4).

## Salida real (2026-12-13, repetida para esta nota)

```
$ adb -s 192.168.1.86:5555 shell pm path com.orbitas.cccbr_app
package:/data/app/~~2t0gN1CAtV4DsDJfFZPdfg==/com.orbitas.cccbr_app-z2WWCsotx8erzkYDV10UFw==/base.apk
package:/data/app/~~2t0gN1CAtV4DsDJfFZPdfg==/com.orbitas.cccbr_app-z2WWCsotx8erzkYDV10UFw==/split_config.arm64_v8a.apk
package:/data/app/~~2t0gN1CAtV4DsDJfFZPdfg==/com.orbitas.cccbr_app-z2WWCsotx8erzkYDV10UFw==/split_config.es.apk
package:/data/app/~~2t0gN1CAtV4DsDJfFZPdfg==/com.orbitas.cccbr_app-z2WWCsotx8erzkYDV10UFw==/split_config.xhdpi.apk
```

Regla práctica que queda: **`pm list` para inventariar → `pm path` para localizar → `pull` para extraer.**
