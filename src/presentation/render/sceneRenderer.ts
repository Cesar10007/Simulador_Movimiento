import { stateAtTime } from '../../domain/physics/model';
import { formatAxis, formatFixed } from '../../domain/physics/format';
import type { MotionSimulation } from '../../domain/physics/types';
import { clamp, niceTicks } from '../utils/chart';

export interface SceneRenderInput {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  simulation: MotionSimulation;
  time: number;
  showVectors: boolean;
}

const FONT =
  '"Inter Variable", "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const COLORS = {
  grid: 'rgba(148, 170, 210, 0.09)',
  gridStrong: 'rgba(148, 170, 210, 0.2)',
  ruler: '#7c8aa5',
  dim: '#74839d',
  accent: '#5ee6c0',
  accentSoft: 'rgba(94, 230, 192, 0.4)',
  blue: '#6aa7ff',
  rose: '#ff8fa3',
  amber: '#ffb457',
  ground: 'rgba(148, 170, 210, 0.5)',
};

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  fromY: number,
  toY: number,
  color: string,
  label: string,
) {
  const delta = toY - fromY;
  if (Math.abs(delta) < 6) return;

  const direction = Math.sign(delta);
  const head = 6;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, fromY);
  ctx.lineTo(x, toY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x, toY);
  ctx.lineTo(x - 4.6, toY - direction * head);
  ctx.lineTo(x + 4.6, toY - direction * head);
  ctx.closePath();
  ctx.fill();

  ctx.font = `600 10px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(label, x + 8, (fromY + toY) / 2);
  ctx.restore();
}

/**
 * Dibuja la escena del movimiento: referencia de alturas, estela, cuerpo,
 * suelo y vectores de velocidad y fuerzas.
 */
export function renderScene({ ctx, width, height, simulation, time, showVectors }: SceneRenderInput) {
  if (width <= 0 || height <= 0) return;

  const compact = width < 520;
  const padLeft = compact ? 46 : 62;
  const padRight = compact ? 16 : 26;
  const padTop = 40;
  const padBottom = 40;

  const groundY = height - padBottom;
  const plotWidth = Math.max(40, width - padLeft - padRight);
  const plotHeight = Math.max(60, groundY - padTop);
  const centerX = padLeft + plotWidth * 0.55;

  const params = simulation.params;
  const state = stateAtTime(simulation, time);
  const referenceHeight = Math.max(simulation.maxHeight, params.initialHeight, 1);
  const worldMax = referenceHeight * 1.1;
  const scale = plotHeight / worldMax;
  const toY = (value: number) => groundY - clamp(value, 0, worldMax) * scale;
  const toYRaw = (value: number) => groundY - value * scale;

  ctx.clearRect(0, 0, width, height);

  // Fondo con un brillo suave detrás de la trayectoria.
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#0b1424');
  background.addColorStop(0.55, '#080f1b');
  background.addColorStop(1, '#060b13');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    centerX,
    toYRaw(referenceHeight * 0.45),
    8,
    centerX,
    toYRaw(referenceHeight * 0.45),
    Math.max(width * 0.7, 260),
  );
  glow.addColorStop(0, 'rgba(94, 230, 192, 0.1)');
  glow.addColorStop(0.55, 'rgba(88, 166, 255, 0.045)');
  glow.addColorStop(1, 'rgba(6, 11, 19, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Guía vertical de la trayectoria.
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 170, 210, 0.08)';
  ctx.setLineDash([2, 7]);
  ctx.beginPath();
  ctx.moveTo(centerX, padTop - 16);
  ctx.lineTo(centerX, groundY);
  ctx.stroke();
  ctx.restore();

  // Escala y cuadrícula.
  const ticks = niceTicks(0, worldMax, compact ? 5 : 6).filter(
    (tick) => tick >= 0 && tick <= worldMax,
  );
  const tickStep = ticks.length > 1 ? ticks[1] - ticks[0] : 1;

  ctx.font = `11px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (const tick of ticks) {
    const y = Math.round(toY(tick)) + 0.5;

    ctx.strokeStyle = tick === 0 ? COLORS.gridStrong : COLORS.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 170, 210, 0.28)';
    ctx.beginPath();
    ctx.moveTo(padLeft - 6, y);
    ctx.lineTo(padLeft, y);
    ctx.stroke();

    if (tick > 0) {
      ctx.fillStyle = COLORS.ruler;
      ctx.fillText(formatAxis(tick, tickStep), padLeft - 11, y);
    }
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.dim;
  ctx.font = `600 9px ${FONT}`;
  ctx.fillText('ALTURA (m)', padLeft - 8, padTop - 18);

  // Líneas de referencia: altura inicial y altura máxima.
  const initialY = toY(params.initialHeight);
  if (params.initialHeight > 0.02) {
    ctx.save();
    ctx.strokeStyle = 'rgba(106, 167, 255, 0.42)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, initialY + 0.5);
    ctx.lineTo(width - padRight, initialY + 0.5);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = COLORS.blue;
    ctx.font = `10px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `h₀ ${formatFixed(params.initialHeight, 1)} m`,
      width - padRight,
      clamp(initialY - 5, padTop + 4, groundY - 4),
    );
  }

  const maxY = toY(simulation.maxHeight);
  if (simulation.maxHeight - params.initialHeight > 0.08) {
    ctx.save();
    ctx.strokeStyle = 'rgba(94, 230, 192, 0.32)';
    ctx.setLineDash([2, 6]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, maxY + 0.5);
    ctx.lineTo(width - padRight, maxY + 0.5);
    ctx.stroke();
    ctx.restore();

    if (Math.abs(maxY - initialY) > 16) {
      ctx.fillStyle = COLORS.accent;
      ctx.font = `10px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        `máx ${formatFixed(simulation.maxHeight, 1)} m`,
        width - padRight,
        clamp(maxY - 4, padTop + 4, groundY - 4),
      );
    }
  }

  // Suelo.
  const groundFill = ctx.createLinearGradient(0, groundY, 0, height);
  groundFill.addColorStop(0, 'rgba(18, 28, 44, 0.95)');
  groundFill.addColorStop(1, 'rgba(7, 12, 20, 0.98)');
  ctx.fillStyle = groundFill;
  ctx.fillRect(0, groundY, width, height - groundY);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, groundY, width, height - groundY);
  ctx.clip();
  ctx.strokeStyle = 'rgba(148, 170, 210, 0.11)';
  ctx.lineWidth = 1;
  for (let x = -20; x < width + 20; x += 13) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 1);
    ctx.lineTo(x - 14, groundY + 18);
    ctx.stroke();
  }
  ctx.restore();

  const groundLine = ctx.createLinearGradient(padLeft, 0, width - padRight, 0);
  groundLine.addColorStop(0, 'rgba(148, 170, 210, 0.15)');
  groundLine.addColorStop(0.5, 'rgba(190, 210, 235, 0.6)');
  groundLine.addColorStop(1, 'rgba(148, 170, 210, 0.15)');
  ctx.strokeStyle = groundLine;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(padLeft - 8, groundY + 0.5);
  ctx.lineTo(width - padRight, groundY + 0.5);
  ctx.stroke();

  // Etiqueta del suelo y origen de la escala.
  ctx.fillStyle = 'rgba(148, 170, 210, 0.42)';
  ctx.font = `600 9px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUELO', width - padRight, groundY + 13);

  ctx.fillStyle = COLORS.ruler;
  ctx.font = `11px ${FONT}`;
  ctx.fillText('0', padLeft - 11, groundY - 9);

  // Estela del recorrido.
  const trailCount = 26;
  if (time > 0.02) {
    for (let index = 1; index <= trailCount; index += 1) {
      const trailTime = (time * index) / trailCount;
      const trailHeight = stateAtTime(simulation, trailTime).height;
      if (trailHeight <= 0.001) continue;
      const alpha = 0.04 + 0.26 * (index / trailCount);
      ctx.beginPath();
      ctx.fillStyle = `rgba(94, 230, 192, ${alpha.toFixed(3)})`;
      ctx.arc(centerX, toY(trailHeight), 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sombra en el suelo.
  const shadowAlpha = 0.24 * (1 - clamp(state.height / worldMax, 0, 1)) + 0.04;
  ctx.beginPath();
  ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha.toFixed(3)})`;
  ctx.ellipse(centerX, groundY + 2, 18, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo (se apoya sobre el suelo cuando la altura es cero).
  const radius = clamp(9 + Math.sqrt(params.mass) * 2.3, 9, 19);
  const objectY = Math.min(toY(state.height), groundY - radius);

  ctx.save();
  ctx.shadowColor = 'rgba(94, 230, 192, 0.55)';
  ctx.shadowBlur = 22;
  const bodyGradient = ctx.createRadialGradient(
    centerX - radius * 0.35,
    objectY - radius * 0.4,
    radius * 0.12,
    centerX,
    objectY,
    radius * 1.05,
  );
  bodyGradient.addColorStop(0, '#effffa');
  bodyGradient.addColorStop(0.42, '#8ff7d9');
  bodyGradient.addColorStop(1, '#25a184');
  ctx.beginPath();
  ctx.fillStyle = bodyGradient;
  ctx.arc(centerX, objectY, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1;
  ctx.arc(centerX, objectY, radius - 0.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.arc(centerX - radius * 0.34, objectY - radius * 0.38, radius * 0.18, 0, Math.PI * 2);
  ctx.fill();

  if (state.height <= 0.02 && time > 0.05) {
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(94, 230, 192, 0.35)';
    ctx.lineWidth = 1;
    ctx.ellipse(centerX, groundY + 1, radius * 1.9, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Vectores didácticos: velocidad, peso y fuerza aplicada.
  if (showVectors) {
    const { velocity } = state;
    if (Math.abs(velocity) > 0.08) {
      const length = clamp(Math.abs(velocity) * 2.6, 10, Math.min(96, plotHeight * 0.42));
      const startY = clamp(
        velocity > 0 ? objectY - radius - 5 : objectY + radius + 5,
        padTop + 2,
        groundY - 2,
      );
      const endY = clamp(velocity > 0 ? startY - length : startY + length, padTop + 2, groundY - 2);
      drawArrow(ctx, centerX, startY, endY, COLORS.blue, 'v');
    }

    const weight = simulation.forces.weight;
    if (weight > 0.15) {
      const length = clamp(weight * 1.2, 12, 70);
      drawArrow(
        ctx,
        centerX - radius - 26,
        objectY,
        Math.min(objectY + length, groundY - 2),
        COLORS.rose,
        'P',
      );
    }

    const force = params.appliedForce;
    if (Math.abs(force) > 0.15) {
      const length = clamp(Math.abs(force) * 1.2, 12, 70);
      const forceEnd = clamp(
        force > 0 ? objectY - length : objectY + length,
        padTop + 2,
        groundY - 2,
      );
      drawArrow(ctx, centerX + radius + 26, objectY, forceEnd, COLORS.amber, 'F');
    }
  }

  // Línea de lectura de la altura actual.
  if (state.height > 0.02 && Math.abs(initialY - objectY) > 2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(94, 230, 192, 0.22)';
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, objectY + 0.5);
    ctx.lineTo(centerX - radius - 8, objectY + 0.5);
    ctx.stroke();
    ctx.restore();
  }
}
