# Packet prm-xamplify — xAmplify PRM open-source (clonar en /tmp/opencode)

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, app inmobiliaria CR de alquiler/venta largo plazo).
- Pregunta madre: ¿qué significa que CCCBR pierda campos WASI (`private_area`/unidades,
  `for_transfer`, dual venta+alquiler, fotos 360, owner/comisión, `id_property`)?
  Este slice NO responde eso: mide qué hacen los sistemas de Property Rental Management
  contra ese gap.
- Tu slice: SOLO xAmplify (ojo: PRMcore/xAmplify puede ser "Partner Relationship Management",
  no Property — determiná cuál es y decilo explícitamente).

## Fuentes (únicas)
- https://xamplify.com/open-source-prm/
- https://github.com/xamplify/xAmplify-prm-core/tree/main/xamplify-prm
- https://github.com/xamplify/xAmplify-PRM-UI

## Método obligatorio
- Cloná AMBOS repos SOLO en /tmp/opencode (ej. /tmp/opencode/xamplify-prm-core y
  /tmp/opencode/xamplify-prm-ui), shallow (depth 1). Nunca clones dentro del repo rea-practice.
- Scrapling para la web (`work/scrapling-venv/bin/python`); webfetch como fallback documentado.
- Del código clonado: stack, estructura de módulos/paquetes, entidades de dominio (leé modelos/
  migraciones/controllers), licencia, actividad (últimos commits), qué falta para correrlo.
- Guardá textos web en `website/docs/labs/prm-research/prm-xamplify/raw/`. No edites ningún otro archivo.

## Entregable: website/docs/labs/prm-research/prm-xamplify/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets) — incluye veredicto: ¿Property Rental o Partner Relationship?
2. Fuentes: tabla URL/repo | método | estado | artefacto (rutas clonadas).
3. Dominio modelado en el código: entidades relacionadas con propiedades/inquilinos/rentas/
   pagos/mantenimientos/socios (nombres exactos de clases/tablas).
4. Arquitectura y madurez: stack, licencia, tests, actividad git, huecos obvios.
5. Relevancia CCCBR/gap: ¿sus entidades cubren `private_area`/unidades, dual venta+alquiler,
   owner/comisión, id externo? Comparación campo a campo breve.
6. Límites de evidencia. Veredicto en 3 líneas. Cerrar con `PRM_XAMPLIFY_DONE`.
