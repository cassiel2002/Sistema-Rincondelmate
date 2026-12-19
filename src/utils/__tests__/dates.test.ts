import { describe, it, expect } from 'vitest';
import {
  toLocalDateKey,
  parseLocalDateKey,
  getPeriodoRange,
  isWithinRange,
  isSameLocalDay,
  msUntilNextMidnight,
  formatoEspera,
} from '../dates';

// Venta real: 12/12/2026 a las 22:30 hora Argentina (= 13/12 01:30 UTC)
const ventaNoche = new Date(2026, 11, 12, 22, 30);

describe('entorno', () => {
  it('corre en hora Argentina (UTC-3)', () => {
    expect(ventaNoche.getTimezoneOffset()).toBe(180);
  });
});

describe('bug original (documentado)', () => {
  it('toISOString asignaba la venta de las 22:30 al día siguiente', () => {
    expect(ventaNoche.toISOString().split('T')[0]).toBe('2026-12-13');
  });
  it("new Date('YYYY-MM-DD') arranca el día a las 21:00 del día anterior", () => {
    expect(new Date('2026-12-12').getDate()).toBe(11);
  });
});

describe('toLocalDateKey', () => {
  it('usa la fecha local', () => {
    expect(toLocalDateKey(ventaNoche)).toBe('2026-12-12');
    expect(toLocalDateKey(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
    expect(toLocalDateKey(new Date(2026, 0, 5, 23, 59, 59))).toBe('2026-01-05');
  });
});

describe('parseLocalDateKey', () => {
  it('devuelve medianoche local', () => {
    const d = parseLocalDateKey('2026-12-12')!;
    expect(d.getDate()).toBe(12);
    expect(d.getHours()).toBe(0);
  });
  it('rechaza valores inválidos', () => {
    expect(parseLocalDateKey('')).toBeNull();
    expect(parseLocalDateKey('2026-02-31')).toBeNull();
    expect(parseLocalDateKey('12/12/2026')).toBeNull();
  });
});

describe('getPeriodoRange', () => {
  it('día incluye la venta de las 22:30 y excluye la del día anterior a la noche', () => {
    const rango = getPeriodoRange('dia', new Date(2026, 11, 12, 10, 0));
    expect(isWithinRange(ventaNoche, rango)).toBe(true);
    expect(isWithinRange(new Date(2026, 11, 12, 23, 59, 59, 999), rango)).toBe(true);
    expect(isWithinRange(new Date(2026, 11, 12, 0, 0), rango)).toBe(true);
    expect(isWithinRange(new Date(2026, 11, 11, 22, 0), rango)).toBe(false);
    expect(isWithinRange(new Date(2026, 11, 13, 0, 0), rango)).toBe(false);
  });

  it('semana va de lunes a domingo, también si hoy es domingo', () => {
    // 13/12/2026 es domingo
    const rango = getPeriodoRange('semana', new Date(2026, 11, 13, 21, 30));
    expect(toLocalDateKey(rango.inicio)).toBe('2026-12-07');
    expect(toLocalDateKey(rango.fin)).toBe('2026-12-13');
    expect(isWithinRange(new Date(2026, 11, 13, 23, 0), rango)).toBe(true);
  });

  it('semana que cruza de mes', () => {
    const rango = getPeriodoRange('semana', new Date(2026, 11, 31)); // jueves
    expect(toLocalDateKey(rango.inicio)).toBe('2026-12-28');
    expect(toLocalDateKey(rango.fin)).toBe('2027-01-03');
  });

  it('mes cubre del 1 al último día incluyendo la noche del último día', () => {
    const rango = getPeriodoRange('mes', new Date(2026, 1, 10));
    expect(toLocalDateKey(rango.inicio)).toBe('2026-02-01');
    expect(toLocalDateKey(rango.fin)).toBe('2026-02-28');
    expect(isWithinRange(new Date(2026, 1, 28, 22, 45), rango)).toBe(true);
    expect(isWithinRange(new Date(2026, 2, 1, 0, 0), rango)).toBe(false);
  });

  it('día, semana y mes son consistentes: lo que está en el día está en la semana y el mes', () => {
    const ref = new Date(2026, 11, 12, 12);
    const dia = getPeriodoRange('dia', ref);
    const semana = getPeriodoRange('semana', ref);
    const mes = getPeriodoRange('mes', ref);
    for (let h = 0; h < 24; h++) {
      const v = new Date(2026, 11, 12, h, 30);
      expect(isWithinRange(v, dia)).toBe(true);
      expect(isWithinRange(v, semana)).toBe(true);
      expect(isWithinRange(v, mes)).toBe(true);
    }
  });
});

describe('isSameLocalDay / msUntilNextMidnight', () => {
  it('compara por día local', () => {
    expect(isSameLocalDay(ventaNoche, new Date(2026, 11, 12, 8))).toBe(true);
    expect(isSameLocalDay(ventaNoche, new Date(2026, 11, 13, 0, 5))).toBe(false);
  });
  it('calcula el tiempo hasta medianoche', () => {
    expect(msUntilNextMidnight(new Date(2026, 11, 12, 23, 0))).toBe(60 * 60 * 1000);
  });
});

describe('formatoEspera', () => {
  const base = new Date(2026, 11, 12, 20, 0);
  it('formatea minutos y horas', () => {
    expect(formatoEspera(base, new Date(2026, 11, 12, 20, 0, 30))).toBe('recién');
    expect(formatoEspera(base, new Date(2026, 11, 12, 20, 12))).toBe('hace 12 min');
    expect(formatoEspera(base, new Date(2026, 11, 12, 21, 5))).toBe('hace 1 h 05 min');
    expect(formatoEspera(base, new Date(2026, 11, 12, 19, 0))).toBe('recién');
  });
});
