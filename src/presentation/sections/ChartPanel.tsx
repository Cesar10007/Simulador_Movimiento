import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { stateAtTime } from '../../domain/physics/model';
import { formatAxis, formatFixed } from '../../domain/physics/format';
import type { MotionMetric, MotionSample } from '../../domain/physics/types';
import type { SimulationSeries } from '../../application/useSimulator';
import { SegmentedControl, type SegmentOption } from '../components/SegmentedControl';
import { useElementSize } from '../hooks/useElementSize';
import { clamp, createScale, niceDomain, niceTicks } from '../utils/chart';

interface ChartPanelProps {
  series: SimulationSeries[];
  activeSeries: SimulationSeries;
  metric: MotionMetric;
  time: number;
  onMetricChange: (metric: MotionMetric) => void;
  onScrub: (time: number, pause?: boolean) => void;
}

const METRIC_META: Record<MotionMetric, { label: string; short: string; unit: string; symbol: string }> = {
  height: { label: 'Altura', short: 'Altura', unit: 'm', symbol: 'y(t)' },
  velocity: { label: 'Velocidad', short: 'Vel.', unit: 'm/s', symbol: 'v(t)' },
  acceleration: { label: 'Aceleración', short: 'Acel.', unit: 'm/s²', symbol: 'a(t)' },
};

const METRIC_OPTIONS = (['height', 'velocity', 'acceleration'] as const).map((value) => ({
  value,
  label: METRIC_META[value].short,
  title: `${METRIC_META[value].label} frente al tiempo`,
})) satisfies ReadonlyArray<SegmentOption<MotionMetric>>;

const PADDING = { left: 46, top: 18, right: 14, bottom: 30 } as const;

function readMetric(sample: MotionSample, metric: MotionMetric): number {
  if (metric === 'height') return sample.height;
  if (metric === 'velocity') return sample.velocity;
  return sample.acceleration;
}

export function ChartPanel({
  series,
  activeSeries,
  metric,
  time,
  onMetricChange,
  onScrub,
}: ChartPanelProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const [hover, setHover] = useState<{ time: number; x: number } | null>(null);
  const draggingRef = useRef(false);

  const meta = METRIC_META[metric];
  const timeMax = Math.max(1, ...series.map((item) => item.simulation.duration));

  const domain = useMemo(
    () => niceDomain(series.flatMap((item) => item.samples.map((sample) => readMetric(sample, metric)))),
    [series, metric],
  );

  const plotWidth = Math.max(10, width - PADDING.left - PADDING.right);
  const plotHeight = Math.max(10, height - PADDING.top - PADDING.bottom);

  const { scaleX, scaleY } = useMemo(
    () => ({
      scaleX: createScale([0, timeMax], [PADDING.left, PADDING.left + plotWidth]),
      scaleY: createScale(domain, [PADDING.top + plotHeight, PADDING.top]),
    }),
    [timeMax, plotWidth, plotHeight, domain],
  );

  const xTicks = useMemo(() => niceTicks(0, timeMax, 6), [timeMax]);
  const yTicks = useMemo(() => niceTicks(domain[0], domain[1], 4), [domain]);
  const xStep = xTicks.length > 1 ? (xTicks[1] as number) - (xTicks[0] as number) : 1;
  const yStep = yTicks.length > 1 ? (yTicks[1] as number) - (yTicks[0] as number) : 1;

  const ordered = useMemo(
    () => [...series].sort((a, b) => Number(a.isCurrent) - Number(b.isCurrent)),
    [series],
  );

  const paths = useMemo(
    () =>
      ordered.map((item) => ({
        item,
        d: item.samples
          .map((sample, index) => {
            const x = scaleX(sample.time).toFixed(2);
            const y = scaleY(readMetric(sample, metric)).toFixed(2);
            return `${index === 0 ? 'M' : 'L'}${x} ${y}`;
          })
          .join(' '),
      })),
    [ordered, metric, scaleX, scaleY],
  );

  const zeroY = scaleY(clamp(0, domain[0], domain[1]));
  const activePath = paths.find((entry) => entry.item.isCurrent);
  const areaPath = activePath
    ? `${activePath.d} L ${scaleX(activeSeries.simulation.duration).toFixed(2)} ${zeroY.toFixed(
        2,
      )} L ${scaleX(0).toFixed(2)} ${zeroY.toFixed(2)} Z`
    : '';

  const playheadX = scaleX(clamp(time, 0, timeMax));
  const playheadValue = readMetric(stateAtTime(activeSeries.simulation, time), metric);

  const handlePointer = (event: PointerEvent<SVGSVGElement>, scrubbing: boolean) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const pixel = clamp(event.clientX - rect.left, PADDING.left, PADDING.left + plotWidth);
    const nextTime = clamp(scaleX.invert(pixel), 0, timeMax);
    setHover({ time: nextTime, x: scaleX(nextTime) });
    if (scrubbing) onScrub(nextTime, true);
  };

  const hoverX = hover ? scaleX(hover.time) : 0;
  const tooltipLeft = hover ? clamp(hoverX, 86, Math.max(86, width - 86)) : 0;

  return (
    <article className="card chart" aria-labelledby="chart-title">
      <header className="card__head">
        <div>
          <span className="eyebrow">Análisis</span>
          <h2 id="chart-title">Curvas del movimiento</h2>
        </div>
        <SegmentedControl
          size="sm"
          value={metric}
          options={METRIC_OPTIONS}
          onChange={onMetricChange}
          ariaLabel="Magnitud de la gráfica"
        />
      </header>

      <div className="chart__plot" ref={ref}>
        {width > 0 && height > 0 ? (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={`Gráfica de ${meta.label.toLowerCase()} frente al tiempo para ${series.length} escenario${
              series.length === 1 ? '' : 's'
            }.`}
            onPointerDown={(event) => {
              draggingRef.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              handlePointer(event, true);
            }}
            onPointerMove={(event) => handlePointer(event, draggingRef.current)}
            onPointerUp={(event) => {
              draggingRef.current = false;
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
              handlePointer(event, false);
            }}
            onPointerLeave={() => {
              if (!draggingRef.current) setHover(null);
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
              setHover(null);
            }}
          >
            <defs>
              <linearGradient id="chart-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5ee6c0" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#5ee6c0" stopOpacity="0" />
              </linearGradient>
            </defs>

            {yTicks.map((tick) => {
              const y = scaleY(tick);
              if (y < PADDING.top - 1 || y > PADDING.top + plotHeight + 1) return null;
              return (
                <g key={`y-${tick}`}>
                  <line
                    x1={PADDING.left}
                    x2={PADDING.left + plotWidth}
                    y1={y}
                    y2={y}
                    stroke={Math.abs(tick) < 1e-9 ? 'rgba(148,170,210,0.24)' : 'rgba(148,170,210,0.08)'}
                    strokeWidth={1}
                  />
                  <text
                    x={PADDING.left - 9}
                    y={y + 3.5}
                    textAnchor="end"
                    className="chart__tick"
                  >
                    {formatAxis(tick, yStep)}
                  </text>
                </g>
              );
            })}

            {xTicks.map((tick) => {
              const x = scaleX(tick);
              if (x < PADDING.left - 1 || x > PADDING.left + plotWidth + 1) return null;
              return (
                <g key={`x-${tick}`}>
                  <line
                    x1={x}
                    x2={x}
                    y1={PADDING.top}
                    y2={PADDING.top + plotHeight}
                    stroke="rgba(148,170,210,0.05)"
                    strokeWidth={1}
                  />
                  <text x={x} y={PADDING.top + plotHeight + 18} textAnchor="middle" className="chart__tick">
                    {formatAxis(tick, xStep)}
                  </text>
                </g>
              );
            })}

            {metric === 'height' && areaPath ? <path d={areaPath} fill="url(#chart-area)" /> : null}

            {paths.map(({ item, d }) => (
              <path
                key={item.id}
                d={d}
                fill="none"
                stroke={item.color}
                strokeWidth={item.isCurrent ? 2.4 : 1.6}
                strokeDasharray={item.isCurrent ? undefined : '5 6'}
                strokeOpacity={item.isCurrent ? 1 : 0.75}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}

            {hover ? (
              <g>
                <line
                  x1={hoverX}
                  x2={hoverX}
                  y1={PADDING.top}
                  y2={PADDING.top + plotHeight}
                  stroke="rgba(232, 238, 248, 0.22)"
                  strokeWidth={1}
                  strokeDasharray="3 4"
                />
                {series.map((item) => (
                  <circle
                    key={`hover-${item.id}`}
                    cx={hoverX}
                    cy={scaleY(readMetric(stateAtTime(item.simulation, hover.time), metric))}
                    r={item.isCurrent ? 4 : 3}
                    fill={item.color}
                    stroke="#0a1220"
                    strokeWidth={1.4}
                  />
                ))}
              </g>
            ) : null}

            <line
              x1={playheadX}
              x2={playheadX}
              y1={PADDING.top}
              y2={PADDING.top + plotHeight}
              stroke="rgba(94, 230, 192, 0.55)"
              strokeWidth={1.2}
            />
            <circle
              cx={playheadX}
              cy={scaleY(playheadValue)}
              r={7}
              fill="rgba(94, 230, 192, 0.18)"
            />
            <circle
              cx={playheadX}
              cy={scaleY(playheadValue)}
              r={3.4}
              fill="#5ee6c0"
              stroke="#061019"
              strokeWidth={1.2}
            />

            <text x={PADDING.left + plotWidth} y={PADDING.top + plotHeight + 18} textAnchor="end" className="chart__axis">
              t (s)
            </text>
          </svg>
        ) : null}

        <span className="chart__axis-unit">
          {meta.symbol} · {meta.unit}
        </span>

        {hover ? (
          <div className="chart__tooltip" style={{ left: tooltipLeft, top: 6 }} role="status">
            <div className="chart__tooltip-head">
              t = <strong>{formatFixed(hover.time, 2)} s</strong>
            </div>
            {series.map((item) => (
              <div className="chart__tooltip-row" key={`tip-${item.id}`}>
                <span className="chart__dot" style={{ background: item.color }} />
                <span className="chart__tooltip-name">{item.name}</span>
                <span className="chart__tooltip-value">
                  {formatFixed(readMetric(stateAtTime(item.simulation, hover.time), metric), metric === 'acceleration' ? 2 : 1)}
                  <small>{meta.unit}</small>
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <footer className="chart__legend">
        <div className="chart__legend-items">
          {ordered
            .slice()
            .reverse()
            .map((item) => (
              <span className="chart__legend-item" key={`legend-${item.id}`} title={`${item.name} · ${formatFixed(item.simulation.duration, 1)} s`}>
                <i
                  className={`chart__dot${item.isCurrent ? '' : ' chart__dot--hollow'}`}
                  style={{ background: item.isCurrent ? item.color : 'transparent', borderColor: item.color }}
                />
                {item.name}
              </span>
            ))}
        </div>
        <span className="chart__hint">Arrastra sobre la gráfica para mover el tiempo</span>
      </footer>
    </article>
  );
}
