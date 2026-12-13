# 22 — Cierre Fase 2: Frida Gadget + Blutter (captura Dio en claro, alcance y límites)

> Sesión Gadget sobre el build resignado de `com.orbitas.cccbr_app` (PairIP neutralizado en
> smali, gadget cargado desde `MainActivity`, splits re-firmados con debug). Scripts y evidencia
> redactada: `labs/fase2-frida/` (`enum_ssl.js`, `discover_fetch.js`, `probe_map_raw.js`,
> `capture_http.js`, `capture_http_v2.js`, `CAPTURE-SUMMARY.md`). **La usuaria decidió cerrar
> la fase sin capturar flujos autenticados**: no se recibieron ni usaron credenciales por chat.

## Método que funcionó (cadena de evidencia)

1. **Blutter (Fase 3 como insumo)**: Dart 3.13.7 detectado (`0451907c…` en `_kDartSnapshotData`);
   el Blutter de `main` no compila contra 3.13 (API `DartStub` cambió) → se usó el PR abierto
   #229 (*single-snapshot*), que compiló y dump-eó `asm/` + `blutter_frida.js` (exit 0).
2. **Discovery**: `libflutter.so` strippeado (67 exports, 0 TLS/Dart) → hookear `SSL_write`
   por nombre no es viable y el BoringSSL interno no tiene símbolos. El punto correcto es
   Dart: `DioMixin::fetch@0x6db720` con `arg0=RequestOptions` (cid 3407), verificado en vivo.
3. **Sonda de Maps**: el template de Blutter falla en Dart 3.13 (`CompactLinkedCustomHashMap`
   sin `usedOffset/dataOffset` precargados). Layout real probado en runtime:
   `data@0x10`, `used@0x14`, slots desde `+16` del List → decodificador propio en v2.
4. **Captura v2**: un solo hook en `fetch`, redacción *antes* de loguear
   (`password/token/authorization/refresh/secret/otp/credential/email` + regex Bearer/JWT).

## Observado en claro (11 requests públicos, sin Authorization)

| # | Request | Aporte nuevo |
|---|---|---|
| 1–2 | `POST /analytics/session`, `POST /analytics/page-view` | Bodies reales (`sessionKey/visitorKey/source/os/appVersion/metadata.build`; `path/title/propertyAdId/propertyId`) + headers `X-CCCBR-Client/Session/Visitor` (valores redactados) |
| 3 | `GET app-version/latest?os=android` | Método y param confirmados (antes *detected*) |
| 4 | `GET PropertyAd/stats/province` | Método confirmado, sin query ni auth |
| 5–8 | `GET PropertyAd/smart-search?page=1&pageSize=50&province=Heredia` | Query exacta de la home (provincia por **nombre**) |
| 6 | `GET PropertyAd/featured` | Sin auth (antes *detected+Bearer* en el spec) |
| 7 | `GET location/provinces` | Re-confirmado desde la app |
| 9–11 | `PropertyAdLikes/summary?adIds=5978` → `PropertyAd/5978` → `exchange-rate/current` | **`GET /PropertyAd/{id}` no existía en el spec** (118 ops tras agregarlo) |

Todo lo anterior quedó como `observed-app-fase2-2026-12-13` en `website/build_openapi.py` →
`website/openapi.json` (118 operaciones) + `docs/api` regenerado (build verde).

## Límites explícitos del cierre (lo que la Fase 2 NO probó)

- **Autenticación**: sin token en el build Gadget no hubo login real capturado.
  Quedan *detected/inferred*: `POST /auth/*` (correo/OTP/Google), refresh
  (`DioClient._refreshToken`/`_performRefresh` sí están en el dump de Blutter, con
  retry tras 401 y `authRetryAttempted`), y el formato exacto del Bearer.
- **Contactar / ofertas / chat**: botones y rutas conocidos por strings/UI, pero ningún
  payload de envío capturado (ni `publication-import`, ni ofertas, ni frames Socket.IO:
  el hook de Dio no ve WebSocket). El mecanismo pull-vs-push de WASI sigue inferido.
- **Respuestas**: el hook capturó *requests* en `fetch`; los bodies de respuesta ya
  estaban verificados por dogfood para GETs públicos (finding 16), no para mutantes.

## Restauración del teléfono

- Captura Frida detenida y Gadget eliminado al desinstalar el build resignado
  (`frida-ps`: connection closed).
- Los splits originales de Play reinstalados por ADB (`install-multiple`) **no bastan**:
  PairIP redirige a Play («Descarga esta app de Google Play») porque el instalador no
  es Play. Se desinstalaron también; la reinstalación limpia queda de un tap en
  Play Store (usuario, en el teléfono) — es el único paso manual pendiente de la fase.

## Estado por fases (mapa pending-left)

| Fase | Estado | Falta |
|---|---|---|
| Fase 1 — hosts (gnirehtet/tcpdump) | ✅ Cerrada (finding 08) | — |
| Fase 2 — Frida Gadget SSL/Dio | ✅ Cerrada en alcance público (este finding) | Autenticados: login/refresh, contactar, ofertas, chat/Socket.IO, `publication-import` en vivo |
| Fase 3 — Blutter | ✅ Dump completo (`asm/`, `objs.txt`, `pp.txt`, `blutter_frida.js` en `work/blutter_out/`, gitignored) | Lectura profunda por feature si se necesita (servicios DioClient ya mapeados puntualmente) |
| Ley 7527 / dossier legal | ✅ Hecho con evidencia negativa (findings 11–12) | Texto oficial de la ley no recuperado (buscadores bloqueados en el entorno) |
| WASI pull-vs-push | 🔶 Inferido pull (findings 14/19) | Payload/muestra real WASI o correlación `externalSyncedAt`↔`publication-import` |
| Sitio Docusaurus | ✅ API + Gap Analysis en subpáginas + Labs navegable (findings 20–21) | Push al remote de esta tanda (ver commits) y reinstalación Play en el teléfono |
