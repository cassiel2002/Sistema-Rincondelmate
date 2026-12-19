# Plan de Sprints — Remito para Mesas y Para Llevar

Documento de seguimiento. Marcar con [x] cuando un sprint quede terminado y verificado.

## Alcance
- Remito informativo (NO fiscal, NO factura) para mesas y pedidos para llevar.
- Impresión simple vía navegador (`window.print()` + CSS `@media print`).
- Edición de precios también en Pedidos Para Llevar (hoy solo existía en Editar Pedido de mesa).

---

## Sprint 1 — Diseño y estructura base
- [x] Definir campos del remito: negocio, mesa/cliente, fecha/hora, detalle de productos, total, método de pago, aclaración "no válido como factura".
- [x] Crear `RemitoModal.tsx` con props genéricas reutilizables para mesa y para llevar.

## Sprint 2 — Conectar datos reales
- [x] Renderizar datos reales (`pedido`, `total`, `nombreCliente`, `metodoPago`, `hora`, `numeroMesa`).
- [x] Manejar casos sin nombre de cliente, sin método de pago (pedido en curso), pedido largo con scroll.

## Sprint 3 — Botón de acceso desde Dashboard
- [x] Botón "🧾 Ver Remito" en tarjetas de mesa cuando `mesa.pedido.length > 0`.
- [x] Cableo de estado (`selectedMesaRemito`, `showRemitoModal`) en `Dashboard.tsx`.

## Sprint 4 — Estilos de impresión (CSS)
- [x] Reglas `@media print` en `index.css` para imprimir solo el remito.
- [x] Botón "🖨️ Imprimir" funcional con `window.print()`.

## Sprint 5 — Edición de precios en Pedidos Para Llevar
- [x] Agregar input de precio unitario editable en el carrito de `PedidosParaLlevar.tsx` (mismo patrón que `EditarPedidoModal`).
- [x] Botón "🧾 Ver Remito" para el pedido para llevar actual (antes o después de guardar).

## Sprint 6 — Soporte remito post-venta para llevar
- [ ] Permitir ver/reimprimir remito de una venta "para_llevar" ya registrada (desde `Ventas.tsx` / `VentaDetalleModal.tsx`).

## Sprint 7 — Integración con el flujo de cobro en mesas
- [ ] Acceso directo al remito desde `PedidoModal.tsx` y `EditarPedidoModal.tsx` antes de liberar la mesa.

## Sprint 8 — Formato ticket térmico (opcional)
- [ ] Set alternativo de estilos `@page { size: 80mm auto }` si se usa impresora térmica.

## Sprint 9 — Pulido visual y responsive
- [ ] Revisión mobile, scroll interno, animaciones consistentes con `framer-motion`.

## Sprint 10 — QA final y despliegue
- [ ] Prueba end-to-end: mesa → pedido → remito → impresión → liberar mesa. Ídem para llevar.
- [ ] Build de producción y despliegue.

---
*Sprints 1-5 implementados en esta iteración. Sprints 6-10 quedan pendientes para continuar.*
