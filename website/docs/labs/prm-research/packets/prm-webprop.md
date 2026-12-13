# Packet prm-webprop — Webprop (Costa Rica): agencias, pricing y deck PDF

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, app inmobiliaria CR de alquiler/venta largo plazo,
  foco exploratorio Heredia alquiler).
- Pregunta madre: ¿qué significa que CCCBR pierda campos WASI (`private_area`/unidades,
  `for_transfer`, dual venta+alquiler, fotos 360, owner/comisión, `id_property`)?
  Este slice NO responde eso: mide qué hace un PRM local CR contra ese gap.
- Tu slice: SOLO Webprop.

## Fuentes (únicas)
- https://webprop.co.cr/real-estate-agencies/rpm-vacation-rentals-real-estate-tamarindo
- https://webprop.co.cr/pricing
- https://wprop-static.net/marketing/decks/co_cr/webprop-billing-co-cr-en-US.pdf

## Método obligatorio
- Scrapling para las páginas (`work/scrapling-venv/bin/python`); webfetch fallback documentado.
- PDF: convertilo con microsoft/markitdown si está disponible (`markitdown` en PATH, o
  `work/scrapling-venv/bin/python -m markitdown`, o uvx). Verificá qué hay; si ninguna vía
  funciona, usá pdftotext y decilo. Guardá salida en
  `website/docs/labs/prm-research/prm-webprop/raw/webprop-billing-deck.md` y el PDF original descargado.
- Sin credenciales. No edites ningún otro archivo.

## Entregable: website/docs/labs/prm-research/prm-webprop/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets), foco: ¿vacation rentals Tamarindo vs alquiler largo plazo?
2. Fuentes: tabla URL | método | estado | fecha | artefacto.
3. Producto según fuentes: módulos/features para agencias, pricing (planes/montos/moneda),
   billing/comisiones si el deck lo detalla (transcribí montos/porcentajes exactos con cita).
4. Relevancia CCCBR/gap en CR: modelo de cobro a agencias vs CCCBR; ¿qué capacidad local
   (facturación, contratos, pagos) no tiene CCCBR según estas fuentes?
5. Límites. Veredicto en 3 líneas. Cerrar con `PRM_WEBPROP_DONE`.
