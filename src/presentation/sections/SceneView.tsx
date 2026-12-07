import { useEffect, useRef, type CSSProperties } from 'react';
import { stateAtTime } from '../../domain/physics/model';
import { formatFixed, formatNumber } from '../../domain/physics/format';
import type { MotionSimulation } from '../../domain/physics/types';
import { IconArrowDown, IconArrowUp, IconLoop, IconPause, IconPlay, IconRestart } from '../components/Icons';
import { Toggle } from '../components/Toggle';
import { useElementSize } from '../hooks/useElementSize';
import { renderScene } from '../render/sceneRenderer';

interface SceneViewProps {
  simulation: MotionSimulation;
  time: number;
  isPlaying: boolean;
  speed: number;
  loop: boolean;
  showVectors: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number, pause?: boolean) => void;
  onSpeedChange: (speed: number) => void;
  onToggleLoop: () => void;
  onToggleVectors: () => void;
}

const SPEEDS = [0.5, 1, 2] as const;

export function SceneView({
  simulation,
  time,
  isPlaying,
  speed,
  loop,
  showVectors,
  onTogglePlay,
  onSeek,
  onSpeedChange,
  onToggleLoop,
  onToggleVectors,
}: SceneViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { ref: containerRef, width, height } = useElementSize<HTMLDivElement>();

  const state = stateAtTime(simulation, time);
  const duration = simulation.duration;
  const onGround = state.height < 0.02 && Math.abs(state.velocity) < 0.08;
  const landed = simulation.timeToLand !== null && time >= simulation.timeToLand - 1e-6;

  const status = onGround
    ? landed
      ? { label: 'En reposo', tone: 'neutral' }
      : { label: 'En el suelo', tone: 'neutral' }
    : state.velocity > 0.05
      ? { label: 'Ascendiendo', tone: 'up' }
      : state.velocity < -0.05
        ? { label: 'Descendiendo', tone: 'down' }
        : { label: 'En suspensión', tone: 'neutral' };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderScene({ ctx, width, height, simulation, time, showVectors });
  }, [width, height, simulation, time, showVectors]);

  const timelineStyle = {
    '--fill': `${duration > 0 ? (time / duration) * 100 : 0}%`,
  } as CSSProperties;

  return (
    <article className="card scene" aria-labelledby="scene-title">
      <header className="card__head">
        <div>
          <span className="eyebrow">Escena</span>
          <h2 id="scene-title">Movimiento vertical</h2>
        </div>
        <div className="card__tools">
          <Toggle
            checked={showVectors}
            onChange={onToggleVectors}
            label="Vectores"
            title="Mostrar velocidad, peso y fuerza aplicada"
          />
        </div>
      </header>

      <div className="scene__canvas" ref={containerRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Cuerpo de ${formatNumber(simulation.params.mass, 1)} kilogramos a ${formatNumber(
            state.height,
            1,
          )} metros de altura, con velocidad de ${formatNumber(state.velocity, 1)} metros por segundo.`}
        />
        <div className={`scene__badge scene__badge--${status.tone}`}>
          <span className="scene__badge-dot" aria-hidden="true" />
          {status.label}
        </div>
        {showVectors ? (
          <div className="vector-legend" aria-hidden="true">
            <span title="Velocidad">
              <i style={{ background: '#6aa7ff' }} />v
            </span>
            <span title="Peso">
              <i style={{ background: '#ff8fa3' }} />P
            </span>
            <span title="Fuerza aplicada">
              <i style={{ background: '#ffb457' }} />F
            </span>
          </div>
        ) : null}
      </div>

      <div className="telemetry" aria-label="Lecturas instantáneas">
        <div className="telemetry__item">
          <span className="telemetry__label">Tiempo</span>
          <span className="telemetry__value">
            {formatFixed(time, 2)}
            <small>s</small>
          </span>
        </div>
        <div className="telemetry__item telemetry__item--accent">
          <span className="telemetry__label">Altura</span>
          <span className="telemetry__value">
            {formatFixed(state.height, 1)}
            <small>m</small>
          </span>
        </div>
        <div className="telemetry__item">
          <span className="telemetry__label">Velocidad</span>
          <span
            className={`telemetry__value${
              state.velocity > 0.05 ? ' is-up' : state.velocity < -0.05 ? ' is-down' : ''
            }`}
          >
            {state.velocity > 0.05 ? <IconArrowUp size={14} /> : null}
            {state.velocity < -0.05 ? <IconArrowDown size={14} /> : null}
            {formatFixed(state.velocity, 1)}
            <small>m/s</small>
          </span>
        </div>
        <div className="telemetry__item">
          <span className="telemetry__label">Aceleración</span>
          <span className="telemetry__value">
            {formatFixed(simulation.forces.totalAcceleration, 2)}
            <small>m/s²</small>
          </span>
        </div>
      </div>

      <div className="playback">
        <button
          type="button"
          className="play-btn"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pausar la simulación' : 'Reproducir la simulación'}
          title={isPlaying ? 'Pausar (espacio)' : 'Reproducir (espacio)'}
        >
          {isPlaying ? <IconPause size={19} /> : <IconPlay size={19} />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => onSeek(0, true)}
          title="Reiniciar el tiempo (R)"
          aria-label="Reiniciar el tiempo"
        >
          <IconRestart size={16} />
        </button>

        <div className="playback__timeline">
          <input
            className="slider slider--timeline"
            type="range"
            min={0}
            max={duration}
            step={0.01}
            value={Math.min(time, duration)}
            onChange={(event) => onSeek(Number(event.target.value), true)}
            style={timelineStyle}
            aria-label="Posición en el tiempo"
          />
          <span className="playback__time">
            <strong>{formatFixed(time, 2)}</strong>
            <span>/ {formatFixed(duration, 2)} s</span>
          </span>
        </div>

        <div className="playback__speed" role="group" aria-label="Velocidad de reproducción">
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              className={`speed-btn${speed === value ? ' is-active' : ''}`}
              aria-pressed={speed === value}
              onClick={() => onSpeedChange(value)}
              title={`Reproducir a ${value}×`}
            >
              {String(value).replace('.', ',')}×
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`icon-btn${loop ? ' is-active' : ''}`}
          onClick={onToggleLoop}
          aria-pressed={loop}
          title={loop ? 'Desactivar repetición' : 'Repetir la simulación'}
          aria-label="Repetir la simulación"
        >
          <IconLoop size={16} />
        </button>
      </div>
    </article>
  );
}
