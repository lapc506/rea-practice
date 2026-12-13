# Packet prm-market — Paisaje de mercado PRM (RealPage, Investopedia, PRMCore, Zinfi, RPM-Pro)

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, app inmobiliaria CR de alquiler/venta largo plazo).
- Pregunta madre: ¿qué significa que CCCBR pierda campos WASI (`private_area`/unidades,
  `for_transfer`, dual venta+alquiler, fotos 360, owner/comisión, `id_property`)?
  Este slice NO responde eso: mide qué hacen los sistemas de Property Rental Management
  contra ese gap.
- Tu slice: SOLO estas fuentes de mercado. OJO trampa semántica: "PRM" puede ser
  Property Rental Management O Partner Relationship Management — clasificá cada fuente.

## Fuentes (únicas)
- https://www.realpage.com/blog/what-is-a-property-management-crm/
- https://www.investopedia.com/the-best-rental-property-management-software-11688695
- https://prmcore.com/
- https://www.zinfi.com/glossary/what-is-saas-prm/
- https://rpm-pro.com/long-term-rental-property-management.php

## Método obligatorio
- Scrapling primero (`work/scrapling-venv/bin/python`); webfetch/Chrome MCP solo fallback documentado.
- Guardá textos en `website/docs/labs/prm-research/prm-market/raw/`. Sin credenciales. No edites otros archivos.

## Entregable: website/docs/labs/prm-research/prm-market/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets) — incluye mapa de homónimos PRM (Property vs Partner).
2. Fuentes: tabla URL | método | estado | fecha | artefacto | PRM = ¿qué significa acá?
3. Por fuente: qué producto/categoría describe, módulos que menciona (leasing, rent collection,
   mantenimiento, contabilidad, tenant portal, CRM/agentes, partners/resellers...).
4. Capacidades "esperables" de un PRM de alquiler largo plazo según estas fuentes (lista).
5. Relevancia CCCBR/gap: CCCBR hoy es discovery/contacto/ofertas/chat sin contrato/pago/depósito —
   ¿qué capacidades de esta lista le faltan? (solo contra lo que digan las fuentes).
6. Límites (marketing sin mecanismo, rankings sponsor, etc.). Veredicto 3 líneas.
   Cerrar con `PRM_MARKET_DONE`.
