import { describe, expect, it } from 'vitest';
import { createScale, niceDomain, niceTicks } from './chart';

describe('marcas de ejes', () => {
  it('genera pasos redondos dentro del intervalo', () => {
    const ticks = niceTicks(0, 45, 5);
    expect(ticks[0]).toBe(0);
    expect(ticks.at(-1)).toBeLessThanOrEqual(45);
    expect(ticks.length).toBeGreaterThan(2);
  });

  it('incluye el cero en dominios con signos opuestos', () => {
    expect(niceTicks(-9.81, 0.8, 4)).toContain(0);
  });

  it('acota dominios constantes para evitar escalas degeneradas', () => {
    const [min, max] = niceDomain([0, 0, 0]);
    expect(max).toBeGreaterThan(min);
  });
});

describe('escala lineal', () => {
  it('mapea dominio y rango de forma inversa', () => {
    const scale = createScale([0, 10], [100, 200]);
    expect(scale(0)).toBe(100);
    expect(scale(10)).toBe(200);
    expect(scale.invert(150)).toBeCloseTo(5, 9);
  });
});
