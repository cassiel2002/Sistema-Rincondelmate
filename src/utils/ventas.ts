import { Mesa, Venta } from '../types';
import { RangoFechas, isWithinRange, toLocalDateKey } from './dates';

export type FiltroMetodo = 'todos' | 'efectivo' | 'transferencia';
export type FiltroTipo = 'todos' | 'mesa' | 'para_llevar';

export interface FiltrosVentas {
  /** `YYYY-MM-DD` de un día puntual. Si está, tiene prioridad sobre `rango`. */
  fechaEspecifica?: string;
  rango?: RangoFechas | null;
  metodo?: FiltroMetodo;
  tipo?: FiltroTipo;
}

/** Devuelve la fecha de la venta como Date válido, o null. */
export const getFechaVenta = (venta: Pick<Venta, 'hora'>): Date | null => {
  if (!venta.hora) return null;
  const fecha = venta.hora instanceof Date ? venta.hora : new Date(venta.hora);
  return isNaN(fecha.getTime()) ? null : fecha;
};

/** Ventas con fecha válida, de la más nueva a la más vieja (no muta el array original). */
export const ordenarVentasValidas = (ventas: Venta[]): Venta[] =>
  ventas
    .filter(v => getFechaVenta(v) !== null)
    .sort((a, b) => getFechaVenta(b)!.getTime() - getFechaVenta(a)!.getTime());

export const filtrarVentas = (ventas: Venta[], filtros: FiltrosVentas): Venta[] => {
  const { fechaEspecifica, rango, metodo = 'todos', tipo = 'todos' } = filtros;
  return ventas.filter(venta => {
    const fecha = getFechaVenta(venta);
    if (!fecha) return false;

    if (fechaEspecifica) {
      if (toLocalDateKey(fecha) !== fechaEspecifica) return false;
    } else if (rango && !isWithinRange(fecha, rango)) {
      return false;
    }

    if (metodo !== 'todos' && venta.metodoPago !== metodo) return false;
    if (tipo !== 'todos' && venta.tipo !== tipo) return false;
    return true;
  });
};

export interface TotalesVentas {
  total: number;
  efectivo: number;
  transferencia: number;
  cantidad: number;
}

export const calcularTotales = (ventas: Venta[]): TotalesVentas =>
  ventas.reduce<TotalesVentas>(
    (acc, v) => {
      const monto = Number(v.total) || 0;
      acc.total += monto;
      acc.cantidad += 1;
      if (v.metodoPago === 'efectivo') acc.efectivo += monto;
      else if (v.metodoPago === 'transferencia') acc.transferencia += monto;
      return acc;
    },
    { total: 0, efectivo: 0, transferencia: 0, cantidad: 0 }
  );

/**
 * Nombre visible de la mesa de una venta.
 * Las ventas nuevas guardan `numeroMesa`. Para las viejas se busca la mesa
 * por id y, como último recurso, se usa el formato antiguo de id `mesa-N`.
 */
export const getMesaLabel = (venta: Venta, mesas: Mesa[] = []): string => {
  if (venta.tipo !== 'mesa') return 'Para llevar';
  if (venta.numeroMesa !== undefined && venta.numeroMesa !== null) {
    return `Mesa ${venta.numeroMesa}`;
  }
  const mesa = venta.mesaId ? mesas.find(m => m.id === venta.mesaId) : undefined;
  if (mesa?.numeroMesa !== undefined) return `Mesa ${mesa.numeroMesa}`;
  const legacy = venta.mesaId?.match(/^mesa-(\d+)$/)?.[1];
  return legacy ? `Mesa ${legacy}` : 'Mesa';
};
