# 05 — Socket.IO v4: conceptos (adapter, testing, emit, listen, broadcast) y CLI desde la PC

Fuentes oficiales leídas: `socket.io/docs/v4/{adapter, client-testing, emitting-events,
listening-to-events, broadcasting-events}` + verificación de API vía Context7 (`/websites/socket_io`).
Lab construido: `labs/socketio-lab/` (servidor + CLI cliente + tests). **Todo local; no se tocó producción.**

## Los 5 conceptos, en criollo

1. **Emitting** — `socket.emit(evento, ...args)` en cualquier extremo; el otro lado escucha con
   `socket.on(evento, ...)`. Payloads JSON-safe sin `JSON.stringify` manual; binarios OK.
   Extras v4: **ack** (callback como último arg = request/response) y **timeout**
   (`socket.timeout(5000).emit(ev, data, (err,res)=>…)`, v4.4+). `volatile` = «entregar solo si
   la conexión está lista, si no descartar» (útil para posiciones en juegos, no para chat).
2. **Listening** — `on`/`once`/`off`/`removeAllListeners`, más **catch-all** `onAny` /
   `onAnyOutgoing` (imprescindibles para testing: ves *todos* los eventos sin conocerlos de antemano).
   Socket.IO **no valida** payloads ni captura errores por vos: validación (zod/joi) y try/catch
   con ack de error son responsabilidad de la app.
3. **Broadcasting** — **solo el servidor** transmite a muchos: `io.emit` (todos, incluido quien
   disparó), `socket.broadcast.emit` (todos menos el emisor), `io.to("room").emit` (una sala),
   `io.of("/ns").emit` (un namespace). Desde v4.5 el broadcast también puede pedir ack a
   **cada** cliente con timeout. Con varios servidores, el broadcast cruza procesos vía **adapter**
   (`io.local.emit` = solo este proceso). Los desconectados **no** reciben: guardar el mensaje
   (BD) es tu problema.
4. **Adapter** — el componente server-side que materializa salas y reparte broadcasts.
   Default: en memoria (1 solo proceso). Para escalar: Redis / Redis Streams / MongoDB /
   Postgres / Cluster / GCP Pub/Sub / AWS SQS / **Azure Service Bus** (+ *emitter* para emitir
   desde otro proceso/microservicio: `emitter.to(room).emit`, `socketsJoin/Leave`,
   `disconnectSockets`, `serverSideEmit`). Acceso: `io.of("/").adapter` — **no** `io.adapter()`.
   Emite `create-room` / `join-room` / `leave-room` / `delete-room` (útil para observar salas en vivo).
   Con múltiples nodos + long-polling hacen falta sticky sessions.
5. **Client testing** — la doc separa dos mundos: *tests de servidor* = integración contra
   servidor real; *tests de cliente* = **aislamiento** con un *fake socket* que graba los
   `emit` y permite `trigger(evento, …)` a mano (rápido, determinista, sin red).
   Nuestro `test-lab.mjs` implementa ambos patrones.

## CLI construido: `labs/socketio-lab/`

| Pieza | Rol |
|---|---|
| `server.mjs` | Servidor v4 con namespace `/chat`, middleware de auth por `handshake.auth.token`, eventos del adapter logueados, `chat:join`, `chat:message` (broadcast a sala sin emisor + ack), `chat:broadcast-all`, `ping-ack`, validación con ack de error |
| `client.mjs` | CLI para **API testing desde la PC**: REPL (`emit <ev> <json>`, `join`, `ping`, `quit`) y modo one-shot `--emit/--data/--wait`; escucha TODO con `onAny/onAnyOutgoing`; emite con ack+timeout |
| `test-lab.mjs` | Fake-socket (client-testing) + integración real: 2 clientes, sala `lobby`, ack, payload inválido, exclusión del emisor, rechazo sin token |

Verificación ejecutada (logs en `logs/socketio_*.txt`):

```
[fake-socket] PASS emit registrado + evento disparado a mano
[server] Socket.IO lab en http://localhost:36663/chat
[adapter] create-room lobby / join-room lobby <- <idA> / join-room lobby <- <idB>
[integracion] PASS handshake sin token rechazado por middleware
[integracion] PASS A recibio el mensaje de B en la sala lobby {...}
[integracion] PASS payload sin text -> ack de error
[integracion] PASS broadcasting excluyo al emisor (socket.to(room))
TODOS LOS TESTS PASS
[cli] -> ping-ack [42]   <- server:hello [...]   [cli] ack: {"pong":42}   (one-shot)
```

Nota de uso: en REPL por *pipe* hay que dar tiempos (escribir antes de conectar compite con el
handshake); en terminal interactiva no hay problema.

### Por qué no websocat/wscat

Son clientes WebSocket genéricos: no hablan Engine.IO (handshake HTTP, upgrade, ping/pong)
ni el framing de Socket.IO (namespaces, paquetes de evento, acks). Para API testing Socket.IO
hace falta `socket.io-client` (Node) o `python-socketio` (Python) — el CLI de arriba envuelve lo primero.

## ¿Hace falta el celular siempre? No — depende del objetivo

| Objetivo | ¿Celular? | Dónde se prueba |
|---|---|---|
| Aprender el protocolo / probar un servidor propio o de staging con tus credenciales | **No** | Este CLI desde la PC contra cualquier URL+token |
| Testear el *cliente* (tu app/lógica Dart/JS) en aislamiento | **No** | Fake socket (client-testing), sin servidor real |
| Descubrir qué hace **la app de CCCBR** en vivo (namespace, nombres de eventos, token en handshake, salas = conversaciones) | **Sí, para observarla** | App corriendo en el teléfono + Frida/captura; el CLI después puede *replayar* como 2º cliente **con tu propia cuenta** |
| Verificar que la UI reacciona (notificación, mensaje entrante) | **Sí** | Solo se ve en el teléfono/emulador |

Regla: **la PC puede ser cliente siempre**; el teléfono solo hace falta cuando el sujeto de
observación es la app misma. Contra producción ajena (CCCBR) solo con cuenta propia y fines
de interoperabilidad/investigación autorizada — nunca a fuerza bruta ni con tokens inventados.
