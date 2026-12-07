export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Paso "redondo" (1, 2, 5 × 10^n) para ejes y reglas. */
export function niceStep(span: number, count: number): number {
  if (!Number.isFinite(span) || span <= 0) return 1;
  const rough = span / Math.max(1, count);
  const power = Math.pow(10, Math.floor(Math.log10(rough)));
  const normalized = rough / power;
  const multiplier = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return multiplier * power;
}

/** Marcas legibles dentro de un intervalo, incluyendo 0 cuando corresponde. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return [min];
  const step = niceStep(max - min, count);
  const start = Math.ceil(min / step - 1e-9) * step;
  const ticks: number[] = [];

  for (let value = start; value <= max + step * 1e-6; value += step) {
    ticks.push(Math.abs(value) < step * 1e-6 ? 0 : Number(value.toFixed(10)));
  }

  return ticks;
}

export interface LinearScale {
  (value: number): number;
  invert: (pixel: number) => number;
  domain: [number, number];
  range: [number, number];
}

/** Escala lineal con inversa, usada por las gráficas SVG. */
export function createScale(domain: [number, number], range: [number, number]): LinearScale {
  const [domainMin, domainMax] = domain;
  const [rangeMin, rangeMax] = range;
  const span = domainMax - domainMin || 1;

  const scale = ((value: number) =>
    rangeMin + ((value - domainMin) / span) * (rangeMax - rangeMin)) as LinearScale;

  scale.invert = (pixel: number) =>
    domainMin + ((pixel - rangeMin) / (rangeMax - rangeMin || 1)) * span;
  scale.domain = domain;
  scale.range = range;

  return scale;
}

/** Extremos "bonitos" para el eje Y de una serie de datos. */
export function niceDomain(values: number[]): [number, number] {
  const finite = values.filter((value) => Number.isFinite(value));
  let min = Math.min(0, ...finite);
  let max = Math.max(0, ...finite);

  if (!Number.isFinite(min) || !Number.isFinite(max) || max - min < 1e-9) {
    min -= 1;
    max += 1;
  }

  const padding = (max - min) * 0.08;
  return [min - padding, max + padding];
}
