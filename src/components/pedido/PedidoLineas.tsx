import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { PedidoItem } from '../../types';
import { formatoPesos } from './pedidoUtils';

interface PedidoLineasProps {
  pedido: PedidoItem[];
  onCambiarCantidad: (productoId: string, cantidad: number) => void;
  /** Si se pasa, el precio unitario se puede editar (para descuentos o ajustes). */
  onCambiarPrecio?: (productoId: string, precio: number) => void;
  /** Pedido original de la mesa, para marcar lo nuevo y lo agregado. */
  pedidoOriginal?: PedidoItem[];
  vacioTexto?: string;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** Lista de productos del pedido con botones grandes de +/− (mínimo 44 px). */
const PedidoLineas: React.FC<PedidoLineasProps> = ({
  pedido,
  onCambiarCantidad,
  onCambiarPrecio,
  pedidoOriginal,
  vacioTexto = 'Tocá un producto para agregarlo'
}) => {
  if (pedido.length === 0) {
    return (
      <div className="py-10 text-center text-slate-400">
        <div className="mb-2 text-4xl" aria-hidden>🛒</div>
        <p>No hay productos en el pedido</p>
        <p className="text-sm">{vacioTexto}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      <AnimatePresence initial={false}>
        {pedido.map(item => {
          const original = pedidoOriginal?.find(o => o.productoId === item.productoId);
          const esNuevo = pedidoOriginal !== undefined && pedidoOriginal.length > 0 && !original;
          const agregado = original ? item.cantidad - original.cantidad : 0;

          return (
            <motion.li
              key={item.productoId}
              layout="position"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -24, transition: { duration: 0.16, ease: EASE_OUT } }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className={`flex items-center gap-3 rounded-xl border p-2.5 ${
                esNuevo
                  ? 'border-green-600 bg-green-800/70'
                  : agregado > 0
                    ? 'border-blue-600 bg-blue-800/70'
                    : 'border-slate-600 bg-slate-700'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-medium text-slate-100">{item.nombre}</p>
                  {esNuevo && <span className="shrink-0 rounded-full bg-green-500 px-1.5 text-[11px] text-white">Nuevo</span>}
                  {agregado > 0 && <span className="shrink-0 rounded-full bg-blue-500 px-1.5 text-[11px] text-white">+{agregado}</span>}
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-sm text-slate-300">
                  {onCambiarPrecio ? (
                    <label className="flex items-center gap-1">
                      <span className="sr-only">Precio unitario de {item.nombre}</span>$
                      <input
                        type="number"
                        inputMode="numeric"
                        step="1"
                        min="1"
                        value={Math.round(item.precioUnitario)}
                        onChange={(e) => {
                          const precio = parseInt(e.target.value, 10);
                          if (!isNaN(precio) && precio > 0) onCambiarPrecio(item.productoId, precio);
                        }}
                        onFocus={(e) => e.target.select()}
                        className="w-[4.5rem] rounded-md border border-slate-500 bg-slate-600 px-2 py-1 text-center text-base text-slate-100 focus:border-blue-500 focus:outline-none sm:text-sm"
                      />
                      <span className="hidden text-xs sm:inline">c/u</span>
                    </label>
                  ) : (
                    <span className="tabular-nums">{formatoPesos(item.precioUnitario)} c/u</span>
                  )}
                </div>
                <p className="mt-0.5 font-bold tabular-nums text-emerald-300">{formatoPesos(item.total)}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onCambiarCantidad(item.productoId, item.cantidad - 1)}
                  className="qty-btn bg-red-600 hover:bg-red-500"
                  aria-label={item.cantidad === 1 ? `Quitar ${item.nombre}` : `Restar uno de ${item.nombre}`}
                >
                  {item.cantidad === 1 ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                </button>
                <span className="w-8 text-center text-lg font-semibold tabular-nums text-slate-100" aria-live="polite">
                  {item.cantidad}
                </span>
                <button
                  type="button"
                  onClick={() => onCambiarCantidad(item.productoId, item.cantidad + 1)}
                  className="qty-btn bg-green-600 hover:bg-green-500"
                  aria-label={`Sumar uno de ${item.nombre}`}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
};

export default PedidoLineas;
