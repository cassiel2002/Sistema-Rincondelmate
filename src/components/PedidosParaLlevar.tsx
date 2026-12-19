import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Producto, PedidoItem } from '../types';
import { addVenta, descontarStockPedido } from '../services/firebase';
import RemitoModal from './RemitoModal';
import ProductPicker from './pedido/ProductPicker';
import PedidoLineas from './pedido/PedidoLineas';
import {
  agregarAlPedido,
  cambiarCantidadPedido,
  cambiarPrecioPedido,
  formatoPesos,
  totalPedido,
  unidadesPedido
} from './pedido/pedidoUtils';

const PedidosParaLlevar: React.FC = () => {
  const { productos, addVenta: addVentaStore, setProductoStock } = useStore();
  const [pedido, setPedido] = useState<PedidoItem[]>([]);
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'transferencia'>('efectivo');
  const [showRemito, setShowRemito] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Protección contra toques dobles al agregar (300 ms, igual que antes)
  const bloqueadoRef = useRef(false);
  const pedidoRef = useRef<HTMLDivElement>(null);

  const agregarProducto = (producto: Producto) => {
    if (bloqueadoRef.current) return;
    bloqueadoRef.current = true;
    setPedido(prev => agregarAlPedido(prev, producto));
    if ('vibrate' in navigator) navigator.vibrate?.(8);
    window.setTimeout(() => { bloqueadoRef.current = false; }, 300);
  };

  const total = totalPedido(pedido);
  const unidades = unidadesPedido(pedido);

  const handleSubmit = async () => {
    if (isSubmitting) return; // evita registrar la venta dos veces
    if (pedido.length === 0) {
      alert('Agrega al menos un producto al pedido');
      return;
    }

    setIsSubmitting(true);
    try {
      const ventaData = {
        tipo: 'para_llevar' as const,
        detalles: pedido,
        total,
        metodoPago,
        hora: new Date()
      };

      // Primero se registra la venta; el stock se descuenta después
      const docRef = await addVenta(ventaData);
      addVentaStore({ id: docRef.id, ...ventaData });

      const stocks = await descontarStockPedido(pedido);
      stocks.forEach(({ productoId, stock }) => setProductoStock(productoId, stock));

      setPedido([]);
      setMetodoPago('efectivo');
      alert('✅ Pedido completado exitosamente y registrado en ventas');
    } catch (error) {
      console.error('Error saving pedido:', error);
      alert('Error al guardar el pedido');
    } finally {
      setIsSubmitting(false);
    }
  };

  const limpiarPedido = () => {
    setPedido([]);
    setMetodoPago('efectivo');
  };

  const verPedido = () => pedidoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const botonGuardar = (
    <button
      type="button"
      onClick={handleSubmit}
      disabled={isSubmitting || pedido.length === 0}
      aria-busy={isSubmitting}
      className="btn-primary shrink-0 px-5 py-3 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isSubmitting ? '⏳ Guardando...' : '💾 Guardar'}
    </button>
  );

  return (
    <div className="space-y-6 pb-28 lg:space-y-8 lg:pb-0">
      <div className="flex items-center gap-3">
        <ShoppingCart className="h-7 w-7 text-blue-400 sm:h-8 sm:w-8" />
        <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">📦 Para Llevar</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Panel de Productos */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          className="card"
          aria-label="Productos"
        >
          <h2 className="mb-4 text-xl font-bold text-slate-100">🍽️ Productos</h2>
          <ProductPicker
            productos={productos}
            pedido={pedido}
            onAgregar={agregarProducto}
            gridClassName="lg:max-h-[60vh] lg:overflow-y-auto lg:pr-1"
          />
        </motion.section>

        {/* Panel del Pedido */}
        <motion.section
          ref={pedidoRef}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
          className="card scroll-mt-4"
          aria-label="Pedido actual"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-100">🛒 Pedido</h2>
            {pedido.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRemito(true)}
                  className="chip-tap flex items-center gap-1.5 rounded-lg bg-slate-600 px-3 py-2.5 text-sm text-white hover:bg-slate-500"
                >
                  🧾 Remito
                </button>
                <button
                  type="button"
                  onClick={limpiarPedido}
                  className="chip-tap flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2.5 text-sm text-white hover:bg-red-700"
                >
                  <X className="h-4 w-4" /> Limpiar
                </button>
              </div>
            )}
          </div>

          <PedidoLineas
            pedido={pedido}
            onCambiarCantidad={(id, c) => setPedido(prev => cambiarCantidadPedido(prev, id, c))}
            onCambiarPrecio={(id, p) => setPedido(prev => cambiarPrecioPedido(prev, id, p))}
          />

          {pedido.length > 0 && (
            <div className="mt-5 space-y-4 border-t border-slate-600 pt-5">
              <fieldset>
                <legend className="mb-2 block text-sm font-medium text-slate-300">💳 Método de pago</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(['efectivo', 'transferencia'] as const).map(m => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={metodoPago === m}
                      onClick={() => setMetodoPago(m)}
                      className={`chip-tap rounded-xl border px-3 py-3 font-medium ${
                        metodoPago === m
                          ? 'border-blue-400 bg-blue-600 text-white'
                          : 'border-slate-600 bg-slate-700 text-slate-200 hover:bg-slate-600'
                      }`}
                    >
                      {m === 'efectivo' ? '💵 Efectivo' : '🏦 Transferencia'}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* En escritorio el total y el botón van acá; en el celular en la barra fija */}
              <div className="hidden items-center justify-between gap-4 lg:flex">
                <div>
                  <p className="text-sm text-slate-400">Total</p>
                  <p className="text-3xl font-bold tabular-nums text-emerald-400">{formatoPesos(total)}</p>
                </div>
                {botonGuardar}
              </div>
            </div>
          )}
        </motion.section>
      </div>

      {/* Barra inferior fija en celular */}
      <AnimatePresence>
        {pedido.length > 0 && (
          <motion.div
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            exit={{ y: '110%', transition: { duration: 0.18 } }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className="mobile-action-bar fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-slate-700 bg-slate-900/95 px-4 pt-3 backdrop-blur lg:hidden"
          >
            <button type="button" onClick={verPedido} className="min-w-0 flex-1 text-left" aria-label="Ver pedido">
              <span className="block text-xs text-slate-400">
                {unidades} {unidades === 1 ? 'producto' : 'productos'} · {metodoPago === 'efectivo' ? 'Efectivo' : 'Transferencia'}
              </span>
              <span className="block text-2xl font-bold tabular-nums text-emerald-400">{formatoPesos(total)}</span>
            </button>
            {botonGuardar}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de Remito */}
      <AnimatePresence>
        {showRemito && pedido.length > 0 && (
          <RemitoModal
            titulo="Pedido Para Llevar"
            pedido={pedido}
            total={total}
            metodoPago={metodoPago}
            hora={new Date()}
            onClose={() => setShowRemito(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PedidosParaLlevar;
