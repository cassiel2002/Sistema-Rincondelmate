import * as XLSX from 'xlsx';
import { Mesa, Venta } from '../types';
import { calcularTotales, getFechaVenta, getMesaLabel } from './ventas';

const COLUMNAS = ['📅 Fecha', '🕐 Hora', '🏷️ Tipo', '🪑 Mesa', '💳 Método', '💰 Total', '📋 Productos'] as const;
type Fila = Partial<Record<(typeof COLUMNAS)[number], string>>;

const filaResumen = (etiqueta: string, total = ''): Fila => ({
  '📅 Fecha': etiqueta,
  '🕐 Hora': '',
  '🏷️ Tipo': '',
  '🪑 Mesa': '',
  '💳 Método': '',
  '💰 Total': total,
  '📋 Productos': '',
});

const dinero = (n: number) => `$${n.toFixed(2)}`;

/** Reemplaza caracteres no válidos en nombres de archivo (p. ej. "/" de las fechas). */
const nombreSeguro = (nombre: string) => nombre.replace(/[\\/:*?"<>|]/g, '-');

interface OpcionesExport {
  ventas: Venta[];
  mesas?: Mesa[];
  tituloResumen: string;
  nombreHoja: string;
  nombreArchivo: string;
}

/** Genera y descarga el Excel de ventas (mismo formato que antes, ahora en un solo lugar). */
export const exportarVentasExcel = ({ ventas, mesas = [], tituloResumen, nombreHoja, nombreArchivo }: OpcionesExport) => {
  const data: Fila[] = ventas.map(venta => {
    const fecha = getFechaVenta(venta) ?? new Date(NaN);
    return {
      '📅 Fecha': fecha.toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      '🕐 Hora': fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
      '🏷️ Tipo': venta.tipo === 'mesa' ? '🍽️ Mesa' : '📦 Para Llevar',
      '🪑 Mesa': venta.tipo === 'mesa' ? getMesaLabel(venta, mesas) : 'N/A',
      '💳 Método': venta.metodoPago === 'efectivo' ? '💵 Efectivo' : '🏦 Transferencia',
      '💰 Total': dinero(Number(venta.total) || 0),
      '📋 Productos': (venta.detalles || []).map(d => `${d.nombre} (x${d.cantidad})`).join(' • '),
    };
  });

  const totales = calcularTotales(ventas);
  const allData: Fila[] = [
    ...data,
    {},
    filaResumen(tituloResumen),
    filaResumen('💵 Total en Efectivo:', dinero(totales.efectivo)),
    filaResumen('🏦 Total en Transferencia:', dinero(totales.transferencia)),
    filaResumen('🎯 TOTAL GENERAL:', dinero(totales.efectivo + totales.transferencia)),
  ];

  const ws = XLSX.utils.json_to_sheet(allData, { header: [...COLUMNAS] });
  ws['!cols'] = [{ width: 28 }, { width: 10 }, { width: 15 }, { width: 12 }, { width: 18 }, { width: 15 }, { width: 50 }];

  const wb = XLSX.utils.book_new();
  // Excel limita el nombre de hoja a 31 caracteres
  XLSX.utils.book_append_sheet(wb, ws, nombreHoja.slice(0, 31));
  XLSX.writeFile(wb, nombreSeguro(nombreArchivo));
};
