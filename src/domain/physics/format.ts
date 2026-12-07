const LOCALE = 'es-CO';

/** Formatea con un máximo de decimales, sin ceros sobrantes. */
export function formatNumber(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  const safe = Math.abs(value) < 1e-9 ? 0 : value;
  return new Intl.NumberFormat(LOCALE, {
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: 0,
  }).format(safe);
}

/** Formatea con un número fijo de decimales (tablas y lecturas). */
export function formatFixed(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  const safe = Math.abs(value) < 1e-9 ? 0 : value;
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

/** Etiqueta compacta para ejes: evita decimales innecesarios. */
export function formatAxis(value: number, step: number): string {
  const decimals = step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
  return formatFixed(value, decimals);
}

/** Acepta coma o punto como separador decimal. */
export function parseNumberInput(text: string): number | null {
  const normalized = text
    .trim()
    .replace(/\s+/g, '')
    .replace(',', '.');

  if (normalized === '' || normalized === '-' || normalized === '.' || normalized === '-.') {
    return null;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** Valor editable de un campo: sin notación científica ni ceros de relleno. */
export function toEditableNumber(value: number, decimals = 2): string {
  const rounded = Number(value.toFixed(decimals));
  return String(rounded).replace('.', ',');
}
