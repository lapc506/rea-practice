# 20 — Research PRM (5 workers herdr) y qué significan las pérdidas WASI→CCCBR

> Delegado con /subagents-opencode a 5 workers (`prm-cloudbeds`, `prm-pricelabs`,
> `prm-xamplify`, `prm-market`, `prm-webprop`; packets y ledger en
> `labs/prm-research/packets/` + `website/docs/labs/prm-research/07-ledger.md`).
> Síntesis integradora del controlador: `website/docs/labs/prm-research/index.md`.
> Método: Scrapling en los 5 slices (markitdown vía `uvx` solo para el PDF de Webprop);
> clones xAmplify únicamente en `/tmp/opencode/xamplify-prm-core` y `...-prm-ui`.
> Sin credenciales: la contraseña de cuenta ofrecida por chat **no** se recibió, guardó ni usó.

## Respuesta corta a las dos frases

1. **Áreas**: WASI guarda tres superficies con unidad propia (`area`, `built_area`,
   `private_area`; m²/cuadras/hectáreas/varas). CCCBR expone solo `landArea`/
   `constructionArea` como string con «m²» fijo → `private_area` y las unidades se pierden
   en el DTO (77 claves observadas, sin `privateArea` ni campos de unidad).
2. **Operación/fotos/owner/id**: `for_transfer` no tiene representación (Mode CCCBR =
   solo Venta/Alquiler); venta+alquiler simultáneos colapsan en un solo `typeOperation`;
   las fotos pierden `position`, marca 360 e ids de galería; el `owner` WASI y la comisión
   no llegan al payload público; y no hay `id_property` WASI expuesto (CCCBR reasigna
   `IMP-<id>-26`, sin clave externa verificable).

## ¿Dónde está el gap-analysis?

No hay un archivo llamado «gap-analysis»: el análisis es la tabla de mapeo de
`website/docs/labs/wasi-crawl/01-crawl-resultados.md` §4–§5 (destilada en el finding 19, puntos 3–4, y resumida
en `docs/arquitectura.md` / `website/docs/endpoints/05-wasi-import.md`).

## Veredicto PRM (por slice)

- **Cloudbeds**: RMS hotelero de corta estancia (PMS + Channel Manager + RMS), no PRM residencial.
- **PriceLabs**: sí cubre mid-term (descuento mensual 0–75 %, LOS pricing, min-stay `mid_term`;
  Customer API parseada: 37 paths/47 ops, `X-API-Key`), pero sobre calendario nocturno con PMS.
- **xAmplify**: **Partner** Relationship Management (cero entidades de propiedad en el código
  clonado); benchmark negativo + patrón de id externo por CRM. Zinfi es el mismo homónimo.
- **PRMCore**: lending para bridge lenders (`PropertyCore` recién anunciado 2027).
- **Mercado Property (RealPage/Investopedia/RPM Pro)**: CRM pre-lease + PMS post-lease
  (pipeline/tours/screening, contrato, cobro, accounting, mantenimiento, tenant portal);
  el depósito no aparece como módulo en el corpus.
- **Webprop (CR)**: CRM SaaS por suscripción US$29,99–99,99/mes vía Dodo Payments
  (factura con cédula jurídica, hoy sin IVA en CR), firma electrónica y MLS entre agencias;
  sin comisión % publicada ni módulo de administración de alquiler largo plazo.

**Conclusión**: CCCBR es marketplace de discovery/contacto/ofertas/chat; frente a un PRM
le faltan las capas de inventario fiel (gap WASI), contrato/pago, operación post-firma y
revenue por duración. Detalle y límites en `website/docs/labs/prm-research/index.md`.
