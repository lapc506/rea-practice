---
id: arquitectura
title: Arquitectura del sistema
sidebar_position: 4
---

> Copia de `docs/arquitectura.md` en la raíz del repo (sincronizar cambios a mano).

# Arquitectura detectada — CCCBR (`com.orbitas.cccbr_app` + marketplace web)

> Reconstrucción a partir de: análisis estático REA/JADX/Apktool (findings 01–04),
> captura de red Fase 1 (08), inspección web con Chrome DevTools MCP (09–10) y deep research legal (11–12).
> Leyenda: **sólido** = observado en vivo o en binario · ** punteado** = inferido/no confirmado aún (Fase 2/3 lo resuelven).

## 1. Contexto del sistema

```mermaid
flowchart TB
    Cliente["<b>Cliente</b><br/>busca alquilar/comprar<br/>(rol observado en Fase 1)"]
    Corredor["<b>Corredor / Agencia</b><br/>broker · p. ej. HELCOR Real Estate<br/>(agencia, modelada como 'brand')"]
    CCCBR["<b>CCCBR</b><br/>Cámara Costarricense de<br/>Corredores de Bienes Raíces"]

    subgraph Canales["Canales"]
        App["<b>App Flutter</b><br/>com.orbitas.cccbr_app<br/>v1.1.4 (34) · Android 7+<br/>PairIP + splits AAB"]
        Web["<b>Marketplace web</b><br/>marketplace.camara.cr<br/>Nuxt (SSR)"]
        Portal["<b>Portal del corredor</b><br/>cccbr-property-manager.vercel.app<br/>(string en libapp, no ejercitado)"]
    end

    subgraph Backend["Backend · Azure App Service (Express, x-powered-by verificado)"]
        API["<b>cccbr-prod-api.azurewebsites.net</b><br/>/api/...<br/>20.119.144.55 · host único observado en vivo"]
        Storage["<b>Storage</b><br/>/api/storage/...<br/>fotos, logos, documentos, PDFs"]
        DB[("BD<br/>__no observada__")]
    end

    subgraph Externos["Servicios externos"]
        Firebase["Firebase Auth<br/>identitytoolkit.googleapis.com"]
        Google["Google Sign-in / Places / Geocode<br/>Google Maps SDK (API key en manifiesto)"]
        Mapbox["Mapbox Maps 11.31.1<br/>events.mapbox.com (telemetría)"]
        WASI["<b>WASI (CRM externo)</b><br/>CRM de agencias<br/>origen de importaciones IMP-*"]
        SMTP["Correo transaccional<br/>soporte@orbitacr.net vía Microsoft 365"]
        Play["Google Play<br/>distribución + licenciamiento PairIP"]
    end

    Cliente --> App
    Cliente --> Web
    Corredor --> App
    Corredor -.-> Portal
    Corredor --> WASI
    App -->|"Dio · REST + Socket.IO"| API
    Web -->|"fetch/XHR"| API
    Portal -.->|"API no confirmada"| API
    WASI -->|"importación<br/>IMP-&lt;id&gt;-26"| API
    API --> Storage
    API -.-> DB
    API --> SMTP
    App --> Firebase
    App --> Google
    App --> Mapbox
    Web --> Google
    Play -->|"splits firmados<br/>stamp distribución"| App
    CCCBR -.-> API
    CCCBR -.-> Web
```

## 2. App Flutter — componentes y capas (194 archivos Dart propios)

```mermaid
flowchart TB
    subgraph UI["Presentación · features/main, broker, auth, chat…"]
        Screens["screens (62) + widgets (54)<br/>home · explore/mapa · discover · detalle<br/>broker: portfolio, clientes, comunidad"]
    end
    subgraph Estado["Estado · Riverpod clásico (56 providers)"]
        Prov["authProvider · discoverProvider<br/>aiChatProvider · chatPresenceProvider<br/>*ServiceProvider (DI)"]
    end
    subgraph Datos["Servicios de datos (32)"]
        DioClient["core/network/dio_client.dart<br/>Dio + Bearer"]
        Catalog["catalog_service<br/>Category/Amenity/… get-all"]
        AuthSvc["auth_service + google_sign_in_service<br/>auth_storage (secure)"]
        ChatSvc["chat_service · community_chat_service<br/>+ socket_io_client"]
        CrmSvc["<b>broker_crm_service</b><br/>crm/contacts · crm/deals · crm/deal-stages"]
        Offers["property_offer_service<br/>ofertas/contraofertas"]
        PubSvc["publication_*<br/>importar WASI · flyer PDF · rewards"]
    end
    subgraph Local["Persistencia local ligera (sin SQLite)"]
        Prefs["SharedPreferences<br/>preferencias · borradores"]
        Secure["Flutter Secure Storage<br/>tokens de sesión"]
        DartLib["libapp.so (Dart AOT) + libflutter.so<br/>en split arm64"]
    end
    subgraph Nativo["Shell Android (DEX)"]
        Main["MainActivity<br/>(FlutterActivity ofuscada por R8)"]
        PairIP["PairIP · LicenseClient.checkLicense<br/>attachBaseContext"]
        Plugins["Plugins: geolocator · url_launcher<br/>image_picker · share_plus · google_maps · mapbox"]
    end

    Screens --> Prov --> Datos
    DioClient --> API["cccbr-prod-api /api/*"]
    ChatSvc -->|"REST + Socket.IO"| API
    CrmSvc -->|"rooms CRM"| API
    Datos --> Local
    Main --> DartLib
    Plugins --> Google["Google Maps / Mapbox (nativo)"]
```

## 3. Web — componentes y llamadas observadas (DevTools MCP, finding 10)

```mermaid
flowchart LR
    subgraph Web["Marketplace web · Nuxt SSR"]
        Listado["/clasificados<br/>filtros A–Z (59) + conteos facet"]
        Detalle["/clasificados/:id<br/>galería · mapa · contacto"]
        Marcas["/marcas · /agentes/detalle/:id"]
    end
    Listado -->|"smart-search"| API["cccbr-prod-api /api"]
    Listado -->|"active/categories · catalog-counts"| API
    Detalle -->|"storage fotos"| API
    Web -->|"presence"| API
    API -->|"exchange-rate/current (BCCR)"| BCCR["Tipo de cambio BCCR"]
    API -->|"analytics/session·page-view·event"| Analytics["Analítica propia"]
```

## 4. Flujo happy-path de alquiler en Heredia (secuencia de Fase 1)

```mermaid
sequenceDiagram
    participant U as Cliente (cuenta propia)
    participant A as App Flutter
    participant P as cccbr-prod-api
    participant F as Firebase/Google
    participant M as Mapbox
    U->>A: Arranque en frío → Home
    A->>P: GET catálogos + destacados (14:09:45)
    U->>A: Explorar → buscar Heredia (14:10:31)
    A->>P: smart-search / PropertyAd … (ráfagas 14:10–14:13)
    A->>M: mapa (events.mapbox.com 14:14:36)
    U->>A: Intentar contactar → gate de login (sin redirect)
    A->>F: signInWithIdp (Google) 14:15:20
    A->>P: registro/login (14:16:11) → correo verificación 14:16:13
    Note over U,P: Verificación: click en navegador (PC) 14:16:35
    A->>P: login completado (14:18:40)
    U->>A: Abrir detalle en alquiler (Heredia)
    U->>A: Contactar → chat
    A->>P: mensaje al corredor (~14:19, ver anomalía finding 08)
    Note over A: Contrato/depósito/pago: fuera de la app (finding 12)
```

## 5. CRM: dos sentidos (la respuesta corta a «¿hay llamadas a un CRM?»)

```mermaid
flowchart LR
    subgraph CRMext["CRM externo · WASI"]
        WASI["CRM de la agencia<br/>(HELCOR y otras)"]
    end
    subgraph Plataforma["Plataforma CCCBR · prod-api"]
        Import["Importación de propiedades<br/>IMP-&lt;wasiId&gt;-26<br/>(sin deduplicación — finding 09)"]
        CRMint["CRM interno del broker<br/>/api/crm/contacts · /api/crm/deals<br/>/api/crm/deal-stages"]
    end
    subgraph AppBroker["App del corredor"]
        CRMsvc["broker_crm_service.dart<br/>CrmContact · CrmDeal · DealStage"]
        CRMui["Clientes: contactos/deals/citas<br/>Ofertas del cliente → negocio"]
    end
    WASI -->|"properties/fotos (mismos hashes<br/>reimportados facilitan duplicados)"| Import
    Import --> Detalle["Clasificados web + app"]
    CRMsvc -->|"REST (confirmar host en Fase 2)"| CRMint
    CRMui --> CRMsvc
    CRMint --> Pipeline["Pipeline comercial<br/>contacto → negocio → cierre<br/>(sin contrato: finding 12)"]
```

**Detalle de endpoints CRM/navegación detectados** (strings + red): `crm/contacts`,
`crm/deals`, `crm/deal-stages`, `brokers/me|active|profile`, `Appointment/create|my`
(citas del broker), `property-offers/*` (ofertas cliente→corredor, enlazadas a conversación),
`PropertyAd/chat/conversations`, `feed/posts` y Socket.IO para chat comunitario/presencia.
En la **web pública** no se observaron llamadas `/crm/` (superficie de cliente); el CRM web
viviría en el portal del corredor (`cccbr-property-manager.vercel.app/asociados/`, string en
`libapp.so`) — **no confirmado en vivo** todavía.

> **Precisión WASI (finding 14):** la app **no** se comunica con WASI — `wasi`, `api.wasi.co`,
> `wasi_token` e `id_company` = **0 strings** en `libapp.so`. La ingesta es **servidor-a-servidor**
> por el mecanismo oficial de Wasi (**inferido**, no observado en vivo): pull
> `GET https://api.wasi.co/v1/property/search|get/{id}` *o* push como portal aliado
> (`portal/send-property`), con credenciales `id_company`+`wasi_token` de la agencia
> (plan Pro/Enterprise) custodiadas en el servidor; copia fotos/datos a
> `/api/storage/imported/wasi/properties/<IMP-id>/` y crea el registro `IMP-<id>-26`.
> La app solo orquesta vía `PropertyAd/publication-import` de prod-api
> (modelos `PublicationImport*`, campos `externalId/brokerExternalId`).

## 6. Veredicto de arquitectura (frontend observable / backend caja negra)

```mermaid
flowchart LR
    subgraph Front["Flutter · feature-first (NO hexagonal)"]
        F1["features/*<br/>screens+widgets → providers → services → models"]
        F2["core/<br/>dio_client · analytics · utils"]
    end
    subgraph Back["Backend · monolito modular (frontera observable)"]
        B1["Express en Azure App Service<br/>un solo host: cccbr-prod-api"]
        B2["módulos por ruta:<br/>PropertyAd · PropertyListing · Category/…get-all<br/>Auth · crm · chats · brands · analytics · storage"]
        B3[("BD / colas / workers<br/>__no observables__")]
        B1 --- B2 --- B3
    end
    Front -->|"REST + Socket.IO"| Back
    Web["Web Nuxt"] --> Back
```

- **Frontend:** *feature-first* con capas livianas presentación→Riverpod→servicios→modelos
  (finding 04: sin dominio, casos de uso ni puertos ⇒ **no es Clean ni Hexagonal formal**).
- **Backend:** un único despliegue Express/Azure con módulos por familia de rutas =
  **monolito modular** en la frontera observable. Que por dentro sea hexagonal
  (puertos/adaptadores) o MVC/layers **no es determinable desde fuera**; no hay evidencia
  en ningún sentido. Sin `/api/docs`, swagger ni health públicos (404 verificado).
- **Satélites:** portal del corredor en Vercel (backend no confirmado), WASI (CRM externo),
  Firebase/Google/Mapbox, SMTP Microsoft 365, BCCR (tipo de cambio).

## 7. Sistema de ofertas (secuencia reconstruida de strings/modelo)

```mermaid
sequenceDiagram
    participant C as Cliente (UI: "comprador")
    participant S as PropertyOfferSheet (monto)
    participant API as prod-api /property-offers
    participant B as Corredor (BrokerOffersTab)
    C->>S: Hacer oferta (monto > 0, 2 decimales)
    S->>API: POST property-offers (createOffer)
    Note over API: offeredAmount · expirationDate · status=pendiente
    API-->>C: "Oferta enviada. Te avisaremos cuando el corredor responda."
    B->>API: GET property-offers/received
    alt Contraoferta
        B->>API: contraoferta (currentAmount)
        API-->>C: "El corredor hizo una contraoferta…"
        C->>API: Aceptar / Rechazar / Contraofertar
    else Acepta directo
        B->>API: aceptar
    end
    API-->>C: "Tu oferta fue aceptada" / "acuerdo registrado con el comprador"
    Note over API,B: Se crea «negocio» (deal CRM) — sin contrato ni pago (finding 12)
    alt Caducidad / cancelación
        API-->>C: Expira (expirationDate) o Cancelada por el comprador
    end
```

## 8. ¿Backend-For-Frontend? No — backend compartido (+ patrones observables)

Un solo host sirve a la app **y** a la web con las mismas rutas/formas (sin versionado por
cliente): **no hay BFF** observable; es un *backend-for-all-clients* (monolito modular).
Las únicas llamadas fuera de `prod-api` son a terceros desde la propia app:
Firebase Auth, Google Places/Geocode, Nominatim, Mapbox (nativo/telemetría), WhatsApp/teléfono y Play (PairIP).

Patrones con respaldo en el binario (detalle y confianza en finding 17): **Facade**
(servicios), **Adapter** (`fromJson` ×79, platform-interfaces, importador WASI),
**Observer** (Riverpod/Socket.IO), **Singleton** (`DioClient` + providers), **Proxy** e
**Chain of Responsibility** (interceptores Dio / middleware Express), **Strategy**
(auths intercambiables), **State** (ciclo de oferta), **Mediator** (providers).

## 9. Despliegue

```mermaid
flowchart TB
    Play["Google Play<br/>AAB → splits por dispositivo<br/>arm64 · es · xhdpi · stamp STAMP_TYPE_DISTRIBUTION_APK"]
    Az["Azure App Service<br/>cccbr-prod-api.azurewebsites.net<br/>(ARRAffinity · waws-…eastus2 · Express)"]
    Static["Storage bajo /api/storage/<br/>imported/wasi · imported/camara · brands · brokers"]
    WebHost["marketplace.camara.cr<br/>(Cloudflare delante: cdn-cgi/rum)"]
    Vercel["cccbr-property-manager.vercel.app<br/>(portal asociados, string en app)"]
    Pair["PairIP (Play)<br/>licencia en attachBaseContext<br/>firma de distribución Google"]
    Play --> Movil["App instalada<br/>base + splits"]
    Movil --> Az
    WebHost --> Az
    Az --> Static
    Movil -.-> Vercel
```
