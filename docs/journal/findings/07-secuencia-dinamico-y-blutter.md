# 07 — Secuencia de acciones sobre `com.orbitas.cccbr_app`

> Alcance: **solo** `com.orbitas.cccbr_app`. Orden acordado: (1) Frida/dinámico para
> confirmar ruta↔host en vivo, (2) Blutter para pasar de nombres a funciones reales.
> Cada fase termina en una puerta de decisión: no se avanza sin revisar la evidencia.

## Fase 1 — Dinámico no invasivo: hosts en vivo (gnirehtet + tshark)

Sin root, sin tocar la APK firmada. La PC enruta el tráfico del teléfono (VPN de gnirehtet)
y se captura la salida TLS desde la PC: SNI (`ssl.handshake.extensions_server_name`), DNS y destino IP:puerto.

1. Descargar gnirehtet (binario Linux) y verificar checksum/origen.
2. `gnirehtet install` — instala su app auxiliar de túnel (infraestructura de red, no es objeto de debug).
3. Iniciar captura en la PC: `tshark -i <iface> -f "tcp port 443 or udp port 53" -w work/capture1.pcap`.
4. `gnirehtet run` → el usuario acepta el diálogo VPN en el teléfono.
5. Acciones guiadas **solo en CCCBR**, con timestamp por acción anotado en el diario:
   arranque en frío (home/destacadas) → Explorar/mapa → detalle de propiedad → pantalla de login (sin credenciales).
6. Detener captura y analizar: `tshark -r capture1.pcap -T fields -e ssl.handshake.extensions_server_name …`
   → tabla **acción → host** en vivo (esperado: los 2 Azure + Firebase/Google APIs).

**Qué confirma:** qué host atiende cada pantalla (asignación a nivel host, en vivo).
**Qué no:** las rutas exactas (viajan cifradas en TLS) → se necesita la Fase 2.

## Fase 2 — Frida Gadget: ruta completa + host en texto claro

El frida-server clásico está bloqueado sin root (finding 06). El gadget es la misma Frida
pero cargada *por* la app: no necesita ptrace. Decisiones destructivas (desinstalar la original)
con OK explícito del usuario en el paso 2.3.

1. **Estático previo (CCCBR):** leer en el JADX ya generado el flujo PairIP
   (`com.pairip.application.Application`, `licensecheck/*`) para diseñar el bypass exacto.
2. **Descargar** `frida-gadget-17.31.1-android-arm64.so` + escribir su config
   (`listen` en 127.0.0.1:27042) y el script inicial (bypass PairIP + hooks TLS).
3. **Reempaquetar los splits de CCCBR:**
   - apktool decode completo de `base.apk`; parchear `MainActivity.smali` para `System.loadLibrary("frida-gadget")`.
   - Inyectar `lib/arm64-v8a/libfrida-gadget.so` en el split arm64.
   - Rebuild con apktool; firmar **los 4 APK con la misma clave** (apksigner, build-tools).
   - **Puerta:** usuario acepta desinstalar la CCCBR original → `adb install-multiple` de los 4 firmados.
4. **Conectar Frida al gadget:** `adb forward tcp:27042` + `frida -H 127.0.0.1:27042 -n com.orbitas.cccbr_app`.
5. **Enumerar** módulos/exports de `libflutter.so` (`SSL_write`, `SSL_read`, BoringSSL).
   Si PairIP muestra su `LicenseActivity`, aplicar el hook de bypass diseñado en el paso 1.
   (Si los símbolos TLS estuvieran strippeados, se resuelve por patrón de bytes/offset de la versión detectada en Fase 3.)
6. **Hooks TLS:** `Interceptor.attach` en `SSL_write`/`SSL_read` → imprimir request/response en claro.
7. **Repetir las mismas acciones de la Fase 1** dentro de CCCBR; por cada una se capturan
   líneas tipo `GET /PropertyAd/featured …` + header `Host:` → **tabla definitiva ruta↔host**
   (familias PascalCase y minúsculas de `libapp.so` quedan asignadas a su Azure).
8. En el mismo plaintext se observa el handshake Socket.IO (`GET /socket.io/?EIO=4…`, namespace/auth).
9. **Teardown:** desinstalar el build gadget y reinstalar CCCBR original desde Play.

## Fase 3 — Blutter: de nombres a funciones Dart reales

1. Clonar `worawit/blutter`; verificar requisitos (python, cmake, ninja, compilador).
2. Ejecutar sobre lo ya extraído:
   `blutter.py work/apk/extracted/arm64/lib/arm64-v8a/libapp.so …/libflutter.so work/blutter_out`
3. Confirmar la versión de Flutter/Dart detectada por hash de snapshot y la salida
   (ensamblador anotado + *object pool*: clases/funciones/strings).
4. Cruzar con evidencia previa: qué servicio (`dio_client`, `chat_service`, `community_chat_service`…)
   emite cada ruta/entorno confirmado en Fase 2, y nombres reales de eventos Socket.IO.
5. Documentar el grafo de llamadas resultante en un nuevo finding.

## Fase 4 (opcional, solo con cuenta propia)

Con namespace/eventos conocidos (Fases 2–3) y **token de una cuenta legítima del propio usuario**,
replayar el chat como segundo cliente con `labs/socketio-lab/client.mjs` contra el endpoint real.
Sin credenciales propias: no se prueba contra producción.

## Puertas de decisión entre fases

- Tras Fase 1: ¿alcanza confirmar hosts, o se necesita ruta exacta? → Fase 2.
- Tras Fase 2: ¿símbolos TLS visibles? si no, adelantar detección de versión (Fase 3.2) y volver.
- Tras Fase 3: ¿se documenta y cierra, o Fase 4 con cuenta propia?
