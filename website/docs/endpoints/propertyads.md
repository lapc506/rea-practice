---
id: propertyads
title: PropertyAd (anuncios)
sidebar_position: 2
---

# PropertyAd — anuncios clasificados

Entidad central del marketplace: un **PropertyAd** es el anuncio que un corredor publica sobre
un **PropertyListing** (a veces importado de WASI como `IMP-<id>-26`, ver finding 09).

## Observados en red (web, 2026-12-13)

| Endpoint | Parámetros / respuesta |
|---|---|
| `GET /PropertyAd/smart-search` | `page, pageSize, sortBy (price-low…), typeOperation (Alquiler…), categoryIds, brandIds, province` → listado de clasificados |
| `GET /PropertyAd/active/categories` | `brandIds, province, typeOperation` → `{"total":107,"counts":{"23":11,"24":13,…}}` (facetas por categoría en el contexto) |
| `GET /PropertyAd/catalog-counts` | `typeOperation, categoryIds, brandIds, province` → `{"all":11,"featured":0,"new":2,"promotion":0}` |
| `GET /PropertyAdLikes/summary` | `adIds=…&adIds=…` → conteos de «Me gusta» por anuncio |
| `GET /marketplace/presence` | `ids=<brokerIds>` → última conexión/presencia de agentes |

## Detectados en strings de la app (método por confirmar en Fase 2)

| Ruta | Lectura probable |
|---|---|
| `PropertyAd/featured` | Destacados de Home |
| `PropertyAd/ai-search` · `PropertyAd/smart-search/map` | Búsqueda IA y modo mapa |
| `PropertyAd/by-broker/` · `PropertyAd/by-property/` · `PropertyAd/my-ad/` | Anuncios por corredor / por propiedad / míos |
| `PropertyAd/views` · `PropertyAd/stats/province` | Vistas y estadísticas |
| `PropertyAd/chat/conversations` · `PropertyAd/chat/search` · `PropertyAd/conversation/` | Conversaciones ligadas al anuncio |
| `PropertyAd/publication-import` · `/access` | Importación de propiedades (WASI) |
| `PropertyAd/publication-review` · `/draft` | Revisión/publicación con borrador |
| `PropertyAdLikes/my-liked-ads` · `/summary` | Me gusta del usuario |
| `opportunities/marketplace/` · `opportunities/customer-requests` | Oportunidades del marketplace |

## Almacenamiento de archivos

Las fotos/documentos se sirven desde el mismo host:
`GET /api/storage/imported/wasi/properties/<impId>/<hash>.jpeg`,
`/api/storage/imported/camara/properties/…`, `/api/storage/brands/<id>/logo/…`,
`/api/storage/brokers/photos/…` (observado en HTML de fichas).
