// Servidor Socket.IO v4 de laboratorio (local, de ejemplo).
// Conceptos cubiertos (docs/v4): emitting, listening (+validacion/errores),
// broadcasting, rooms, namespaces, middleware de auth y eventos del adapter.
//
// Uso: npm run server   (escucha en PORT, default 3000)
// Token esperado en el handshake: LAB_TOKEN (default "demo-token")
import { createServer } from "node:http";
import { Server } from "socket.io";

export function startLabServer({ port = 3000, labToken = process.env.LAB_TOKEN || "demo-token" } = {}) {
  const httpServer = createServer();
  const io = new Server(httpServer, { cors: { origin: "*" } });

  // --- Namespace de ejemplo: /chat (como el chat de una app; el namespace
  //     principal "/" queda reservado para el handshake/polling inicial) ---
  const chat = io.of("/chat");

  // Middleware de auth: el cliente manda credenciales en el handshake
  // (io(url, { auth: { token } })) y el servidor las lee de
  // socket.handshake.auth ANTES de aceptar la conexion. [docs: middlewares]
  chat.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token === labToken) return next();
    next(new Error("unauthorized: token invalido o ausente"));
  });

  // --- Adapter: quien reparte los broadcasts entre clientes/salas.
  //     El default es en memoria (1 solo proceso). Para escalar a varios
  //     servidores se reemplaza por Redis/Mongo/Postgres/Azure Service Bus...
  //     [docs/v4/adapter] Acceso: io.of("/chat").adapter (NO io.adapter()).
  const adapter = chat.adapter;
  adapter.on("create-room", (room) => console.log(`[adapter] create-room ${room}`));
  adapter.on("join-room", (room, id) => console.log(`[adapter] join-room  ${room} <- ${id}`));
  adapter.on("leave-room", (room, id) => console.log(`[adapter] leave-room ${room} <- ${id}`));
  adapter.on("delete-room", (room) => console.log(`[adapter] delete-room ${room}`));

  chat.on("connection", (socket) => {
    console.log(`[server] /chat connect ${socket.id} auth-user=${socket.handshake.auth?.user ?? "-"}`);

    // EMITTING (server -> ESTE cliente): socket.emit llega solo al emisor.
    socket.emit("server:hello", { message: "bienvenido al lab", socketId: socket.id });

    // LISTENING (server escucha al cliente) con ack: el ultimo argumento
    // puede ser un callback = acknowledgement (request/response clasico).
    socket.on("chat:join", (room, ack) => {
      if (typeof room !== "string" || !room) return ack?.({ status: "error", error: "room requerido" });
      socket.join(room); // rooms: el socket entra al grupo (lo maneja el adapter)
      console.log(`[server] ${socket.id} entro a la sala ${room}`);
      ack?.({ status: "ok", rooms: [...socket.rooms] });
    });

    // LISTENING + VALIDACION + ERROR HANDLING: Socket.IO no valida payloads;
    // la validacion es responsabilidad de la app (docs: listening-to-events).
    socket.on("chat:message", (payload, ack) => {
      try {
        if (!payload || typeof payload !== "object" || typeof payload.text !== "string" || !payload.text.trim()) {
          return ack?.({ status: "error", error: "payload.text requerido (string no vacio)" });
        }
        const room = payload.room || "lobby";
        const mensaje = { ...payload, from: socket.id, ts: new Date().toISOString() };
        // BROADCASTING a una sala, EXCEPTO al emisor: socket.to(room).emit(...)
        // (equivalente a socket.broadcast.to(room) desde el socket emisor).
        socket.to(room).emit("chat:message", mensaje);
        ack?.({ status: "ok", room });
      } catch (err) {
        ack?.({ status: "error", error: String(err) });
      }
    });

    // BROADCASTING a TODOS los del namespace, emisor incluido: io.of(...).emit
    socket.on("chat:broadcast-all", (payload, ack) => {
      chat.emit("server:broadcast", { ...payload, from: socket.id, ts: new Date().toISOString() });
      ack?.({ status: "ok" });
    });

    // Ack simple estilo ping/pong (emitting con timeout se prueba del lado cliente)
    socket.on("ping-ack", (n, ack) => ack?.({ pong: n }));

    socket.on("disconnect", (reason) => console.log(`[server] /chat disconnect ${socket.id} (${reason})`));
  });

  return new Promise((resolve) => {
    httpServer.listen(port, () => {
      const actualPort = httpServer.address().port;
      console.log(`[server] Socket.IO lab en http://localhost:${actualPort}/chat (token demo: ${labToken})`);
      resolve({ httpServer, io, port: actualPort });
    });
  });
}

// Ejecutado como programa principal: npm run server
if (import.meta.url === `file://${process.argv[1]}`) {
  await startLabServer({ port: Number(process.env.PORT || 3000) });
}
