# 06 — Frida dinámico: preflight en el HONOR y el bloqueo sin root

> Objetivo de esta etapa: confirmar **en vivo** la asignación ruta↔host
> (qué host atiende cada familia de rutas REST recuperadas de `libapp.so`).
> Orden decidido: Frida primero, Blutter después.
>
> **Alcance (corrección del usuario, 2026-12-13):** en este experimento solo se
> debuggea/instrumenta `com.orbitas.cccbr_app`. Prohibido mencionar o tocar
> cualquier otra app; el registro fue depurado en consecuencia.

## Paso a paso ejecutado

| # | Paso (comando) | Por qué | Resultado |
|---|---|---|---|
| 1 | `adb shell id`, `su -c id`, `getprop ro.debuggable/ro.build.type` | ¿El teléfono permite inyectar con frida-server clásico? | uid `shell(2000)`, **`su: inaccessible or not found` (sin root)**, `ro.debuggable=0`, build `user` |
| 2 | `dumpsys package com.orbitas.cccbr_app` | ¿La app es debuggable? | `pkgFlags=[HAS_CODE ALLOW_CLEAR_USER_DATA ALLOW_BACKUP]` — **sin DEBUGGABLE**, release típica |
| 3 | `pip install frida-tools` en venv (`work/frida-venv`) | Host: cliente frida | frida **17.31.1** OK sobre Python 3.14 |
| 4 | Descargar `frida-server-17.31.1-android-arm64.xz`, push a `/data/local/tmp/` | Server para el dispositivo (arm64-v8a confirmado) | Copiado y ejecutable (85 MB) |
| 5 | `/data/local/tmp/frida-server &` como usuario shell | ¿Arranca sin root? | **Sí corre** (pid propio, warning menor de SELinux) |
| 6 | `frida-ps -D 192.168.1.86:5555` y `-ai` | ¿Enumera procesos/apps vía WiFi? | **Sí**: lista procesos y `29960 CCCBR com.orbitas.cccbr_app` |
| 7 | `frida -D … -p 29960 -e "console.log(Java.available)"` | La prueba: attach a CCCBR | ❌ `Failed to attach: unable to access process with pid 29960` |
| 8 | `frida -D … -f com.orbitas.cccbr_app` (spawn) | Alternativa: nacer instrumentada | ❌ `Failed to spawn: unexpectedly timed out while waiting for app to launch` |
| 9 | Control: lanzar la demo **debuggable** `app-de-control-debuggable` y attach (pid 10988) | ¿El bloqueo es de CCCBR o es general? | ❌ También `unable to access process` → sin root, el frida-server como `shell` no puede ptracear apps de otro uid **en este equipo**, ni siquiera debuggable. Nota: este paso abrió la demo en la pantalla del teléfono (solo se lanzó su launcher, sin tocar datos) — no confundir con CCCBR, abierta en el paso 7 (`29960 CCCBR com.orbitas.cccbr_app` en `frida-ps -ai`) |
| 10 | `pkill frida-server` | Limpieza | Server detenido, teléfono en estado normal |

Logs: `logs/frida_*.txt`, `logs/cccbr_dumpsys.txt`.

## Conclusión técnica

El camino clásico `frida-server` (host inyecta en el proceso) necesita **root** (o un
emulador con `adb root`) para elevar privilegios sobre procesos de terceros. Este HONOR
no tiene root (`su` inexistente) y HONOR ya no ofrece desbloqueo de bootloader, así que
**la inyección externa está descartada en este teléfono**. No es un problema de Frida:
el server enumera perfecto; lo que Android niega es el ptrace cross-uid.

## Caminos Frida/dinámicos viables sin root (ordenados)

| Camino | Idea | Obstáculos en CCCBR | Qué daría |
|---|---|---|---|
| **A. Frida Gadget (reempaquetado)** | Cargar `libfrida-gadget.so` *dentro* de la app (lo carga el proceso mismo → no necesita ptrace), firmar todo con la misma clave y reinstalar | Instalar splits re-firmados (hay que desinstalar la original — recién instalada, pérdida menor); **PairIP** puede bloquear por firma alterada (habría que hookear `com.pairip.*` con el script del gadget, que corre temprano); claves Google Maps/Mapbox atadas al SHA-256 original fallarían (Maps en blanco, sign-in Google roto) pero las llamadas Dart a los Azure probablemente seguirían | ✅ EL Frida viable acá: hookear `SSL_write/SSL_read` de BoringSSL en `libflutter.so` → plaintext TLS → **ruta + host + headers reales, en vivo** |
| B. Emulador rooted | AVD con `adb root` + frida-server como root | El host es x86_64 y la app solo trajo split **arm64** (habría que conseguir el split x86_64/arm64-translated; emulador arm64 en x86 = lentísimo); PairIP/Play licensing dudoso sin Play Store | Frida clásico + entorno desechable |
| C. Captura de red sin inyección (gnirehtet + tshark) | La PC enruta el tráfico del teléfono vía VPN (sin root) y captura los TLS salientes desde la PC: SNI, DNS, IP:puerto destino | No descifra paths (TLS); hay que aceptar un diálogo VPN en el teléfono | Parcial: **host por acción en vivo** (al abrir inicio/explorar/login, ¿a qué Azure conecta?) — combinado con la lista de rutas de `libapp.so`, confirma la asignación ruta↔host a nivel host |
| D. Root al teléfono | — | HONOR sin programa de desbloqueo de bootloader | Descartado |

## Decisión propuesta (siguiente paso)

**Camino A (gadget)** es el que cumple lo pedido («Frida para confirmar ruta↔host»):
script inicial del gadget = bypass defensivo de PairIP si aparece + hooks `SSL_write/SSL_read`
en `libflutter.so`. Requiere tu OK explícito porque **desinstala la CCCBR original**
(se reinstala la versión gadget; al terminar se puede volver a Play).
Camino C es más rápido y no destructivo, pero solo confirma hosts, no paths.

Pendiente de decisión del usuario. Blutter queda para después, como se acordó.
