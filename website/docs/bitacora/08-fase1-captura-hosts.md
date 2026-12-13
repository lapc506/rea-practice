# 08 — Fase 1 (dinámico sin inyección): hosts en vivo por acción — happy path Heredia/alquiler

> Setup: `tcpdump` en la PC (`enp46s0`, puertos 80/443/53, `cap_net_raw` aplicado con pkexec)
> + túnel gnirehtet (VPN del teléfono → relay en PC → internet). Captura: **14:09:32–14:22:04,
> 68.392 paquetes, 61 MB** (`work/captures/phase1_rental.pcap`, no versionado).
> Análisis: DNS en claro del relay + SNI TLS (ClientHello) con scapy + log del relay (solo teléfono).
> Alcance: únicamente `com.orbitas.cccbr_app`, cuenta propia del usuario, sin credenciales ajenas.

## Línea de tiempo accionada (timestamps del host, UTC-6)

| Hora | Acción | Hosts observados en la ventana |
|---|---|---|
| 14:09:43 | Arranque en frío → Home | `cccbr-prod-api` ×2 (14:09:45, 14:09:55) |
| 14:10:31 | Inicio happy path: buscar propiedades en **Heredia** | ráfagas a `cccbr-prod-api`: 14:10:38–39 (×11), 14:12:01 (×5), **14:13:10 (×48 en 1 s)**, 14:14:13–35 |
| 14:14:36 | (mapa) | `events.mapbox.com` (también 14:15:55, 14:17:36, 14:18:55, 14:19:56) |
| 14:15:20 | Registro con Google (flujo de auth) | `identitytoolkit.googleapis.com` (confirmado del teléfono en log del relay) → `cccbr-prod-api` 14:15:21 |
| 14:16:11 | Cierre del registro | `cccbr-prod-api` (run 14:16:11–16); correo de verificación llega 14:16:13 |
| 14:16:35–36 | Click en link de verificación (**navegador de la PC**, ver atribución) | DNS `marketplace.camara.cr` + SNI `cccbr-prod-api` ×3 |
| 14:17:39 | Post-verificación | `cccbr-prod-api` ×2 |
| 14:18:40–49 | **Login completado** (marcador chat 14:18:41) | ráfaga `cccbr-prod-api` (14:18:40 ×2, 14:18:45, 14:18:49 ×2) |
| 14:19:18–25 | Contacto a corredor / detalle post-login | últimas conexiones nuevas a `cccbr-prod-api` (**14:19:25**) |
| ~14:20–21 | Mensaje enviado al corredor (marcador 14:21:08) | ⚠️ **sin conexión nueva** a `cccbr-prod-api` (ver anomalía) |
| 14:22:02 | Fin de exploración (usuario) | — |

## Hallazgo principal: un solo host API en vivo

**`cccbr-prod-api.azurewebsites.net` → `20.119.144.55` (Azure)** domina la sesión:

- **90 ClientHello SNI** en el pcap y **88 aperturas desde el teléfono** en el log del relay
  (la diferencia de 2–3 son conexiones de la **PC misma**, ver abajo) — ambas fuentes coinciden.
- Aparece en **todas** las ventanas: arranque, búsqueda en Heredia, registro, login y contacto.
  Es decir, las dos familias de rutas de los strings (PascalCase tipo `PropertyAd/…` y minúsculas
  tipo `crm/…`) **conviven probablemente bajo este único host** (con prefijo `/api/`: el valor
  `API_BASE_URL` del `.env` mide 45 caracteres, exactamente `https://cccbr-prod-api.azurewebsites.net/api/` — inferencia por longitud, no valor observado).
- Los hosts con nombre aleatorio de `libapp.so` (`cccbr-marketplace-*.azurewebsites.net`,
  `cccbrpropertymanager-*.azurewebsites.net`) y `cccbr-property-manager.vercel.app`:
  **0 apariciones** (ni SNI ni DNS) en esta sesión. Hipótesis: flujos de rol *broker*
  (cuenta cliente no ejercidos) o constantes residuales entre entornos. Queda para Fase 2/3.

Secundarios en vivo: `identitytoolkit.googleapis.com` (auth Google/Firebase, 1 flujo del teléfono
antes del registro), `events.mapbox.com` (telemetría del mapa al mostrarse), servicios Google/HONOR
de fondo del teléfono (ruido de otras apps vía túnel, excluidos del análisis por host).

### Atribución teléfono vs PC (método)

El pcap en `enp46s0` mezcla tráfico de la PC y el del teléfono (el relay sale por la PC).
El log del relay, en cambio, es **solo del teléfono** (origen `10.0.0.2`). Cruzando ambas fuentes:
- La ráfaga de las **14:16:36** (DNS `marketplace.camara.cr` → router + 3 SNI a prod-api) **no existe
  en el relay** ⇒ fue el navegador de la PC al hacer clic en el correo de verificación.
- Todo lo demás de `cccbr-prod-api` sí tiene par en el relay (88 aperturas) ⇒ atribuible a la app.

## Anomalía honesta: el mensaje enviado no muestra conexión nueva

Tras la última apertura a prod-api (**14:19:25**, cerrada 14:19:29) no hay handshake nuevo al host,
aunque el mensaje al corredor se anunció ~14:20–21. Hipótesis (sin resolver en Fase 1):
(a) reuso de una conexión persistente cuyo último paquete saliente fue 14:19:44,
(b) encolado local con reintentos por las pérdidas del túnel (muchos `Dropping invalid packet`),
(c) canal distinto (Socket.IO preestablecido) aun no identificado.
La Fase 2 (SSL en claro con gadget) está diseñada exactamente para resolver esto
enviando la pregunta sonda preparada.

## Hallazgo UX (registrado, 14:18:41)

Contactar a un corredor exige sesión, pero la app **no redirige al login**: obliga a volver
al inicio perdiendo el contexto (la propiedad de Heredia). *Gate* sin *return-to*.

## Límites de la Fase 1

- SNI/DNS confirman **host**, no ruta: los paths viajan cifrados (TLS). La asignación
  ruta↔host fina (qué familia PascalCase/minúscula cuelga de prod-api) queda para Fase 2.
- La sesión es de **rol cliente**: rutas de broker (`by-broker/`, portfolio, CRM) no se ejercitaron.
- Ruido: el túnel lleva *todas* las apps del teléfono + la PC comparte interfaz; la atribución
  fina se apoya en el log del relay y en la correlación temporal.
