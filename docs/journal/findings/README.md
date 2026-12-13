# docs/journal/findings — diario de inspección CCCBR

Hallazgos documentados a medida que se ejecuta cada paso (con el comando, el porqué y la evidencia).

| # | Nota | Qué cubre |
|---|---|---|
| 00 | `00-entorno-toolchain.md` | Toolchain instalado (REA 7.1.0, Node 24.24.0, JDK 17, JADX 1.5.7, Apktool 3.0.3), env vars y diagnóstico ADB inicial |
| 01 | `01-cccbr-flutter-pairip.md` | Inspección completa: firma, manifiesto, permisos, `.env` embebido, endpoints Azure/Vercel, 194 archivos Dart, PairIP/R8 |
| 02 | `02-paso-a-paso-adb-pm-path.md` | Paso a paso explicado: secuencia USB→WiFi→instalación→extracción y qué es `adb shell pm path` |
| 03 | `03-es-flutter-blutter.md` | Evidencia de que es Flutter (8 señales), qué vio REA/JADX vs. qué vive en `libapp.so`, y qué haría Blutter |
| 04 | `04-arquitectura-diccionario.md` | Arquitectura (feature-first, no Clean/Hexagonal), Riverpod, REST×2+Socket.IO sin GraphQL, sin SQLite (SharedPreferences+Secure Storage), conteos de ofuscación R8/Dart y diccionario de estructura |
| 05 | `05-socketio-cli.md` | Socket.IO v4 (adapter, client-testing, emit/listen/broadcast) y CLI cliente desde la PC en `labs/socketio-lab/` — cuándo hace falta el celular y cuándo no |
| 06 | `06-frida-dinamico-preflight.md` | Frida en el HONOR: frida-server enumera pero attach/spawn denegados sin root (también en demo debuggable); caminos viables sin root (gadget, emulador, captura gnirehtet) |

Evidencia cruda (JSON de REA, logs, strings): `evidence/`, `logs/`, `work/` en la raíz del repo de práctica.
