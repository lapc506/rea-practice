# 10 — Filtros de categorías: web (59) vs app Flutter (8) — misma API, distinta presentación

> Pregunta del usuario sobre la URL web
> `…/clasificados?province=heredia&typeOperation=alquiler&categoryIds=23&brandIds=1&sortBy=price-low`.
> Herramientas: Chrome DevTools MCP (red/DOM en vivo) + endpoint público del catálogo.
> **No se usó ninguna credencial**: todo lo consultado es público (200 sin auth). Nunca pegues tu contraseña en el chat.

## Lo que hace la WEB (Nuxt, mismo host `cccbr-prod-api`)

Al cargar la URL, la web llama (redcapturada con DevTools MCP):

| Endpoint | Para qué |
|---|---|
| `GET /api/PropertyAd/active/categories?brandIds=1&province=Heredia&typeOperation=Alquiler` | Conteos por categoría **en el contexto filtrado** |
| `GET /api/PropertyAd/catalog-counts?typeOperation=Alquiler&categoryIds=23&brandIds=1&province=Heredia` | Contadores de pestañas (`all:11, featured:0, new:2, promotion:0`) |
| `GET /api/PropertyAd/smart-search?…&categoryIds=23…` | El listado (11 resultados) |

Respuesta real de `active/categories`: `{"total":107,"counts":{"23":11,"24":13,"29":53,"71":1,"74":1,"76":8,"77":20}}`

La lista completa de nombres viene del catálogo (`Category/get-all`, idéntico al de la app, abajo).
La web renderiza **las 59 categorías A–Z con su conteo** — incluidos los ceros — cruzando IDs↔nombres:

| ID | Categoría (web) | Anuncios en Heredia·Alquiler·HELCOR |
|---:|---|---:|
| 23 | Apartamento *(seleccionada)* | 11 |
| 24 | Casa Independiente | 13 |
| 29 | Local Comercial | 53 |
| 71 | Edificio | 1 |
| 74 | Lote comercial | 1 |
| 76 | Bodega | 8 |
| 77 | Oficina | 20 |
| — | las otras 52 | 0 |

Nota: `categoryIds=23` ⇒ **Apartamento** (11 calza exacto con «Mostrando 11 de 11»).

## Lo que hace la APP (Flutter)

Su hoja de filtros (verificada en el teléfono: Explorar → Filtros → CATEGORÍA) muestra **solo 8**:

`Casa` · `Apartamento` · `Casa en condominio` · `Casa independiente` · `Lote residencial` · `Finca` · `Local comercial` · `Oficina`

Evidencia en `libapp.so`: cada etiqueta existe **exactamente una vez** como string Dart
(`Casa`, `Apartamento`, `Casa en condominio`, `Casa independiente`, `Lote residencial`, `Finca`,
`Local comercial`, `Oficina`) — están **horneadas en el código**, no renderizadas desde el nombre
del API (nótese la capitalización distinta: app «Casa en condominio» vs API «Casa en Condominio»).

Mapeo etiqueta app → catálogo API (por coincidencia de nombre sin distinguir mayúsculas):

| Chip app | ID API | Nombre API |
|---|---:|---|
| Apartamento | 23 | Apartamento |
| Casa en condominio | 27 | Casa en Condominio |
| Casa independiente | 24 | Casa Independiente |
| Lote residencial | 73 | Lote residencial |
| Finca | 83 | Finca |
| Local comercial | 29 | Local Comercial |
| Oficina | 77 | Oficina |
| **Casa** | **sin coincidencia exacta** | — (no existe «Casa» pelado en el catálogo) |

«Casa» a secas es una etiqueta agrupadora/alias definida en Dart: o mapea a un conjunto de
subtipos `Casa *` (ids 24/27/33/34/69…), o a una categoría padre inactiva que `get-all` no
devuelve. Resolver el conjunto exacto requiere Fase 2 (ver el `categoryIds` real en el
`smart-search` al aplicar solo «Casa») o Blutter.

## La fuente común: `GET /api/Category/get-all` (público, 200)

Devuelve **59 categorías activas** (`id_Category`, `name`, `isActive`) — la misma lista que
pinta la web y de la que la app corta su selección de 8. El modelo Dart lo confirma:
`CategoryOption.fromJson` (campos `id_Category`/`categoryName`), servicio
`catalog_service.dart`, y el endpoint entre los `get-all` de catálogos del snapshot.
La taxonomía larga delata su origen WASI: subtipos hiper-específicos
(«Finca en Producción», «Casa de Playa»…) e incluso una clave cruda sin normalizar
(`lote_residencial_/_comercial`, id 72).

## Conclusión

**No son dos taxonomías distintas: es la misma API con dos contratos de presentación.**

- **Web (desktop):** explorador completo de la taxonomía: 59 categorías A–Z con conteos de
  faceta en el contexto actual (de ahí los ceros: HELCOR en Heredia·alquiler no tiene anuncios
  en «Isla» ni «Finca ganadera», entre otras 45).
- **App (móvil):** *shortlist* curada de 8 categorías principales como chips, sin conteos —
  decisión de UX móvil, con etiquetas propias en Dart.
- Es probable que el flujo de **publicación** en la app (`PublicationCategoryStep`) sí use el
  catálogo completo (un broker necesita el subtipo exacto) — hipótesis por nombre de clase,
  sin confirmar hasta Fase 3.
