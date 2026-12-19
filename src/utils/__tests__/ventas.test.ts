import { describe, it, expect } from 'vitest';
import { filtrarVentas, calcularTotales, getMesaLabel, ordenarVentasValidas } from '../ventas';
import { getPeriodoRange } from '../dates';
import { Venta } from '../../types';

const venta = (id: string, hora: Date, extra: Partial<Venta> = {}): Venta => ({
  id,
  tipo: 'mesa',
  detalles: [],
  total: 100,
  metodoPago: 'efectivo',
  hora,
  ...extra,
});

// 12/12/2026, hora Argentina
const ventas: Venta[] = [
  venta('anoche', new Date(2026, 11, 11, 22, 15)),
  venta('mediodia', new Date(2026, 11, 12, 13, 0), { metodoPago: 'transferencia', total: 250 }),
  venta('noche', new Date(2026, 11, 12, 21, 40), { tipo: 'para_llevar', total: 80 }),
  venta('cierre', new Date(2026, 11, 12, 23, 59), { total: 50 }),
  venta('manana', new Date(2026, 11, 13, 0, 10)),
];

describe('filtrarVentas', () => {
  it('reporte del día 12 incluye las ventas posteriores a las 21:00 (bug original)', () => {
    const rango = getPeriodoRange('dia', new Date(2026, 11, 12, 15));
    const ids = filtrarVentas(ventas, { rango }).map(v => v.id);
    expect(ids).toEqual(['mediodia', 'noche', 'cierre']);
  });

  it('fecha específica usa el día local', () => {
    const ids = filtrarVentas(ventas, { fechaEspecifica: '2026-12-12' }).map(v => v.id);
    expect(ids).toEqual(['mediodia', 'noche', 'cierre']);
  });

  it('la suma del día coincide con lo que aporta ese día al mes', () => {
    const dia = filtrarVentas(ventas, { rango: getPeriodoRange('dia', new Date(2026, 11, 12)) });
    const mes = filtrarVentas(ventas, { rango: getPeriodoRange('mes', new Date(2026, 11, 12)) });
    const delMesEse12 = filtrarVentas(mes, { fechaEspecifica: '2026-12-12' });
    expect(calcularTotales(dia).total).toBe(calcularTotales(delMesEse12).total);
  });

  it('filtra por método y tipo', () => {
    expect(filtrarVentas(ventas, { metodo: 'transferencia' }).map(v => v.id)).toEqual(['mediodia']);
    expect(filtrarVentas(ventas, { tipo: 'para_llevar' }).map(v => v.id)).toEqual(['noche']);
  });

  it('descarta ventas sin fecha válida', () => {
    const rotas = [venta('x', new Date('invalid')), { ...venta('y', new Date()), hora: undefined as unknown as Date }];
    expect(filtrarVentas(rotas, {})).toEqual([]);
  });
});

describe('calcularTotales', () => {
  it('separa efectivo y transferencia', () => {
    expect(calcularTotales(ventas)).toEqual({ total: 580, efectivo: 330, transferencia: 250, cantidad: 5 });
  });
});

describe('ordenarVentasValidas', () => {
  it('ordena de más nueva a más vieja sin mutar', () => {
    const copia = [...ventas];
    expect(ordenarVentasValidas(ventas)[0].id).toBe('manana');
    expect(ventas).toEqual(copia);
  });
});

describe('getMesaLabel', () => {
  it('prioriza numeroMesa guardado, luego busca la mesa, luego formato viejo', () => {
    expect(getMesaLabel(venta('a', new Date(), { numeroMesa: 7 }))).toBe('Mesa 7');
    expect(getMesaLabel(venta('b', new Date(), { mesaId: 'abc' }), [
      { id: 'abc', numeroMesa: 3, estado: 'libre', pedido: [], total: 0 },
    ])).toBe('Mesa 3');
    expect(getMesaLabel(venta('c', new Date(), { mesaId: 'mesa-5' }))).toBe('Mesa 5');
    expect(getMesaLabel(venta('d', new Date(), { mesaId: 'XyZ123' }))).toBe('Mesa');
    expect(getMesaLabel(venta('e', new Date(), { tipo: 'para_llevar' }))).toBe('Para llevar');
  });
});
