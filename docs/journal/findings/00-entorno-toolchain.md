# 00 — Entorno + diagnóstico ADB (HONOR LGN-LX2)

## Toolchain instalado en este repo
- Node REA: v24.24.0 vía nvm (`~/.nvm/versions/node/v24.24.0/bin`) — REA 7.1.0 exige 24.x >=24.22.1
- REA: `npx -y rea-agents@latest` → 7.1.0 ; `doctor --provider jadx` → healthy:true
- JDK: OpenJDK 17.0.21 (`/usr/lib/jvm/java-17-openjdk-amd64`, con `jdk.compiler`)
- jadx-headless-mcp 0.8.0 (el JAR pineado por REA): `~/.local/share/rea/android/jadx-headless-mcp-0.8.0-all.jar`
  sha256 `4b9a01c23845c123c217840182d2b5f2c26a7ca20dec3d08810b310fc80a2372` OK
- JADX standalone 1.5.7: `tools/jadx-dist/`, wrapper `tools/bin/jadx`
- Apktool 3.0.3: `tools/apktool_3.0.3.jar`, wrapper `tools/bin/apktool` (verificado por REA, sin CVE-2024-21633)
- adb 36.0.0 (`/usr/lib/android-sdk/platform-tools/adb`), `ps` procps-ng 4.0.4 OK

## Env para REA Android
```sh
export PATH="$PWD/tools/bin:$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export REA_JADX_MCP_JAR="$HOME/.local/share/rea/android/jadx-headless-mcp-0.8.0-all.jar"
export REA_APKTOOL_COMMAND="$PWD/tools/bin/apktool"
```

## App objetivo
- Play: CCCBR — Orbitas Software Development — `com.orbitas.cccbr_app`
- 50+ descargas, House & Home, actualizada 9-dic-2026, soporte info@camara.cr
- Mirrors probados sin éxito: APKMirror (no listada), APKPure (captcha), APKCombo (403), Uptodown (404)
- Ruta elegida: pull directo del teléfono vía adb (USB, luego WiFi)

## Diagnóstico ADB USB — 2026-12-13
- `lsusb`: `339b:107d HONOR LGN-LX2` en Bus 003 Device 016 → cable/datos USB OK
- `lsusb -v -d 339b:107d`: solo 2 interfaces: MTP + Mass Storage. Sin interfaz ADB.
- `adb devices -l`: vacío (tras kill/start server)
- Conclusión: **Depuración USB está apagada** (o no autorizada) en el teléfono.

## Pendiente en el teléfono (usuario)
1. Desbloquear el HONOR con cable conectado.
2. Ajustes → Sistema → Opciones de desarrollador → Depuración USB: ON
   (si no aparece: Ajustes → Acerca del teléfono → tocar 7× "Número de compilación")
3. Notificación USB → Transferencia de archivos (no "Solo carga").
4. Aceptar cartel "Permitir depuración USB" (tildar "Siempre permitir desde esta computadora").

## Plan WiFi (recién funcione USB)
```sh
adb devices -l                      # debe listar el HONOR en modo device
adb shell pm path com.orbitas.cccbr_app
adb tcpip 5555                      # adbd escucha en red (vía USB)
adb shell ip -f inet addr show wlan0   # IP del teléfono en WiFi
adb connect <IP>:5555               # probar sin cable
adb -s <IP>:5555 shell pm path com.orbitas.cccbr_app
```

## Resultado 2026-12-13 (USB + WiFi OK)
- USB: `ACAL…1016 device usb:3-1 product:LGN-LX2NFC model:LGN_LX2` — Android 15 / SDK 35
- `adb tcpip 5555` → "restarting in TCP mode port: 5555"
- wlan0: `192.168.1.86/24`
- `adb connect 192.168.1.86:5555` → connected; `adb -s 192-old:5555 shell getprop` OK por WiFi
- **`com.orbitas.cccbr_app` NO instalada** en este teléfono (pm list: 480 paquetes, sin orbitas)
- Abrí Play Store en el teléfono vía intent para instalarla; tras instalar: `pm path` + `adb pull`
