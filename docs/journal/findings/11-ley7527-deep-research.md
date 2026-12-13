# 11 — Deep research: ¿algún string o mención a la Ley 7527 en la app/web?

> Pregunta: ¿existe algún string o mención a la **«Ley 7527, Ley General de Arrendamientos
> Urbanos y Suburbanos»** (Costa Rica) en la APK de CCCBR o en su web pública?
> Método: búsqueda exhaustiva por variantes del nombre + términos legales asociados
> sobre **todos** los artefactos ya extraídos, con revisión manual de cada hit (falsos positivos incluidos).

## Resultado: **NO — cero menciones sustantivas**

### Superficies examinadas y conteos

| Superficie | Método | `7527` | Términos legales |
|---|---|---:|---|
| `libapp.so` (strings Dart, 72.141 líneas) | regex sobre `strings` completo | **0** | `arrendamientos urbanos` 0 · `Ley N°…` 0 · `arrendador` 0 · `inquilino` 0 · `desahucio` 0 · `código civil` 0 · `contrato` 0 · `depósito/garantía` 0 · `arrendamiento` 0 |
| DEX decompilado (JADX, 4.619 clases) | grep recursivo | 2 hits → **falso positivo** | 0 en `arrendador/inquilino/desahucio` |
| Recursos Apktool (`res/values/*.xml`) | grep `ley|arrend*` | 0 | 0 |
| Assets (`flutter_assets/`, `.env`, NOTICES) | grep recursivo | 0 | 0 |
| Web: detalle 3464 y 5306 + listado Heredia (HTML+payload SSR completos) | regex | hits → **falsos positivos** | `arrendador/inquilino/desahucio/depósito de garantía/Ley N` = **0** en las tres |
| Web: Términos y condiciones de `camara.cr` | lectura completa | — | genéricos («todas las leyes… legislación vigente», jurisdicción CR); **sin** mención a arrendamientos ni a la Ley 7527 — la página rige el sitio de *pagos* de trámites, no el marketplace |

### Los únicos hits de «7527» son ruido (verificado uno a uno)

1. **DEX:** campo `f7527c` en `p092u/a.java` — un arreglo de atributos de fuentes (`R.attr.font…`)
   generado por R8/JADX. Nada jurídico.
2. **Web (detalle):** coordenadas GPS de un anuncio relacionado: `9.9289302,-84.1387527`
   (la subcadena `7527` vive en el decimal de la longitud).
3. **Web (listado):** hash de imagen `…2075272c…` en una URL de foto.

### Lo más cercano que sí existe (contexto, no la ley)

- Strings Dart: `Privacidad` ×2 y `Consejos de seguridad` ×1 — textos genéricos de UI/seguridad
  (los «Consejos de seguridad» tipo *no envíes dinero por adelantado* visibles en las fichas).
  Los 23 hits de `/legal/` son falsos positivos de librerías (`Illegal IPv6…`, `illegal-codepoint…`).
- En el payload web aparece **una** mención a «Depósito» dentro de la *descripción de un anuncio
  relacionado* redactada por un corredor («Precio de Alquiler: $1.050 + Depósito…») — texto libre
  del anunciante, no una referencia normativa.

### Límites honestos del «cero»

1. **Contenido dinámico del servidor:** las descripciones de los anuncios las escriben los
   corredores (HTML libre, widget `html_description`): un anuncio concreto *podría* citar la ley
   en su descripción. Se revisaron las fichas 3464/5306 y el payload completo del listado de
   Heredia (11 anuncios + relacionados): cero. No se auditaron los miles de anuncios restantes.
2. **Strings construidos en runtime:** texto armado por concatenación en Dart no siempre aparece
   como línea completa en `strings`; aun así, un literal `7527` o `arrendador` como token
   independiente habría aparecido. Riesgo residual bajo.
3. **PDFs/flyers generados en el teléfono** (`property_pdf_service`, `property_flyer`): sus
   plantillas están en el mismo snapshot — sin rastro legal en los strings.
4. La captura de Fase 1 es TLS cifrado: no puede confirmar contenido legal en payloads.
   **La Fase 2 (SSL en claro) sí:** al interceptar `smart-search`/`get-property`, un grep sobre
   el JSON de *todos* los anuncios cargados cerraría esta pregunta a nivel de datos.

### Contexto (sin inventar artículos)

La Ley 7527 es la ley general costarricense de arrendamientos urbanos y suburbanos invocada
por su título completo en la pregunta del usuario; esta investigación **no** reproduce su texto
(la herramienta de búsqueda web del entorno devolvió HTTP 402 y los buscadores alternativos
bloquearon; las URL oficiales adivinadas dieron 404 — registrado para no afirmar de memoria).

## Conclusión

En todo el material examinable —binario Dart (72k strings), DEX decompilado, recursos, assets,
las tres páginas web completas y los términos de la cámara— **no existe ningún string ni mención
a la Ley 7527 ni a su vocabulario jurídico** (`arrendador`, `inquilino`, `desahucio`, `depósito de
garantía`, `contrato` de arrendamiento: todos en cero). La app se limita a mostrar el inventario
(precio, specs, contacto); cualquier protección legal al arrendatario simplemente **no se surfacea**
en el cliente hoy. Confirmación definitiva a nivel de payloads: Fase 2.
