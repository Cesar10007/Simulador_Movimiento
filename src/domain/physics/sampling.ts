import { stateAtTime } from './model';
import type { MotionMetric, MotionSample, MotionSimulation } from './types';

/**
 * Muestreo uniforme de la trayectoria para dibujar gráficas.
 * Se mantienen los extremos (t = 0 y t = duración) para que la curva cierre bien.
 */
export function sampleMotion(simulation: MotionSimulation, count = 280): MotionSample[] {
  const total = Math.max(2, Math.min(600, Math.round(count)));
  const samples: MotionSample[] = [];

  for (let index = 0; index <= total; index += 1) {
    const time = (simulation.duration * index) / total;
    samples.push(stateAtTime(simulation, time));
  }

  return samples;
}

/**
 * Valor de una magnitud física en un instante, usado por gráficas,
 * tablas y tarjetas de comparación.
 */
export function metricValueAt(simulation: MotionSimulation, time: number, metric: MotionMetric): number {
  const state = stateAtTime(simulation, time);
  if (metric === 'height') return state.height;
  if (metric === 'velocity') return state.velocity;
  return state.acceleration;
}
