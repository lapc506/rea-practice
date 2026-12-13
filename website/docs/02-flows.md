---
id: flows
title: Flujos reconstruidos
sidebar_position: 3
---

# Flujos reconstruidos

## Registro con Google + verificación por correo (observado 2026-12-13)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant A as App Flutter
    participant F as Firebase/Google
    participant P as cccbr-prod-api
    participant M as Correo (M365)
    U->>A: Registrarse con Google
    A->>F: signInWithIdp (identitytoolkit)
    A->>P: alta de cuenta / social-signin
    P->>M: correo "Confirma tu correo - CCCBR"
    Note over M: enlace marketplace.camara.cr/auth/verify-email?token=…&email=… (24 h)
    U->>P: verificar correo + login (Bearer)
```

## Búsqueda de alquileres (Happy path Heredia, Fase 1)

1. Arranque: catálogos (`Category/get-all`, …) + destacados (`PropertyAd/featured`).
2. Explorar: `smart-search` con `typeOperation=Alquiler`, categorías (8 chips en app / 59 en web), provincia/cantón.
3. Detalle: `get-property` + fotos desde `/api/storage/…`; mapa Mapbox + Google Places.
4. Contacto: **exige sesión** (sin redirección automática al login: hallazgo UX).
5. Chat/oferta: mensaje y/o `property-offers` → contraoferta → «negocio» CRM.
   **El contrato, el depósito y el pago ocurren fuera de la app.**

## Publicación por importación WASI (inferido de fichas IMP-*)

1. El corredor tiene la propiedad en su CRM **WASI**.
2. Importación (`publication-import`) crea un `PropertyListing` `IMP-<id>-26` con sus fotos en `/api/storage/imported/wasi/…`.
3. Revisión (`publication-review`) → se publica como `PropertyAd` (clasificado).
4. Riesgo detectado: **sin deduplicación** — la misma unidad importada dos veces genera dos clasificados activos (caso Torres Bambú 106, ids 3464/5306 + un tercero en la app).
