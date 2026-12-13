# 14 — WASI (CRM externo): cómo se comunica (y cómo NO) la APK

> Fuentes: documentación oficial `api.wasi.co/docs/guide/` (introducción, primeros pasos y
> propiedades), repo oficial `WasiCo/sdk-php`, strings del snapshot Dart, payloads web.
> Pregunta: ¿la APK se comunica con el CRM WASI?

## Respuesta: la APK **no** habla con WASI; habla el backend, servidor-a-servidor

### Evidencia negativa en la app (búsqueda exhaustiva)

| Patrón en `libapp.so` (72.141 strings) | Hits |
|---|---:|
| `wasi` (cualquier contexto) | **0** |
| `api.wasi.co` | **0** |
| `wasi_token` | **0** |
| `id_company` | **0** |

La app solo conoce a `cccbr-prod-api.azurewebsites.net` (verificado en vivo, Fase 1).
El vocabulario de importación sí existe, pero contra prod-api:

- Pantalla/servicio de importación para el broker: `PublicationImportScreen`,
  `PublicationImportService`, `PublicationImportPlan[.resolve]`, `PublicationImportResult.fromJson`.
- Rutas: `PropertyAd/publication-import` y `PropertyAd/publication-import/access`;
  revisión posterior con `publication-review[/draft]`.
- Identificadores: `externalId`, `brokerExternalId`, `fetchOwnExternalId`,
  `getByBrokerExternal`, y el error «No se pudo obtener el externalId del corredor» —
  es decir, la app pide **su** ID externo (de corredor) a prod-api y le solicita qué importar;
  no porta credenciales WASI.

### Cómo es la API de WASI (documentación oficial)

- **Base:** `https://api.wasi.co/v1/` · JSON (XML obsoleto), respuesta con `status: success|error`
  (`code`: 0 credenciales, 1 permisos/plan, 2 validación).
- **Credenciales por empresa:** `id_company` + `wasi_token` (plan **Pro o Enterprise**; se solicitan
  a soporte de Wasi). Viajan como parámetros; la guía recomienda enviarlos por POST.
  El SDK oficial (`wasico/sdk-php`, `Configuration::set([v, id_company, wasi_token])`, base
  `https://api.wasi.co/v1/`, verificado en `src/Drivers/V1/Core.php`) los anexa como
  `&id_company=…&wasi_token=…` a cada URL.
- **Propiedades:** `GET /v1/property/search` (filtros: `for_sale/for_rent/for_transfer`,
  tipos, precios, zonas, `scope` propio/aliados, paginación `skip/take`, `order_by`),
  `GET /v1/property/get/{id_property}`, `POST /v1/property/add`, `/update/{id}`,
  `/upload-image/{id}`; galerías en `/v1/gallery/…`.
- **Respuesta de propiedad:** `id_property`, `id_company`, `id_user` (agente en WASI),
  `for_sale/for_rent`, precios, specs, `main_image`/`galleries` (URLs `images.wasi.co`),
  `features`, y `owner: "own"|"allied"`.
- El repo `wasi-api-laravel` es solo un ejemplo de uso (1 commit, GPL-3.0).

### El puente CCCBR (reconstruido)

```mermaid
sequenceDiagram
    participant Broker as Broker en la app (HELCOR)
    participant App as App Flutter (sin WASI)
    participant API as cccbr-prod-api (servidor)
    participant W as api.wasi.co (CRM WASI)
    Broker->>App: Importar propiedades
    App->>API: publication-import/access (externalId del corredor)
    API->>W: GET /v1/property/search|get (id_company + wasi_token de la agencia, en servidor)
    W-->>API: propiedad + fotos (images.wasi.co)
    API->>API: copia a /api/storage/imported/wasi/properties/<IMP-id>/ ; crea IMP-&lt;id&gt;-26
    API-->>App: PublicationImportPlan/Result
    App->>API: publication-review → publicar (PropertyAd)
```

- **Custodia de credenciales:** fuera de la app (0 rastro en el binario). Lo razonable y
  consistente con la evidencia es que `prod-api` guarda por agencia su `id_company`/`wasi_token`
  y ejecuta la sincronización del lado servidor; el detalle fino (job programado vs importación
  disparada por el broker, rotación) no es observable desde fuera — se confirma en Fase 2 viendo
  qué envía exactamente la app a `publication-import`.
- **Mapeo de datos:** las fotos se re-hospedan con el mismo hash de contenido
  (`/imported/wasi/properties/3522/f89b82be….jpeg`), la ficha lleva la etiqueta
  «Propiedad importada desde WASI» y el código público `IMP-<id interno CCCBR>-26`.
  El `id_property` de WASI **no se expone** en el payload web/app examinado (0 hits).
- **Duplicados (finding 09, actualizado):** existen campos `externalId` en el modelo de
  importación, así que el backend *podría* deduplicar por propiedad WASI; aun así hay dos
  registros `IMP-3522`/`IMP-5365` con las **mismas fotos**. Quedan dos explicaciones:
  (a) la importación no deduplica (crea IMP nuevo por importación/agente), o
  (b) en el WASI de la agencia ya existen **dos `id_property`** para la misma unidad
  (cada agente la cargó por su lado) y el marketplace las importó fielmente.
  Distinguirlas exige ver el payload de `publication-import` (Fase 2) — en particular si viaja
  el `id_property` de WASI en la respuesta `PublicationImportResult`.

### Precisión metodológica: ¿cómo se «descubrió» lo de `api.wasi.co/v1/property/search|get`?

**No se observó ninguna llamada backend→WASI** (es imposible desde el cliente: sin acceso a logs
ni a la red del servidor). La afirmación es una **inferencia** con esta cadena, distinguida por capas:

1. **Observado en vivo/directo:** datos hospedados como `…/storage/imported/wasi/properties/<IMP-id>/…`,
   etiqueta «Propiedad importada desde WASI», códigos `IMP-3522-26`/`IMP-5365-26` y tokens
   `externalId` en el flujo de importación de la app ⇒ *el backend de CCCBR ingiere propiedades de WASI*.
2. **Aportado por el usuario (fuente oficial):** la guía de WASI documenta su API REST
   (`api.wasi.co/v1/property/search`, `/get/{id}`, credenciales `id_company`+`wasi_token`) —
   es el mecanismo oficial para que un tercero lea propiedades de Wasi.
3. **Inferido:** el servidor de CCCBR usa *ese* mecanismo (pull `search/get`) con las credenciales
   de cada agencia. **Alternativa oficial no descartada:** Wasi también empuja a «portales
   aliados» (`/v1/property/add` → «se envía automáticamente a los portales aliados»; endpoint
   `POST /v1/portal/send-property/{id}`): CCCBR podría recibir por push en vez de pull.
   Fase 2 (payloads de `publication-import`) puede distinguirlo si la respuesta expone el
   `id_property` de WASI o marcas temporales de sincronización.

### ¿TypeScript o PHP? (huellas del servidor, verificadas 2026-12-13)

- Respuestas con `X-Powered-By: Express`, 404 estilo Express
  (`{"message":"Cannot GET /api/docs","error":"Not Found","statusCode":404}`),
  ETag débiles `W/"…"` y CORS con credenciales ⇒ **el runtime de prod-api es Node.js/Express, no PHP**.
- Hablar con Wasi no exige PHP: la API es HTTPS+JSON con credenciales por parámetro; un backend
  Node la consume igual que el SDK PHP oficial (que es solo una conveniencia de WasiCo).
- **TypeScript vs JavaScript: indeterminable desde fuera** (el JS servido es equivalente; sin
  artefactos TS visibles). La pregunta útil no es el lenguaje sino el protocolo, que es REST/JSON en ambos casos.

### Documentación viva

- Diagrama completo: `docs/arquitectura.md` §5 (CRM en dos sentidos) + precisión WASI.
- Docusaurus local (`website/`): página «Importación WASI (CRM externo)».
