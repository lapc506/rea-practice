# Socket.IO Lab — CLI cliente desde la PC + servidor local

> Aprender Socket.IO v4 (adapter, client-testing, emitting, listening, broadcasting)
> con un lab 100% local. **No requiere el celular** y **no toca producción de nadie**.

## ¿Por qué un CLI propio y no websocat/wscat?

Socket.IO ≠ WebSocket pelado: encima del transporte (Engine.IO: polling → websocket,
handshake, ping/pong) agrega **namespaces, eventos tipados, rooms, broadcast y acks**.
Un cliente websocket genérico no entiende ese framing. La herramienta correcta es
`socket.io-client` (Node) envuelto en un CLI mínimo — esto es ese CLI.

(Existe además `python-socketio` si preferís Python; el protocolo del otro lado es el mismo.)

## Uso

```sh
export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:$PATH"
cd website/docs/labs/socketio-lab
npm install

npm run server                                   # terminal 1: http://localhost:3000/chat
node client.mjs --url http://localhost:3000/chat --token demo-token \
  --emit ping-ack --data 42 --wait 2500          # one-shot: emite 1 evento, espera ack y escucha todo (--wait ms)
node client.mjs --url http://localhost:3000/chat --token demo-token   # REPL interactiva
#   > join lobby
#   > emit chat:message {"room":"lobby","text":"hola"}
#   > ping
#   > quit
npm test                                         # fake-socket (docs client-testing) + integracion 2 clientes
```

En la REPL, **todo lo que llega se imprime solo** (`socket.onAny`): ves nombres y payloads
reales de eventos del servidor sin declarar listeners uno por uno. `socket.timeout(5000).emit(...)`
muestra el ack (o el error por timeout): testing tipo request/response.

## Conceptos v4 cubiertos (docs oficiales enlazados en el finding 05)

| Concepto | En el lab |
|---|---|
| Emitting / Listening | `socket.emit` ↔ `socket.on`, cualquier payload JSON-safe, sin `JSON.stringify` manual |
| Acknowledgements + timeout | `timeout(5000).emit(ev, data, (err,res)=>…)` |
| Broadcasting | `socket.to(room).emit` (excluye emisor) y `chat.emit` (a todos) — **solo el servidor transmite** |
| Rooms | `socket.join(room)`; cada socket está en su sala personal + las que pida |
| Namespaces | Servidor en `/chat`; el cliente conecta a `…/chat` |
| Auth en handshake | Cliente: `io(url,{auth:{token}})` → Server: middleware `io.use` lee `socket.handshake.auth.token` |
| Adapter | `io.of("/chat").adapter` emite `create-room/join-room/leave-room/delete-room`; default en memoria (1 proceso). Escalar = Redis/Mongo/Postgres/Azure Service Bus… + sticky sessions si hay polling |
| Client testing | `test-lab.mjs`: (a) fake socket que graba emits y dispara eventos a mano —test unitario del cliente, sin servidor—; (b) integración real con servidor en puerto efímero |

## ¿Y para probar contra CCCBR?

El mismo CLI acepta cualquier `--url` y `--token`. Apuntar al backend de CCCBR requiere
**cuenta/token propios** (los de un usuario legítimo) y conocer namespace + nombres de eventos
del chat — eso **no** está en los strings (solo `socket_io_client` y rutas REST `chats/…`).
Descubrirlos en vivo es el trabajo dinámico (Frida/captura con la app corriendo en el teléfono):
ver `website/docs/bitacora/06-frida-dinamico-preflight.md`.
