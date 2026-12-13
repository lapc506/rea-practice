---
id: broker-publication
title: Broker · Publicación · Comunidad
sidebar_position: 4
---

# Broker, publicación y comunidad

> Detectado en strings de la app (métodos exactos por confirmar en Fase 2 — SSL en claro).

## PropertyListing (ficha madre del anuncio)

Actualización por campos (patrón `update-*`, sugiere edición parcial campo a campo):

`PropertyListing/get-property/`, `my-properties`, `my-property/`, `publications`,
`update-title`, `update-price`, `update-location`, `update-photos`, `update-video`,
`update-specs`, `update-amenities`, `update-description`, `update-land-use`,
`update-property-type`, `update-owner-info`, `update-social-url`, `update-label`,
`update-visibility`, `generate-pdf/`

## Publicación e importación

- `PropertyAd/publication-import` (+ `/access`): importar propiedades (origen WASI, `IMP-*`).
- `PropertyAd/publication-review` (+ `/draft`): revisión y borrador antes de publicar.
- `app-version/latest`: gate de actualización obligatoria de la app.
- Feature Dart `publication`: editor, flyer (PDF), import, rewards (`rewards/shares/`).

## Broker y su sitio web

- `brands/mine`, `brands/public/` — agencias (modeladas como *brands*): p. ej. HELCOR Real Estate = brand 1.
- `broker-website/properties`, `broker-website/settings`, `broker-website/settings/public/` — sitio público del corredor.
- `allies/properties`, `allies/request`, `allies/requests/sent|received`, `allies/suggestions`, `allies/status/bulk` — red de aliados entre corredores.
- `homogeneous-zones/at`, `homogeneous-zones/map` — zonas homogéneas sobre el mapa.
- Portal web del corredor (string en la app): `cccbr-property-manager.vercel.app/asociados/`.

## Analítica propia (observada en web)

`POST /analytics/session`, `POST /analytics/page-view`, `POST /analytics/event` (201).
