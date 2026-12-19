import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { PedidoItem, Producto } from '../../types';
import ProductPicker from './ProductPicker';
import PedidoLineas from './PedidoLineas';
import {
  agregarAlPedido,
  cambiarCantidadPedido,
  cambiarPrecioPedido,
  formatoPesos,
  totalPedido,
  unidadesPedido
} from './pedidoUtils';

type MetodoPago = 'efectivo' | 'transferencia';

export interface PedidoSheetProps {
  titulo: string;
  subtitulo?: string;
  productos: Producto[];
  pedidoInicial: PedidoItem[];
  metodoPagoInicial?: MetodoPago;
  nombreClienteInicial?: string;
  /** Pedido ya guardado de la mesa, para marcar lo nuevo. */
  pedidoOriginal?: PedidoItem[];
  permitirEditarPrecio?: boolean;
  permitirVacio?: boolean;
  /** Protección contra toques dobles al agregar (ms). 0 = sin bloqueo. */
  bloqueoAgregarMs?: number;
  textoGuardar: string;
  onSave: (pedido: PedidoItem[], metodoPago: MetodoPago, nombreCliente?: string) => void;
  onClose: () => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/**
 * Hoja de pedido. En el celular ocupa toda la pantalla, con pestañas
 * "Productos / Pedido" y una barra inferior fija con el total y el botón de
 * guardar siempre a mano. En pantallas grandes muestra las dos columnas.
 */
const PedidoSheet: React.FC<PedidoSheetProps> = ({
  titulo,
  subtitulo,
  productos,
  pedidoInicial,
  metodoPagoInicial = 'efectivo',
  nombreClienteInicial = '',
  pedidoOriginal,
  permitirEditarPrecio = false,
  permitirVacio = false,
  bloqueoAgregarMs = 0,
  textoGuardar,
  onSave,
  onClose
}) => {
  const [pedido, setPedido] = useState<PedidoItem[]>(() => [...pedidoInicial]);
  const [metodoPago, setMetodoPago] = useState<MetodoPago>(metodoPagoInicial);
  const [nombreCliente, setNombreCliente] = useState(nombreClienteInicial);
  const [vista, setVista] = useState<'productos' | 'pedido'>('productos');
  const bloqueadoRef = useRef(false);

  // Bloquear el scroll de la página de fondo mientras la hoja está abierta
  useEffect(() => {
    const previo = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previo;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const agregar = (producto: Producto) => {
    if (bloqueadoRef.current) return;
    setPedido(prev => agregarAlPedido(prev, producto));
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(8);
    if (bloqueoAgregarMs > 0) {
      bloqueadoRef.current = true;
      window.setTimeout(() => { bloqueadoRef.current = false; }, bloqueoAgregarMs);
    }
  };

  const total = totalPedido(pedido);
  const unidades = unidadesPedido(pedido);
  const puedeGuardar = permitirVacio || pedido.length > 0;

  const guardar = () => {
    if (!puedeGuardar) {
      alert('Agrega al menos un producto al pedido');
      return;
    }
    onSave(pedido, metodoPago, nombreCliente.trim() || undefined);
  };

  const panelPedido = (
    <div className="space-y-4">
      <PedidoLineas
        pedido={pedido}
        pedidoOriginal={pedidoOriginal}
        onCambiarCantidad={(id, c) => setPedido(prev => cambiarCantidadPedido(prev, id, c))}
        onCambiarPrecio={permitirEditarPrecio ? (id, p) => setPedido(prev => cambiarPrecioPedido(prev, id, p)) : undefined}
      />

      {pedidoOriginal && pedidoOriginal.length > 0 && (
        <div className="rounded-lg border border-blue-700 bg-blue-900/30 p-3 text-sm text-blue-200">
          <div className="flex justify-between"><span>Pedido anterior</span><span className="tabular-nums">{formatoPesos(totalPedido(pedidoOriginal))}</span></div>
          <div className="flex justify-between"><span>Diferencia</span><span className="tabular-nums">{formatoPesos(total - totalPedido(pedidoOriginal))}</span></div>
        </div>
      )}

      <div>
        <label htmlFor="pedido-nombre-cliente" className="mb-1.5 block text-sm font-medium text-slate-300">
          👤 Nombre del cliente (opcional)
        </label>
        <input
          id="pedido-nombre-cliente"
          type="text"
          autoComplete="off"
          enterKeyHint="done"
          value={nombreCliente}
          onChange={(e) => setNombreCliente(e.target.value)}
          placeholder="Ej: Juan"
          className="input-field w-full text-base"
          maxLength={50}
        />
      </div>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium text-slate-300">💳 Método de pago</legend>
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
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pedido-sheet-titulo"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%', transition: { duration: 0.2, ease: EASE_OUT } }}
        transition={{ duration: 0.38, ease: EASE_DRAWER }}
        className="pedido-sheet flex w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-slate-600 bg-slate-800 shadow-2xl sm:rounded-2xl"
      >
        {/* Encabezado */}
        <header className="flex items-start justify-between gap-2 border-b border-slate-700 px-4 pb-3 pt-3 sm:px-6 sm:pt-5">
          <div className="min-w-0">
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-600 sm:hidden" aria-hidden />
            <h2 id="pedido-sheet-titulo" className="truncate text-lg font-bold text-slate-100 sm:text-2xl">{titulo}</h2>
            {subtitulo && <p className="truncate text-sm text-slate-400">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-1 rounded-lg p-2.5 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
            aria-label="Cerrar"
          >
            <X className="h-6 w-6" />
          </button>
        </header>

        {/* Pestañas solo en celular/tablet */}
        <div className="grid grid-cols-2 gap-1 border-b border-slate-700 p-1.5 lg:hidden" role="tablist">
          {(['productos', 'pedido'] as const).map(v => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={vista === v}
              onClick={() => setVista(v)}
              className={`chip-tap relative rounded-lg py-2.5 text-sm font-semibold ${
                vista === v ? 'text-white' : 'text-slate-400'
              }`}
            >
              {vista === v && (
                <motion.span
                  layoutId="pedido-tab"
                  className="absolute inset-0 rounded-lg bg-slate-700"
                  transition={{ type: 'spring', duration: 0.3, bounce: 0.15 }}
                />
              )}
              <span className="relative">
                {v === 'productos' ? 'Productos' : `Pedido${unidades ? ` (${unidades})` : ''}`}
              </span>
            </button>
          ))}
        </div>

        {/* Contenido con scroll */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-6">
            <section className={vista === 'productos' ? 'block' : 'hidden lg:block'} aria-label="Productos">
              <h3 className="mb-3 hidden text-lg font-semibold text-slate-200 lg:block">📦 Productos</h3>
              <ProductPicker productos={productos} pedido={pedido} onAgregar={agregar} />
            </section>
            <section className={vista === 'pedido' ? 'block' : 'hidden lg:block'} aria-label="Pedido">
              <h3 className="mb-3 hidden text-lg font-semibold text-slate-200 lg:block">🛒 Pedido</h3>
              {panelPedido}
            </section>
          </div>
        </div>

        {/* Barra inferior fija */}
        <footer className="pedido-sheet__footer flex items-center gap-3 border-t border-slate-700 bg-slate-900/95 px-4 pt-3 sm:px-6 sm:pb-4">
          <button
            type="button"
            onClick={() => setVista(vista === 'pedido' ? 'productos' : 'pedido')}
            className="min-w-0 flex-1 text-left lg:pointer-events-none"
            aria-label={vista === 'pedido' ? 'Ver productos' : 'Ver pedido'}
          >
            <span className="block text-xs text-slate-400">
              {unidades} {unidades === 1 ? 'producto' : 'productos'}
              <span className="lg:hidden"> · {vista === 'pedido' ? 'ver productos' : 'ver pedido'}</span>
            </span>
            <motion.span
              key={total}
              initial={{ opacity: 0.4, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="block text-2xl font-bold tabular-nums text-emerald-400"
            >
              {formatoPesos(total)}
            </motion.span>
          </button>
          <span className="hidden sm:block">
            <button type="button" onClick={onClose} className="btn-secondary px-5 py-3">
              Cancelar
            </button>
          </span>
          <button
            type="button"
            onClick={guardar}
            disabled={!puedeGuardar}
            className="btn-primary shrink-0 px-5 py-3 text-base disabled:cursor-not-allowed disabled:opacity-50"
          >
            {textoGuardar}
          </button>
        </footer>
      </motion.div>
    </motion.div>
  );
};

export default PedidoSheet;
