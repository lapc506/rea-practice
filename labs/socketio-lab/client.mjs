#!/usr/bin/env node
// CLI cliente Socket.IO v4 para API testing DESDE LA PC (no necesita el celular).
//
// Un cliente Socket.IO no es un websocket pelado: habla el protocolo
// Engine.IO (transporte) + Socket.IO (namespaces, eventos, acks, rooms).
// Por eso websocat/wscat NO sirven para esto: hace falta socket.io-client.
//
// Modo interactivo (REPL por stdin):
//   node client.mjs [--url URL] [--token TOKEN] [--namespace /chat]
//   > emit chat:message {"room":"lobby","text":"hola"}
//   > join lobby
//   > ping
//   > quit
//   (todo lo que RECIBE se imprime solo, via onAny: no hay que declarar listeners)
//
// Modo one-shot (ideal para scripts/tests):
//   node client.mjs --url http://localhost:3000/chat --token demo-token \
//     --emit chat:message --data '{"room":"lobby","text":"hola"}' --wait 2000
//
// Variables de entorno: SOCKETIO_URL, SOCKETIO_TOKEN
import { io } from "socket.io-client";
import { createInterface } from "node:readline";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : def;
};

const url = opt("--url", process.env.SOCKETIO_URL || "http://localhost:3000/chat");
const token = opt("--token", process.env.SOCKETIO_TOKEN || "demo-token");
const waitMs = Number(opt("--wait", "2000"));

const socket = io(url, {
  auth: { token }, // credenciales de handshake -> socket.handshake.auth en server
  transports: ["websocket", "polling"],
  reconnectionDelayMax: 5000,
});

// LISTENING: onAny = catch-all. Imprime TODO evento entrante sin suscribirlos
// uno por uno (clave para testing: ves nombres/payloads reales del servidor).
socket.onAny((event, ...a) => console.log(`<- ${event}`, JSON.stringify(a)));

// EMITTING (saliente): onAnyOutgoing muestra lo que enviamos/ackeamos.
socket.onAnyOutgoing((event, ...a) => console.log(`-> ${event}`, JSON.stringify(a.filter(x => typeof x !== "function"))));

socket.on("connect", () => console.log(`[cli] conectado a ${url} id=${socket.id}`));
socket.on("connect_error", (err) => {
  console.error(`[cli] connect_error: ${err.message}`);
  if (!opt("--emit")) process.exitCode = 2;
});
socket.on("disconnect", (reason) => console.log(`[cli] disconnect (${reason})`));

// --- Modo one-shot ---
const emitEvent = opt("--emit");
if (emitEvent) {
  let data;
  try { data = JSON.parse(opt("--data", "{}")); } catch { data = opt("--data", "{}"); }
  socket.on("connect", () => {
    // EMITTING con ACK + TIMEOUT (docs v4.4+): si el servidor no confirma
    // en 5s, el callback recibe err. Sirve para tests tipo request/response.
    socket.timeout(5000).emit(emitEvent, data, (err, res) => {
      console.log(err ? `[cli] ack TIMEOUT/ERROR: ${err.message}` : `[cli] ack: ${JSON.stringify(res)}`);
    });
    setTimeout(() => { socket.disconnect(); }, waitMs);
  });
} else {
  // --- Modo interactivo (REPL) ---
  console.log("[cli] comandos: emit <evento> <json> | join <sala> | ping | quit");
  const rl = createInterface({ input: process.stdin, terminal: false });
  rl.on("line", (line) => {
    const [cmd, ...rest] = line.trim().split(/\s+/);
    if (cmd === "emit") {
      const event = rest[0];
      let data = {};
      try { data = JSON.parse(rest.slice(1).join(" ") || "{}"); } catch { data = rest.slice(1).join(" "); }
      socket.timeout(5000).emit(event, data, (err, res) =>
        console.log(err ? `[cli] ack ERROR: ${err.message}` : `[cli] ack: ${JSON.stringify(res)}`));
    } else if (cmd === "join") {
      socket.timeout(5000).emit("chat:join", rest[0] || "lobby", (err, res) =>
        console.log(err ? `[cli] ack ERROR: ${err.message}` : `[cli] ack: ${JSON.stringify(res)}`));
    } else if (cmd === "ping") {
      socket.timeout(5000).emit("ping-ack", Date.now(), (err, res) =>
        console.log(err ? `[cli] ack ERROR: ${err.message}` : `[cli] ack: ${JSON.stringify(res)}`));
    } else if (cmd === "quit" || cmd === "exit") {
      rl.close(); socket.disconnect(); process.exit(0);
    } else if (cmd) {
      console.log(`[cli] comando desconocido: ${cmd} (emit|join|ping|quit)`);
    }
  });
}
