# 09 — Caso de estudio: el mismo apartamento publicado dos veces (Torres Bambú 106)

> Descubierto por el usuario en su happy path buscando alquileres en Heredia (2026-12-13).
> Fuentes: fichas públicas `marketplace.camara.cr/clasificados/3464` y `/5306` (captura de pantalla del usuario + fetch de ambas páginas).

## Comparación campo por campo

| Campo | `…/3464` | `…/5306` |
|---|---|---|
| Título | APARTAMENTO EN ALQUILER, HEREDIA, LAGUNILLA, TORRES BAMBÚ 106 | idéntico |
| Precio | ₡385.000 /mes | idéntico |
| Specs | 1 hab · 1 baño · 1 parq · 48 m² · Condominio Bambú 106 | idéntico |
| Agencia | HELCOR Real Estate — agencia de corredores (en la plataforma figura como *brand* 1, ver nota) | HELCOR Real Estate — agencia de corredores (*brand* 1) |
| Descripción (og:description) | «APARTAMENTO EN ALQUILER… Precio: ₡385.000 Mide: 48 m²…» | **idéntica** (199 chars comparados) |
| Fotos (24) | `…/api/storage/imported/wasi/properties/3522/<hash>.jpeg` | `…/api/storage/imported/wasi/properties/5365/<hash>.jpeg` — **mismos hashes** (og:image `f89b82be…` en ambas; galería 1–6 con nombres idénticos) |
| Origen | «Propiedad importada desde WASI» | «Propiedad importada desde WASI» |
| Código | **IMP-3522-26** | **IMP-5365-26** |
| Publicado | 26 de noviembre de 2026 («hace 17 días») | 12 de diciembre de 2026 («ayer») |
| Agente | Hellen Cordero Mora (detalle/155) | ANA LUCÍA GUTIÉRREZ BUSTAMANTE (detalle/1101) |
| Contacto WhatsApp | número distinto (el de la primera agente) | número distinto (el de la segunda agente) |

## Cómo es posible (mecánica probable, evidencia → hipótesis ordenadas)

1. **Importación WASI sin deduplicación (hipótesis fuerte).** Ambas fichas dicen «importada desde
   WASI» (el CRM inmobiliario) y llevan códigos `IMP-<id>-26` con correlativos distintos
   (3522 → 5365). Las fotos son los **mismos archivos** (mismo hash) almacenados dos veces bajo
   carpetas importadas distintas. El marketplace aparentemente crea un clasificado nuevo por cada
   registro importado, sin clave única anti-duplicado (dirección+unidad, hash de fotos, precio+specs).
   Alguien (otro agente de la misma marca) volvió a importar/publicar la misma unidad el 12-dic
   sin retirar la ficha del 26-nov.
2. **Relevos entre agentes de la misma agencia (compatible con 1).** HELCOR Real Estate es una
   agencia de corredores de bienes raíces que agrupa a ambas agentes: la segunda pudo retomar
   la captación y republicar; la ficha vieja nunca se desactivó.
   *Nota de terminología:* el marketplace modela a las agencias como `brands`
   (`brandIds=1`, `/marcas/helcor-real-estate`, `storage/brands/1/logo`) — es la etiqueta del
   sistema, no su naturaleza: HELCOR es una agencia inmobiliaria, no una marca de producto.
3. **Co-listing deliberado / competencia interna (sin evidencia de intención).** Nada en las fichas
   indica acuerdo de co-listing; a falta de prueba, no se afirma.

En los tres casos el defecto observable es del **marketplace**: dos anuncios activos, mismos datos,
distinto responsable y fecha — el consumidor ve dos veces la misma unidad (aquí al mismo precio,
por lo que el daño es confusión/duplicidad de inventario, no diferencia de precio).

## Actualización: hay al menos un tercer duplicado

En el feed de Inicio de la app (exploración 2026-12-13) la misma tarjeta aparece también
firmada por **CARLOS EDUARDO UMAÑA ARAYA** («Hace 19 días», mismo precio/título/HELCOR).
Es decir, además de 3464 (Hellen, 26-nov) y 5306 (Ana Lucía, 12-dic), existe un tercer anuncio
de la misma unidad por un tercer agente de la misma agencia. Refuerza la hipótesis de
importaciones WASI repetidas sin deduplicación ni baja de la ficha anterior.

## Conexión con la arquitectura ya documentada

- Encaja con el modelo de strings del finding 04: `PropertyListing` importado (`IMP-3522/5365`)
  + `PropertyAd` publicado por un broker, y el feature `publication_import` de la app.
- Confirma en vivo la Fase 1: las fotos se sirven desde
  **`cccbr-prod-api.azurewebsites.net/api/storage/imported/wasi/properties/<impId>/<hash>.jpeg`** —
  mismo host único, prefijo `/api/` incluido (coincide con el largo 45 de `API_BASE_URL`).

## Qué preguntaría la Fase 2/3 sobre esto

- En Blutter: ¿qué servicio dispara la importación (`publication_import_service`) y qué
  identificador de WASI trae el payload? ¿Existe algún chequeo de duplicado en el cliente?
- En Fase 2 (SSL): al abrir ambas fichas en la app, ¿el `GET` de detalle difiere solo en el id
  de anuncio, o el payload trae el mismo `propertyId` subyacente?
