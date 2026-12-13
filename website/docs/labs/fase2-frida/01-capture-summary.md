# Fase 2 — resumen de captura Frida Gadget (Dio en claro)

Fuente: hook unico `DioMixin::fetch@0x6db720` (arg0=RequestOptions, offsets de Blutter) sobre el build Gadget resignado de `com.orbitas.cccbr_app`. Script: `capture_http_v2.js`. Log crudo local (gitignored): `logs/fase2_capture_v2.txt` (11 requests, 2026-12-13).

Redaccion aplicada a este resumen: valores `sessionKey`/`visitorKey`/`X-CCCBR-Session`/`X-CCCBR-Visitor` y cualquier Bearer/JWT reemplazados. El script de captura ya redactaba password/token/email/authorization antes de loguear.

| seq | ts (UTC del dispositivo) | método | path | query | headers (claves) | data (forma) |
|---|---|---|---|---|---|---|
| 1 | 2026-12-13T22:25:14.085Z | POST | `/analytics/session` | `{}` | X-CCCBR-Client,X-CCCBR-Session,X-CCCBR-Visitor,Content-Type | `{sessionKey:<redacted-analytics-id>, visitorKey:<redacted-analytics-id>, source:mobile_app, deviceType:mobile, os:android, appVersion:1.1.4, metadata:{'build': '34'}}` |
| 2 | 2026-12-13T22:25:14.822Z | POST | `/analytics/page-view` | `{}` | X-CCCBR-Client,X-CCCBR-Session,X-CCCBR-Visitor,Content-Type | `{sessionKey:<redacted-analytics-id>, visitorKey:<redacted-analytics-id>, source:mobile_app, path:/, title:None, propertyAdId:None, propertyId:None}` |
| 3 | 2026-12-13T22:25:14.981Z | GET | `app-version/latest` | `{"os": "android"}` | Content-Type,Accept | `null` |
| 4 | 2026-12-13T22:25:15.387Z | GET | `PropertyAd/stats/province` | `{}` | Content-Type,Accept | `null` |
| 5 | 2026-12-13T22:25:39.433Z | GET | `PropertyAd/smart-search` | `{"page": 1, "pageSize": 50, "province": "Heredia"}` | Content-Type,Accept | `null` |
| 6 | 2026-12-13T22:25:39.435Z | GET | `PropertyAd/featured` | `{}` | Content-Type,Accept | `null` |
| 7 | 2026-12-13T22:25:39.437Z | GET | `location/provinces` | `{}` | Content-Type,Accept | `null` |
| 8 | 2026-12-13T22:25:56.572Z | GET | `PropertyAd/smart-search` | `{"page": 1, "pageSize": 50, "province": "Heredia"}` | Content-Type,Accept | `null` |
| 9 | 2026-12-13T22:26:05.410Z | GET | `PropertyAdLikes/summary` | `{"adIds": 5978}` | Content-Type,Accept | `null` |
| 10 | 2026-12-13T22:26:05.413Z | GET | `PropertyAd/5978` | `{}` | Content-Type,Accept | `null` |
| 11 | 2026-12-13T22:26:05.767Z | GET | `exchange-rate/current` | `{}` | Content-Type,Accept | `null` |

## Lecturas
- Trafico publico sin Authorization: la sesion en el build Gadget no tenia token almacenado; los flujos autenticados (login/contacto/ofertas/chat) **no** fueron capturados: la usuaria decidio cerrar la fase sin ingresarlos.
- `analytics/session` y `analytics/page-view` viajan con headers `X-CCCBR-Client/Session/Visitor`; el interceptor de Dio de la app (DioClient) es el que arma el RequestOptions capturado en `fetch`.
- El detalle de propiedad dispara en orden: `PropertyAdLikes/summary?adIds=<id>` -> `PropertyAd/<id>` -> `exchange-rate/current`.
