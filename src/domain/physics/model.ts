import { DEFAULT_PARAMS, PARAM_SPECS } from './parameters';
import type {
  DerivedForces,
  MotionParams,
  MotionSegment,
  MotionSimulation,
  MotionState,
  ParamKey,
} from './types';

const EPS = 1e-9;
const MAX_SEGMENTS = 240;

/**
 * Normaliza cualquier entrada a un conjunto de parámetros válido.
 * Evita valores no numéricos, masas nulas y magnitudes fuera de rango.
 */
export function sanitizeParams(input: Partial<MotionParams>): MotionParams {
  const merged = { ...DEFAULT_PARAMS, ...input };
  const result = {} as MotionParams;

  for (const spec of PARAM_SPECS) {
    const raw = Number(merged[spec.key]);
    const value = Number.isFinite(raw) ? raw : DEFAULT_PARAMS[spec.key];
    result[spec.key] = Math.min(spec.max, Math.max(spec.min, value));
  }

  return result;
}

export function clampParam(key: ParamKey, value: number): number {
  const spec = PARAM_SPECS.find((item) => item.key === key);
  if (!spec || !Number.isFinite(value)) return DEFAULT_PARAMS[key];
  return Math.min(spec.max, Math.max(spec.min, value));
}

/**
 * Dinámica: el peso y la fuerza aplicada se combinan con la masa.
 *   P = m · g
 *   F_neta = F_aplicada − P
 *   a_dinámica = F_neta / m
 *   a_total = a_propia + a_dinámica
 */
export function deriveForces(params: MotionParams): DerivedForces {
  const weight = params.mass * params.gravity;
  const netForce = params.appliedForce - weight;
  const dynamicAcceleration = netForce / params.mass;

  return {
    weight,
    netForce,
    dynamicAcceleration,
    totalAcceleration: params.acceleration + dynamicAcceleration,
  };
}

/** Altura del cuerpo dentro de un tramo (nunca por debajo del suelo). */
export function heightInSegment(segment: MotionSegment, time: number): number {
  const dt = Math.max(0, time - segment.startTime);
  const height =
    segment.startHeight + segment.startVelocity * dt + 0.5 * segment.acceleration * dt * dt;
  return Math.max(0, height);
}

/**
 * Primer instante (t > 0) en el que el cuerpo toca el suelo, resolviendo
 *   h + v·t + ½·a·t² = 0
 * Devuelve `null` si no vuelve a tocar el suelo en el futuro.
 */
export function solveGroundTime(height: number, velocity: number, acceleration: number): number | null {
  if (height <= EPS) {
    // En el suelo y moviéndose hacia abajo: impacto inmediato.
    if (velocity < -EPS) return 0;
    // En el suelo y sin energía para despegar: se mantiene apoyado.
    if (velocity <= EPS && acceleration <= EPS) return null;
  }

  if (Math.abs(acceleration) < EPS) {
    return velocity < -EPS ? -height / velocity : null;
  }

  const discriminant = velocity * velocity - 2 * acceleration * height;
  if (discriminant < 0) return null;

  const root = Math.sqrt(discriminant);
  const candidates = [(-velocity - root) / acceleration, (-velocity + root) / acceleration]
    .filter((time) => time > EPS)
    .sort((a, b) => a - b);

  return candidates.length > 0 ? candidates[0] : null;
}

/**
 * Construye la trayectoria completa del cuerpo.
 *
 * Se resuelve de forma analítica por tramos: mientras la aceleración es
 * constante, y(t) = h₀ + v₀t + ½at². Cada rebote abre un tramo nuevo
 * con la velocidad invertida y amortiguada por el coeficiente de restitución.
 */
export function simulate(input: MotionParams): MotionSimulation {
  const params = sanitizeParams(input);
  const forces = deriveForces(params);
  const acceleration = forces.totalAcceleration;
  const duration = params.duration;

  let time = 0;
  let height = Math.max(0, params.initialHeight);
  let velocity = params.initialVelocity;
  const segments: MotionSegment[] = [];
  let timeToLand: number | null = null;
  let bounceCount = 0;
  let guard = 0;

  while (time < duration - EPS && guard < MAX_SEGMENTS) {
    guard += 1;

    // En el suelo, sin velocidad y sin fuerza neta hacia arriba: reposo.
    if (height <= EPS && velocity <= EPS && acceleration <= EPS) {
      segments.push({
        startTime: time,
        endTime: duration,
        startHeight: 0,
        startVelocity: 0,
        acceleration: 0,
      });
      time = duration;
      break;
    }

    const remaining = duration - time;
    const groundTime = solveGroundTime(height, velocity, acceleration);

    if (groundTime !== null && groundTime <= remaining + EPS) {
      const endTime = Math.min(duration, time + groundTime);
      segments.push({
        startTime: time,
        endTime,
        startHeight: height,
        startVelocity: velocity,
        acceleration,
      });

      const impactVelocity = velocity + acceleration * groundTime;
      time = endTime;
      height = 0;
      if (timeToLand === null) timeToLand = time;

      const nextVelocity =
        impactVelocity < -EPS ? -params.restitution * impactVelocity : 0;
      if (nextVelocity > EPS) bounceCount += 1;
      velocity = nextVelocity;
    } else {
      segments.push({
        startTime: time,
        endTime: duration,
        startHeight: height,
        startVelocity: velocity,
        acceleration,
      });
      time = duration;
    }
  }

  if (segments.length === 0 || time < duration - EPS) {
    segments.push({
      startTime: time,
      endTime: duration,
      startHeight: height,
      startVelocity: velocity,
      acceleration: height <= EPS && velocity <= EPS ? 0 : acceleration,
    });
  }

  // Cuerpo apoyado desde el inicio: el vuelo dura 0 s.
  if (
    timeToLand === null &&
    params.initialHeight <= EPS &&
    params.initialVelocity <= EPS &&
    acceleration <= EPS
  ) {
    timeToLand = 0;
  }

  const endState = stateWithinSegments(segments, duration);

  let maxHeight = Math.max(0, params.initialHeight);
  let timeToMaxHeight = 0;

  for (const segment of segments) {
    const candidates: Array<{ time: number; height: number }> = [
      { time: segment.startTime, height: segment.startHeight },
      { time: segment.endTime, height: heightInSegment(segment, segment.endTime) },
    ];

    if (segment.startVelocity > 0 && segment.acceleration < -EPS) {
      const apexTime = segment.startTime - segment.startVelocity / segment.acceleration;
      if (apexTime > segment.startTime && apexTime < segment.endTime) {
        candidates.push({
          time: apexTime,
          height: heightInSegment(segment, apexTime),
        });
      }
    }

    for (const candidate of candidates) {
      if (candidate.height > maxHeight + 1e-9) {
        maxHeight = candidate.height;
        timeToMaxHeight = candidate.time;
      }
    }
  }

  const initialEnergy =
    0.5 * params.mass * params.initialVelocity ** 2 + params.mass * params.gravity * params.initialHeight;
  const finalEnergy =
    0.5 * params.mass * endState.velocity ** 2 + params.mass * params.gravity * endState.height;

  return {
    params,
    forces,
    segments,
    duration,
    maxHeight,
    timeToMaxHeight,
    timeToLand,
    bounceCount,
    endState,
    summary: {
      maxHeight,
      timeToMaxHeight,
      timeToLand,
      flightTime: timeToLand ?? duration,
      landed: timeToLand !== null && timeToLand <= duration + EPS,
      bounces: bounceCount,
      weight: forces.weight,
      netForce: forces.netForce,
      totalAcceleration: forces.totalAcceleration,
      initialEnergy,
      finalEnergy,
      energyLoss: initialEnergy - finalEnergy,
    },
  };
}

function findSegmentIndex(segments: MotionSegment[], time: number): number {
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index];
    if (time >= segment.startTime - EPS && time < segment.endTime - EPS) {
      return index;
    }
  }
  return segments.length - 1;
}

function stateWithinSegments(segments: MotionSegment[], time: number): MotionState {
  if (segments.length === 0) {
    return { time, height: 0, velocity: 0, acceleration: 0 };
  }

  const clamped = Math.max(0, time);
  const segment = segments[findSegmentIndex(segments, clamped)];
  const dt = Math.max(0, clamped - segment.startTime);

  return {
    time: clamped,
    height: heightInSegment(segment, clamped),
    velocity: segment.startVelocity + segment.acceleration * dt,
    acceleration: segment.acceleration,
  };
}

/** Estado del cuerpo en un instante arbitrario de la simulación. */
export function stateAtTime(simulation: MotionSimulation, time: number): MotionState {
  const clamped = Math.min(Math.max(time, 0), simulation.duration);
  return stateWithinSegments(simulation.segments, clamped);
}
