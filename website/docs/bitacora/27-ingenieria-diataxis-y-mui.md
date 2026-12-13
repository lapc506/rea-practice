# 27 — Ingeniería (Diátaxis) + patrón MUI completo con dark por default

> Cierre del Jidoka de navegación: el left sidebar de API Reference estaba
> fusionado con el de Docs/Arquitectura/Flujos porque todo vivía en un solo
> `tutorialSidebar` (el `...apiSidebar` generado + narrativa en la misma
> lista) y esos tabs eran links planos dentro de ese sidebar.

## Reestructura (validada por la usuaria)

- **API Reference** queda con sidebar propia (`apiSidebar`, solo el árbol
  OpenAPI generado). Sin docs narrativos mezclados.
- **Ingeniería** (nueva tab, reemplaza Docs + Arquitectura + Flujos) ordena
  lo narrativo según **Diátaxis**:
  - *Tutoriales*: `intro`
  - *Guías prácticas*: endpoints reconstruidos (catalogs, propertyads,
    auth-chat-crm, broker-publication, wasi-import)
  - *Explicación*: `flows`, `arquitectura`
  - *Labs*: categoría autogenerada adentro (sin tab propia)
- **Referencia** en Diátaxis es la propia API Reference; Explain/Guides del
  Gap Analysis siguen en su pestaña aparte ya validada. El resto del navbar
  (Gap Analysis, Competidores, Hipótesis Soroban, Bitácora) no cambió.
- Ningún archivo se movió: cambian solo `sidebars.js` y los items del navbar
  (de links `to:` a `docSidebar`). Rutas intactas.

## MUI: patrón completo del template, sin el template

Evaluado `namnguyenthanhwork/docusaurus-material-ui-template` (Docusaurus
3.7/React 18 + MUI 6): integra vía `Root` global con `ThemeProvider` +
`InitColorSchemeScript`, tema con `colorSchemes` light/dark y variables CSS,
y un `ColorModeToggle` puente que sincroniza ambos esquemas. No se adoptó
*kits* el template (downgrade de versión, blog/search ajenos, doble motor de
estilos Emotion+styled-components); se portó el patrón con MUI actual
(compatible con nuestro React 19):

- `src/theme/Root.js`: provider global + script de esquema con
  `defaultMode="dark"` + Roboto.
- `src/components/MuiTheme`: paleta propia (primario de marca `#202d59` y
  fondo oscuro `#12141c`), `colorSchemeSelector:"data"`.
- `src/theme/ColorModeToggle`: sincroniza el toggle de Docusaurus con
  `useColorScheme` de MUI.
- **Dark por default en ambos sistemas**: `colorMode` con `defaultMode` en
  dark y sin respetar el esquema del sistema operativo (el switch sigue disponible).
- **Infima**: sigue cargado por `preset-classic` y el theme OpenAPI (sus
  componentes internos lo requieren), pero deja de ser la fuente de verdad
  de *nuestro* CSS: `custom.css` ahora consume primero las variables
  `--mui-palette-*` (primario, fondos, texto, divider, acción hover) y deja
  Infima solo como fallback. Sacarlo por completo implicaría reemplazar
  el theme classic entero, fuera de alcance de este cambio.

Verificación: build verde; el HTML de entrada trae el script de
`data-mui-color-scheme` y la tab Ingeniería; rutas del sitio sin cambios.
