# 12 — Dossier legal (aparte): la app no resuelve la intermediación del contrato de alquiler

> Documento separado del finding 11 (búsqueda de strings de la Ley 7527).
> Pregunta que responde: **¿qué partes del proceso de intermediación para negociar un
> contrato de alquiler de vivienda resuelve realmente `com.orbitas.cccbr_app`?**
> Evidencia: vocabulario completo de `libapp.so` (72.141 strings), features Dart recuperadas
> y comportamiento observado en Fase 1. No es asesoría legal; es análisis del producto.

## Veredicto en una línea

CCCBR es un **marketplace de descubrimiento y contacto** (buscar, mirar, chatear, ofertar un
monto y llevar un CRM de negocios del lado broker). **El contrato de alquiler —su negociación
jurídica, depósito, garantías, firma y pago— ocurre fuera de la app**, en el chat libre
(texto/voz/adjuntos), llamadas y WhatsApp. Ni siquiera aparece la palabra «arrendamiento»
en la UI: el vocabulario es «Alquiler», «oferta», «negocio».

## Mapa del proceso, paso a paso

| Paso del alquiler | ¿La app lo resuelve? | Evidencia |
|---|---|---|
| 1. Buscar / filtrar / comparar | ✅ Sí | Explore+mapa, filtros (finding 10), fotos, specs, precio por mes |
| 2. Contactar al corredor | ✅ Sí (con fricción) | Chat interno, llamar, WhatsApp externo; **gate de login sin redirección** (finding 08, hallazgo UX) |
| 3. Coordinar una visita | ⚠️ Parcial / informal | En chat existe una frase tipo plantilla («…disponible para visitar este fin de semana?»); las **citas formales** (`Crear cita`, control de solapamiento `sin citas este día`) viven en el CRM del broker (`appointments_tab`), no como flujo guiado del cliente |
| 4. Negociar el precio | ⚠️ Parcial, orientado a venta | **Sistema de ofertas**: `Enviar oferta`, `Contraofertar`, `Aceptar oferta`, `Cancelar oferta`, `Monto de la oferta/ofrecido/acordado`, campo `expirationDate` en el modelo. Pero el lenguaje es de compraventa: «Contraoferta **del corredor**… responde el **comprador**», «Hay un **acuerdo registrado con el comprador**». No hay campos de alquiler (depósito, plazo, garantías) |
| 5. Registrar el acuerdo | ⚠️ Solo como CRM | Al aceptar se crea un «**negocio**»: `Crear negocio`, `Cerrar negocio`, `Historial de negociación`, `Monto en negociación`, `Negocio sin nombre`. Es una carpeta comercial del broker, **no un contrato** |
| 6. Contrato de arrendamiento | ❌ **No existe** | `contrato` = **0** strings · `firma digital/electrónica` = **0** (los 22 hits de `firma` son «**Confirma**… tu contraseña/correo») · sin plantillas, sin generación de documento, sin firma |
| 7. Depósito / garantía | ❌ **No** | `depósito` = 0 y `garantía` = 0 en todo el snapshot. Solo aparece en **texto libre de anuncios** escritos por corredores (ej. payload web: «$1.050 **+ Depósito**») — sin campo estructurado ni referencia normativa |
| 8. Pago (depósito / primera mensualidad / rentas) | ❌ **No** | `pago`, `pagar`, `SINPE`, `transferencia` = **0**. El dinero se mueve fuera de la plataforma; por eso la ficha advierte «No envíes dinero por adelantado… Reúnete en lugares públicos» (consejos genéricos de marketplace, incluso con verbo «comprar» en fichas de alquiler) |
| 9. Entrega e inventario del inmueble | ❌ **No** | `entrega`, `llaves` = 0. «Inventario» en la app = inventario *de propiedades publicables* del broker, no acta de estado del inmueble |
| 10. Marco legal visible | ❌ **No** | Ley 7527 y todo su vocabulario = **0** (finding 11). Ni un enlace informativo en las fichas de alquiler |

Lo que sí hay de «documentos» es otra cosa: el broker puede adjuntar **planos y documentos al
anuncio** (`PublicationCategoryStep`, «Selecciona una imagen o un documento PDF, DOC o DOCX»),
el chat admite adjuntos (fotos/video/audio/notas de voz) y el `property_pdf_service` genera
**flyers/PDF de marketing** de la propiedad. Nada de eso es un contrato.

## La asimetría broker ↔ cliente

El grueso del producto es del lado del corredor: portafolio, contactos/deals/citas del CRM,
editor de anuncios, importación WASI/publicación, flyers, sitio web del broker
(`broker-website/settings`), zonas homogéneas. Para el cliente la app es descubrimiento +
contacto + chat + monto ofertado. La «intermediación» queda así **delegada al chat libre y a
canales externos (llamada/WhatsApp)**: el corredor negocia a mano, y la plataforma solo
registra que hubo una oferta y un «negocio».

## Qué implicaría cerrar el hueco (observaciones de producto, no consejo legal)

1. **Oferta de alquiler estructurada:** monto mensual ofertado + depósito propuesto + plazo,
   con la contraoferta del corredor sobre esos mismos campos (hoy el monto es el único campo).
2. **Contrato asistido:** plantilla que genere el documento (PDF) con las partes, el precio,
   el plazo y el depósito pactados, descargable desde la app — sin firma electrónica integrada al menos.
3. **Info legal contextual:** en la ficha de alquiler, un resumen/enlace a la Ley 7527
   (depósito, obligaciones) — hoy la palabra «arrendamiento» ni aparece.
4. **Visita agendable del lado cliente** reutilizando el CRUD de citas que ya existe para el broker.
5. **Registro de pago fuera de la app** como constancia (monto/fecha/comprobante adjunto al
   «negocio»), sin custodiar dinero.
6. **Checklist de entrega** (estado del inmueble, lectura de medidores, llaves) adjunta al negocio.

## Límites

- Ausencia en strings del cliente ≠ garantía de ausencia en el servidor: la API podría exponer
  campos que esta versión de la app no usa (se confirmaría en Fase 2 con los payloads en claro).
- «Ofertas» podría funcionar igual para alquiler (monto mensual) aunque su lenguaje sea de
  compraventa; lo que no existe en ningún caso es el paso contractual posterior.
- Este dossier describe el producto; no interpreta la ley ni recomienda conductas legales.
