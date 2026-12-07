import { stateAtTime } from '../../domain/physics/model';
import { formatFixed, formatNumber } from '../../domain/physics/format';
import type { MotionSimulation } from '../../domain/physics/types';
import { IconDownload } from '../components/Icons';
import { exportSimulationCsv } from '../utils/csv';

interface ResultsPanelProps {
  simulation: MotionSimulation;
  time: number;
}

interface ResultCard {
  label: string;
  value: string;
  unit: string;
  caption: string;
  tone?: 'accent' | 'warm' | 'cool';
}

export function ResultsPanel({ simulation, time }: ResultsPanelProps) {
  const { summary, forces, endState, params } = simulation;
  const duration = simulation.duration;
  const landedText = summary.landed
    ? `Aterriza a los ${formatFixed(summary.flightTime, 2)} s`
    : 'Sigue en el aire al terminar la simulación';

  const cards: ResultCard[] = [
    {
      label: 'Altura máxima',
      value: formatFixed(summary.maxHeight, 1),
      unit: 'm',
      caption: `Alcanzada en t = ${formatFixed(summary.timeToMaxHeight, 2)} s`,
      tone: 'accent',
    },
    {
      label: 'Tiempo de vuelo',
      value: formatFixed(summary.flightTime, 2),
      unit: 's',
      caption: landedText,
      tone: 'cool',
    },
    {
      label: 'Velocidad final',
      value: formatFixed(endState.velocity, 1),
      unit: 'm/s',
      caption:
        Math.abs(endState.velocity) < 0.05
          ? 'El cuerpo termina en reposo'
          : endState.velocity > 0
            ? 'Termina ascendiendo'
            : 'Termina descendiendo',
    },
    {
      label: 'Aceleración total',
      value: formatFixed(forces.totalAcceleration, 2),
      unit: 'm/s²',
      caption: `a propia ${formatFixed(params.acceleration, 1)} + fuerzas ${formatFixed(
        forces.dynamicAcceleration,
        2,
      )}`,
      tone: 'warm',
    },
    {
      label: 'Fuerza neta',
      value: formatFixed(summary.netForce, 1),
      unit: 'N',
      caption: `F aplicada ${formatFixed(params.appliedForce, 0)} − P ${formatFixed(
        summary.weight,
        1,
      )}`,
    },
    {
      label: 'Energía mecánica',
      value: formatFixed(summary.finalEnergy, 1),
      unit: 'J',
      caption: `Inicial: ${formatFixed(summary.initialEnergy, 1)} J · Variación: ${formatFixed(
        summary.finalEnergy - summary.initialEnergy,
        1,
      )} J`,
    },
  ];

  const rowCount = 9;
  const rows = Array.from({ length: rowCount }, (_, index) => {
    const sampleTime = (duration * index) / (rowCount - 1);
    return stateAtTime(simulation, sampleTime);
  });
  const activeRow = Math.round((time / (duration || 1)) * (rowCount - 1));

  return (
    <div className="results">
      <div className="metric-grid">
        {cards.map((card) => (
          <article key={card.label} className={`metric-card${card.tone ? ` metric-card--${card.tone}` : ''}`}>
            <span className="metric-card__label">{card.label}</span>
            <span className="metric-card__value">
              {card.value}
              <small>{card.unit}</small>
            </span>
            <span className="metric-card__caption">{card.caption}</span>
          </article>
        ))}
      </div>

      <div className="table-block">
        <div className="block-head">
          <div>
            <h3>Muestras del movimiento</h3>
            <p>Puntos equiespaciados del intervalo simulado; la fila resaltada es el instante actual.</p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => exportSimulationCsv(simulation)}
          >
            <IconDownload size={15} />
            <span>Exportar CSV</span>
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">t (s)</th>
                <th scope="col">Altura (m)</th>
                <th scope="col">Velocidad (m/s)</th>
                <th scope="col">Aceleración (m/s²)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.time} className={index === activeRow ? 'is-active' : undefined}>
                  <td>{formatFixed(row.time, 2)}</td>
                  <td>{formatFixed(row.height, 2)}</td>
                  <td>{formatFixed(row.velocity, 2)}</td>
                  <td>{formatFixed(row.acceleration, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="results__notes">
          <span>
            Masa <strong>{formatNumber(params.mass, 2)} kg</strong>
          </span>
          <span>
            Gravedad <strong>{formatNumber(params.gravity, 2)} m/s²</strong>
          </span>
          <span>
            Rebotes <strong>{summary.bounces}</strong>
          </span>
          <span>
            Peso <strong>{formatFixed(summary.weight, 2)} N</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
