import { describe, expect, it } from 'vitest';
import { renderScene } from './sceneRenderer';
import { PRESETS } from '../../domain/physics/parameters';
import { simulate } from '../../domain/physics/model';

/** Contexto 2D mínimo para verificar que el dibujo no lanza errores. */
function createStubContext(): CanvasRenderingContext2D {
  const gradient = { addColorStop: () => {} };
  const context: Record<string, unknown> = {};

  for (const method of [
    'save',
    'restore',
    'beginPath',
    'closePath',
    'moveTo',
    'lineTo',
    'stroke',
    'fill',
    'arc',
    'ellipse',
    'rect',
    'clip',
    'fillRect',
    'clearRect',
    'fillText',
    'setLineDash',
    'setTransform',
  ]) {
    context[method] = () => {};
  }

  context.createLinearGradient = () => gradient;
  context.createRadialGradient = () => gradient;

  return context as unknown as CanvasRenderingContext2D;
}

describe('renderScene', () => {
  it('dibuja todos los casos de estudio en distintos tamaños sin fallar', () => {
    const context = createStubContext();

    for (const preset of PRESETS) {
      const simulation = simulate(preset.params);
      for (const width of [360, 900]) {
        for (const ratio of [0, 0.35, 1]) {
          for (const showVectors of [true, false]) {
            expect(() =>
              renderScene({
                ctx: context,
                width,
                height: width < 500 ? 320 : 420,
                simulation,
                time: simulation.duration * ratio,
                showVectors,
              }),
            ).not.toThrow();
          }
        }
      }
    }
  });

  it('ignora superficies sin tamaño', () => {
    const context = createStubContext();
    const simulation = simulate(PRESETS[0].params);

    expect(() =>
      renderScene({ ctx: context, width: 0, height: 0, simulation, time: 0, showVectors: true }),
    ).not.toThrow();
  });
});
