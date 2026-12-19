/**
 * Utilidades de fechas en HORA LOCAL del dispositivo.
 *
 * Por qué existe este módulo:
 * `Date.prototype.toISOString()` devuelve la fecha en UTC. En Argentina (UTC-3)
 * toda venta hecha desde las 21:00 en adelante queda con la fecha del día
 * SIGUIENTE si se usa `toISOString().split('T')[0]`. A la inversa,
 * `new Date('2026-12-12')` se interpreta como medianoche UTC, que en
 * Argentina es el 11/12 a las 21:00. Eso hacía que el reporte "Día"
 * perdiera las ventas de la noche y mostrara las de la noche anterior,
 * mientras que "Semana" y "Mes" (rangos más amplios) sí las incluían.
 *
 * Regla: para agrupar/filtrar por día SIEMPRE usar estas funciones,
 * nunca `toISOString()` ni `new Date('YYYY-MM-DD')`.
 */

export type Periodo = 'dia' | 'semana' | 'mes';

export interface RangoFechas {
  inicio: Date;
  fin: Date;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** Clave `YYYY-MM-DD` de la fecha en hora local (no UTC). */
export const toLocalDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

/**
 * Convierte `YYYY-MM-DD` (por ejemplo el valor de un `<input type="date">`)
 * en la medianoche LOCAL de ese día. Devuelve `null` si el texto no es válido.
 */
export const parseLocalDateKey = (key: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key.trim());
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(y, m - 1, d, 0, 0, 0, 0);
  // Rechaza fechas imposibles como 2026-02-31 (que JS "corre" a marzo)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
};

export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);

export const endOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

export const isSameLocalDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const isWithinRange = (date: Date, { inicio, fin }: RangoFechas): boolean => {
  const t = date.getTime();
  return t >= inicio.getTime() && t <= fin.getTime();
};

/**
 * Rango del período que contiene `referencia`:
 * - dia: 00:00:00.000 a 23:59:59.999 de ese día
 * - semana: lunes 00:00 a domingo 23:59:59.999
 * - mes: día 1 00:00 al último día 23:59:59.999
 */
export const getPeriodoRange = (periodo: Periodo, referencia: Date = new Date()): RangoFechas => {
  switch (periodo) {
    case 'dia':
      return { inicio: startOfDay(referencia), fin: endOfDay(referencia) };
    case 'semana': {
      const diasDesdeLunes = (referencia.getDay() + 6) % 7; // lunes = 0
      const lunes = new Date(
        referencia.getFullYear(),
        referencia.getMonth(),
        referencia.getDate() - diasDesdeLunes
      );
      const domingo = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + 6);
      return { inicio: startOfDay(lunes), fin: endOfDay(domingo) };
    }
    case 'mes': {
      const primero = new Date(referencia.getFullYear(), referencia.getMonth(), 1);
      const ultimo = new Date(referencia.getFullYear(), referencia.getMonth() + 1, 0);
      return { inicio: startOfDay(primero), fin: endOfDay(ultimo) };
    }
  }
};

/** Milisegundos hasta la próxima medianoche local (mínimo 1 s). */
export const msUntilNextMidnight = (now: Date = new Date()): number => {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(1000, next.getTime() - now.getTime());
};

/** Minutos enteros transcurridos desde `desde` hasta `ahora` (nunca negativo). */
export const minutosDesde = (desde: Date, ahora: Date = new Date()): number =>
  Math.max(0, Math.floor((ahora.getTime() - desde.getTime()) / 60000));

/** Texto corto de espera: "recién", "hace 12 min", "hace 1 h 05 min". */
export const formatoEspera = (desde: Date, ahora: Date = new Date()): string => {
  const min = minutosDesde(desde, ahora);
  if (min < 1) return 'recién';
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  return `hace ${h} h ${pad2(min % 60)} min`;
};
