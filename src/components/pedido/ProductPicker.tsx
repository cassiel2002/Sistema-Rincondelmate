import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, X } from 'lucide-react';
import { PedidoItem, Producto } from '../../types';
import { categoriasDisponibles, filtrarProductos, formatoPesos } from './pedidoUtils';

interface ProductPickerProps {
  productos: Producto[];
  pedido: PedidoItem[];
  onAgregar: (producto: Producto) => void;
  /** Clases extra para el contenedor de la grilla (p. ej. alto máximo en escritorio). */
  gridClassName?: string;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * Selector de productos pensado para el celular: búsqueda sin tildes,
 * filtros por categoría y tarjetas grandes fáciles de tocar, con la cantidad
 * ya cargada visible en cada producto.
 */
const ProductPicker: React.FC<ProductPickerProps> = ({ productos, pedido, onAgregar, gridClassName = '' }) => {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState<string | null>(null);

  const categorias = useMemo(() => categoriasDisponibles(productos), [productos]);
  const visibles = useMemo(() => filtrarProductos(productos, busqueda, categoria), [productos, busqueda, categoria]);
  const cantidades = useMemo(() => {
    const map = new Map<string, number>();
    pedido.forEach(item => map.set(item.productoId, item.cantidad));
    return map;
  }, [pedido]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Buscar producto..."
          aria-label="Buscar producto"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="input-field w-full text-base"
          style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
        />
        {busqueda && (
          <button
            type="button"
            onClick={() => setBusqueda('')}
            className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 text-slate-400 hover:text-slate-200"
            aria-label="Borrar búsqueda"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {categorias.length > 1 && (
        <div className="-mx-1 flex gap-2 overflow-x-auto scrollbar-hide px-1 pb-1" role="tablist" aria-label="Categorías">
          {[null, ...categorias].map(cat => {
            const activa = categoria === cat;
            return (
              <button
                key={cat ?? 'todas'}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => setCategoria(cat)}
                className={`chip-tap shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium ${
                  activa
                    ? 'border-blue-400 bg-blue-600 text-white'
                    : 'border-slate-600 bg-slate-700/70 text-slate-200 hover:bg-slate-600'
                }`}
              >
                {cat ?? 'Todos'}
              </button>
            );
          })}
        </div>
      )}

      <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2 ${gridClassName}`}>
        {visibles.length === 0 ? (
          <p className="col-span-full py-8 text-center text-slate-400">
            {busqueda || categoria ? 'No se encontraron productos' : 'No hay productos cargados'}
          </p>
        ) : (
          visibles.map(producto => {
            const cantidad = cantidades.get(producto.id) ?? 0;
            const sinStock = producto.stock !== undefined && producto.stock <= 0;
            return (
              <button
                key={producto.id}
                type="button"
                onClick={() => onAgregar(producto)}
                aria-label={`Agregar ${producto.nombre}${cantidad ? `, ya hay ${cantidad}` : ''}`}
                className={`tile-tap relative flex min-h-[76px] flex-col justify-between rounded-xl border p-3 text-left ${
                  cantidad > 0
                    ? 'border-blue-400 bg-blue-900/60'
                    : 'border-slate-600 bg-slate-700 hover:bg-slate-600'
                }`}
              >
                <span className="line-clamp-2 pr-6 text-sm font-semibold leading-tight text-slate-100">
                  {producto.nombre}
                </span>
                <span className="mt-1 flex items-end justify-between gap-1">
                  <span className="text-sm font-medium tabular-nums text-emerald-300">{formatoPesos(producto.precio)}</span>
                  {producto.stock !== undefined && (
                    <span className={`text-[11px] tabular-nums ${sinStock ? 'text-red-300' : 'text-slate-400'}`}>
                      {sinStock ? 'Sin stock' : `Stock ${producto.stock}`}
                    </span>
                  )}
                </span>
                <AnimatePresence initial={false}>
                  {cantidad > 0 ? (
                    <motion.span
                      key={cantidad}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', duration: 0.3, bounce: 0.4 }}
                      className="absolute right-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-500 px-1.5 text-xs font-bold text-white tabular-nums"
                    >
                      {cantidad}
                    </motion.span>
                  ) : (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15, ease: EASE_OUT }}
                      className="absolute right-2 top-2 rounded-full bg-slate-600 p-1"
                      aria-hidden
                    >
                      <Plus className="h-3.5 w-3.5 text-slate-200" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ProductPicker;
