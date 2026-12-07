import { sampleMotion } from '../../domain/physics/sampling';
import type { MotionSimulation } from '../../domain/physics/types';
import type { SimulationSeries } from '../../application/useSimulator';

function download(filename: string, content: string, mime: string) {
  const blob = new Blob([`\uFEFF${content}`], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Exporta la trayectoria completa del escenario activo. */
export function exportSimulationCsv(simulation: MotionSimulation, name = 'escenario-actual') {
  const samples = sampleMotion(simulation, 400);
  const header = 'tiempo_s,altura_m,velocidad_m_s,aceleracion_m_s2';
  const rows = samples.map((sample) =>
    [
      sample.time.toFixed(4),
      sample.height.toFixed(4),
      sample.velocity.toFixed(4),
      sample.acceleration.toFixed(4),
    ].join(','),
  );

  download(`movimiento-${slugify(name)}.csv`, [header, ...rows].join('\n'), 'text/csv;charset=utf-8;');
}

/** Exporta la tabla comparativa de todos los escenarios visibles. */
export function exportComparisonCsv(series: SimulationSeries[]) {
  const rows: string[][] = [['metrica', ...series.map((item) => item.name)]];

  const metrics: Array<{ label: string; read: (item: SimulationSeries) => number }> = [
    { label: 'altura_maxima_m', read: ({ simulation }) => simulation.summary.maxHeight },
    { label: 'tiempo_vuelo_s', read: ({ simulation }) => simulation.summary.flightTime },
    { label: 'velocidad_final_m_s', read: ({ simulation }) => simulation.endState.velocity },
    { label: 'aceleracion_m_s2', read: ({ simulation }) => simulation.forces.totalAcceleration },
    { label: 'fuerza_neta_N', read: ({ simulation }) => simulation.summary.netForce },
    { label: 'energia_final_J', read: ({ simulation }) => simulation.summary.finalEnergy },
    { label: 'rebotes', read: ({ simulation }) => simulation.summary.bounces },
  ];

  for (const metric of metrics) {
    rows.push([metric.label, ...series.map((item) => metric.read(item).toFixed(3))]);
  }

  download('comparacion-escenarios.csv', rows.map((row) => row.join(',')).join('\n'), 'text/csv;charset=utf-8;');
}
