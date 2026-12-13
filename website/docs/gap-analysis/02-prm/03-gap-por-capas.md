---
title: Gap CCCBR por capas
sidebar_label: Gap CCCBR por capas
sidebar_position: 3
---

# Gap CCCBR por capas

1. **Inventario** (el gap WASI): sin `private_area`/unidades, sin dual venta+alquiler,
   sin `for_transfer`, sin metadatos de foto (posición/360/ids), sin owner en DTO,
   sin `id_property` externo estable. Todo sistema serio presupone este inventario limpio;
   sin identidad externa ni superficies fieles no hay «unidad» sobre la que operar.
2. **Transacción**: sin contrato/e-signature de arrendamiento, sin depósito/garantía
   documentado, sin pago de renta ni invoicing. CCCBR se detiene en
   contacto/ofertas/chat. (Chozi expone `deposit` como dato, sin flujo de cobro;
   Lendara modela escrow de inversión, no contrato con inquilino.)
3. **Operación post-firma**: sin pipeline formal de leads/tours/screening, sin lease
   admin, sin accounting, sin mantenimiento/work orders, sin tenant portal,
   sin renovaciones.
4. **Revenue**: `rentPrice` fijo; sin calendario de precios, sin tiers por duración
   de contrato, sin min-stay, sin datos de mercado por zona que justifiquen el precio.
   PriceLabs y el Grok Bot prueban el mecanismo (descuento por duración; repricing
   acotado min/max), pero en hospitalidad nocturna/STR.

**Veredicto de la capa**: el gap no es «falta un campo», es que CCCBR es un marketplace
de discovery/contacto/ofertas/chat y las capas 2–4 completas de un PRM no existen
en su superficie observada.
