# Packet grok-bot — Grok Bot Directory: «Airbnb Revenue Manager»

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, marketplace inmobiliario CR alquiler/venta largo plazo).
  Buscamos gaps vs CCCBR (sin pricing dinámico ni operación de renta; `rentPrice` fijo).
- Tu slice: SOLO la ficha del bot en el directorio. Determiná qué es el bot, cómo se accede
  y qué afirma hacer — sin interactuar con él.

## Fuente (única)
- https://grok-bot.directory/bots/airbnb-revenue-manager

## Método (inspección de API calls — obligatorio)
1. Scrapling (`work/scrapling-venv/bin/python`) + Chrome DevTools MCP: `navigate`, network
   idle, `list_network_requests` (hosts/paths públicos que sirven la ficha, p. ej. APIs de
   contenido/JSON del directorio). Registrá outbound links (destino/href, plataforma:
   X/Grok, Telegram, web app, GitHub, pricing...) sin seguir a interactuar.
2. Extraé texto/HTML/metadatos (OG/ld+json si hay) a
   `website/docs/labs/competitors-research/grok-bot/raw/`.
3. PROHIBIDO: abrir conversación con el bot, enviarle mensajes/datos, login, registro,
   pagos/subscripciones, seguir enlaces que exijan interacción. Solo lectura de la ficha
   y, si un enlace es documentación pública de solo lectura, ni eso: quedate en la ficha.
   Si la ficha está vacía/login-wall: documentalo como evidencia y cerrá el slice.

## Entregable: website/docs/labs/competitors-research/grok-bot/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets).
2. Método/fuentes: tabla técnica | evidencia | artefacto; API/content calls observadas;
   outbound links (plataforma + URL, sin shorteners resueltos a ciegas: marcalos si no resuelven).
3. Ficha del bot: nombre/autor, categoría, descripción literal (resumida), capacidades
   afirmadas (pricing, calendar sync, mínimos, ocupación, canales...), requisitos
   (cuenta Airbnb/host?, API keys, precio si se publica), fecha/actividad si figura.
4. Relevancia CCCBR: es STR/hospitalidad — ¿qué mecanismo sería análogo a alquiler mensual
   CR y qué no aplica? (p. ej. bots que leen un calendario vs `rentPrice` fijo CCCBR).
5. Límites: marketing de directorio, claims sin prueba, posible bot inactivo/scam flags.
6. Veredicto 3 líneas. `GROK_BOT_DONE`. No edites otros archivos.
