import { memo, type CSSProperties } from 'react';
import { formatFixed, formatNumber } from '../../domain/physics/format';
import { MAX_SCENARIOS } from '../../domain/physics/parameters';
import type { Scenario } from '../../domain/physics/types';
import type { SimulationSeries } from '../../application/useSimulator';
import { IconArrowUpRight, IconCompare, IconDownload, IconPlus, IconTrash } from '../components/Icons';
import { exportComparisonCsv } from '../utils/csv';

interface ComparisonPanelProps {
  scenarios: Scenario[];
  series: SimulationSeries[];
  canAddScenario: boolean;
  onSave: () => void;
  onLoad: (id: string) => void;
  onRemove: (id: string) => void;
}

interface MetricRow {
  label: string;
  unit: string;
  digits: number;
  read: (item: SimulationSeries) => number;
}

const METRIC_ROWS: MetricRow[] = [
  { label: 'Altura máxima', unit: 'm', digits: 1, read: (item) => item.simulation.summary.maxHeight },
  { label: 'Tiempo de vuelo', unit: 's', digits: 2, read: (item) => item.simulation.summary.flightTime },
  { label: 'Velocidad final', unit: 'm/s', digits: 1, read: (item) => item.simulation.endState.velocity },
  { label: 'Aceleración total', unit: 'm/s²', digits: 2, read: (item) => item.simulation.forces.totalAcceleration },
  { label: 'Fuerza neta', unit: 'N', digits: 1, read: (item) => item.simulation.summary.netForce },
  { label: 'Energía final', unit: 'J', digits: 1, read: (item) => item.simulation.summary.finalEnergy },
  { label: 'Rebotes', unit: '', digits: 0, read: (item) => item.simulation.summary.bounces },
];

export const ComparisonPanel = memo(function ComparisonPanel({
  scenarios,
  series,
  canAddScenario,
  onSave,
  onLoad,
  onRemove,
}: ComparisonPanelProps) {
  const current = series.find((item) => item.isCurrent);
  const ordered = current ? [current, ...series.filter((item) => !item.isCurrent)] : series;

  return (
    <div className="compare">
      <div className="compare__head">
        <div>
          <h3>Comparación de escenarios</h3>
          <p>
            Cada escenario fijado conserva sus variables y se superpone en la gráfica con línea
            discontinua. Puedes guardar hasta {MAX_SCENARIOS}.
          </p>
        </div>
        <div className="compare__actions">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => exportComparisonCsv(ordered)}
            disabled={scenarios.length === 0}
          >
            <IconDownload size={15} />
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            className="btn btn--accent btn--sm"
            onClick={onSave}
            disabled={!canAddScenario}
          >
            <IconPlus size={16} />
            <span>Fijar actual</span>
          </button>
        </div>
      </div>

      <div className="scenario-grid">
        {ordered.map((item) => {
          const { params } = item.simulation;
          const scenario = scenarios.find((candidate) => candidate.id === item.id);

          return (
            <article
              key={item.id}
              className={`scenario-card${item.isCurrent ? ' is-current' : ''}`}
              style={{ '--scenario-color': item.color } as CSSProperties}
            >
              <header className="scenario-card__head">
                <span className="scenario-card__dot" aria-hidden="true" />
                <h4>{item.name}</h4>
                {item.isCurrent ? <span className="tag tag--accent">Actual</span> : null}
              </header>

              <div className="scenario-card__chips">
                <span>m {formatNumber(params.mass, 1)} kg</span>
                <span>v₀ {formatNumber(params.initialVelocity, 1)} m/s</span>
                <span>h₀ {formatNumber(params.initialHeight, 1)} m</span>
                <span>F {formatNumber(params.appliedForce, 0)} N</span>
                <span>g {formatNumber(params.gravity, 2)} m/s²</span>
              </div>

              <footer className="scenario-card__foot">
                {item.isCurrent ? (
                  <span className="scenario-card__hint">Configuración en edición</span>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() => scenario && onLoad(scenario.id)}
                    >
                      <IconArrowUpRight size={14} />
                      <span>Cargar</span>
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => scenario && onRemove(scenario.id)}
                      aria-label={`Eliminar ${item.name}`}
                      title="Eliminar escenario"
                    >
                      <IconTrash size={15} />
                    </button>
                  </>
                )}
              </footer>
            </article>
          );
        })}
      </div>

      {scenarios.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon">
            <IconCompare size={26} />
          </span>
          <h3>Todavía no hay escenarios guardados</h3>
          <p>
            Ajusta las variables, fija el escenario actual y repite el proceso con otros valores.
            Las curvas se superpondrán para comparar altura, velocidad y energía.
          </p>
          <button
            type="button"
            className="btn btn--accent"
            onClick={onSave}
            disabled={!canAddScenario}
          >
            <IconPlus size={16} />
            <span>Fijar escenario actual</span>
          </button>
        </div>
      ) : (
        <div className="table-block">
          <div className="block-head">
            <div>
              <h3>Resultados por escenario</h3>
              <p>Valores calculados con el estado final de cada simulación.</p>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table data-table--compare">
              <thead>
                <tr>
                  <th scope="col">Métrica</th>
                  {ordered.map((item) => (
                    <th scope="col" key={`col-${item.id}`}>
                      <span className="table-scenario">
                        <i style={{ background: item.color }} />
                        {item.name}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {METRIC_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">
                      {row.label}
                      {row.unit ? <span className="table-unit"> ({row.unit})</span> : null}
                    </th>
                    {ordered.map((item) => (
                      <td key={`${row.label}-${item.id}`} className={item.isCurrent ? 'is-current' : undefined}>
                        {formatFixed(row.read(item), row.digits)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
});
