// Test de integracion (patron recomendado por docs/v4/testing):
// servidor real en un puerto efimero + 2 clientes reales (socket.io-client).
// Ademas cubre el patron de docs/v4/client-testing SIN servidor:
// un "fake socket" que registra emits y permite disparar eventos a mano
// (util para testear la logica de UN cliente en aislamiento, rapido y determinista).
import assert from "node:assert";
import { io } from "socket.io-client";
import { startLabServer } from "./server.mjs";

// --- Parte 1: fake socket (docs/v4/client-testing, sin Jest: registro simple) ---
function createFakeSocket() {
  const listeners = new Map();
  const emitted = [];
  return {
    emitted,
    emit(event, ...args) { emitted.push([event, ...args]); },
    on(event, listener) { listeners.set(event, listener); },
    off(event, listener) { if (listeners.get(event) === listener) listeners.delete(event); },
    trigger(event, ...args) { listeners.get(event)?.(...args); }, // simula un evento del servidor
  };
}
// Ejemplo: logica de cliente que emite "chat:message" y escucha "chat:message"
function createChatClientLogic(socket) {
  return {
    send(room, text) { socket.emit("chat:message", { room, text }); },
    onMessage(cb) { socket.on("chat:message", cb); return () => socket.off("chat:message", cb); },
  };
}
{
  const fake = createFakeSocket();
  const chat = createChatClientLogic(fake);
  chat.send("lobby", "hola fake");
  assert.deepEqual(fake.emitted[0], ["chat:message", { room: "lobby", text: "hola fake" }]);
  let received = null;
  chat.onMessage((m) => { received = m; });
  fake.trigger("chat:message", { room: "lobby", text: "desde el servidor (fake)" });
  assert.equal(received.text, "desde el servidor (fake)");
  console.log("[fake-socket] PASS emit registrado + evento disparado a mano");
}

// --- Parte 2: integracion real contra el servidor del lab ---
const { httpServer, port } = await startLabServer({ port: 0 });
const url = `http://localhost:${port}/chat`;
const connect = (opts) => new Promise((res, rej) => {
  const s = io(url, { auth: opts.auth, transports: ["websocket"], reconnectionAttempts: 1 });
  s.on("connect", () => res(s));
  s.on("connect_error", rej);
});

try {
  const a = await connect({ auth: { token: "demo-token" } }); // cliente A
  const b = await connect({ auth: { token: "demo-token" } }); // cliente B

  // Sin token: el middleware debe rechazar el handshake
  await assert.rejects(connect({ auth: { token: "incorrecto" } }), /unauthorized/);
  console.log("[integracion] PASS handshake sin token rechazado por middleware");

  const ackJoinA = await a.timeout(3000).emitWithAck("chat:join", "lobby");
  const ackJoinB = await b.timeout(3000).emitWithAck("chat:join", "lobby");
  assert.equal(ackJoinA.status, "ok"); assert.equal(ackJoinB.status, "ok");

  // B emite a la sala lobby -> A (que esta en lobby) lo recibe; B NO (broadcast excluye emisor)
  const recibidoPorA = new Promise((res) => a.once("chat:message", res));
  let bRecibioLoPropio = false;
  b.on("chat:message", () => { bRecibioLoPropio = true; });

  const ackMsg = await b.timeout(3000).emitWithAck("chat:message", { room: "lobby", text: "hola A" });
  assert.deepEqual(ackMsg, { status: "ok", room: "lobby" });

  const msg = await recibidoPorA;
  assert.equal(msg.text, "hola A"); assert.equal(msg.room, "lobby"); assert.ok(msg.from && msg.ts);
  console.log("[integracion] PASS A recibio el mensaje de B en la sala lobby:", JSON.stringify(msg));

  // Payload invalido: el servidor responde error por ack (validacion de la app, no de Socket.IO)
  const ackBad = await b.timeout(3000).emitWithAck("chat:message", { room: "lobby" });
  assert.equal(ackBad.status, "error");
  console.log("[integracion] PASS payload sin text -> ack de error:", JSON.stringify(ackBad));

  await new Promise((r) => setTimeout(r, 200)); // margen para confirmar que B no se lo recibe a si mismo
  assert.equal(bRecibioLoPropio, false);
  console.log("[integracion] PASS broadcasting excluyo al emisor (socket.to(room))");

  a.disconnect(); b.disconnect();
  console.log("\nTODOS LOS TESTS PASS");
} finally {
  httpServer.close();
}
