/**
 * Tipos del dominio físico.
 *
 * Convención de signos: el eje vertical `y` apunta hacia arriba.
 *   - Alturas positivas => por encima del suelo (y = 0).
 *   - Velocidades y fuerzas positivas => hacia arriba.
 *   - La gravedad se declara como magnitud positiva (siempre atrae hacia abajo).
 */

export interface MotionParams {
  /** Masa del cuerpo en kilogramos. */
  mass: number;
  /** Velocidad inicial en m/s (positiva hacia arriba). */
  initialVelocity: number;
  /** Aceleración propia del cuerpo en m/s² (motor, empuje constante, etc.). */
  acceleration: number;
  /** Fuerza aplicada en newtons (positiva hacia arriba). */
  appliedForce: number;
  /** Magnitud de la gravedad en m/s². */
  gravity: number;
  /** Duración de la simulación en segundos. */
  duration: number;
  /** Altura inicial sobre el suelo en metros. */
  initialHeight: number;
  /** Coeficiente de restitución del suelo (0 = sin rebote). */
  restitution: number;
}

export type ParamKey = keyof MotionParams;

export type ParameterGroup = 'body' | 'initial' | 'dynamics' | 'time';

export interface ParameterSpec {
  key: ParamKey;
  label: string;
  shortLabel: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  decimals: number;
  group: ParameterGroup;
  hint: string;
}

/** Fuerzas derivadas de los parámetros (se recalculan en cada simulación). */
export interface DerivedForces {
  /** Peso del cuerpo: m · g (N, hacia abajo). */
  weight: number;
  /** Fuerza neta: F aplicada − peso (N, positiva hacia arriba). */
  netForce: number;
  /** Aceleración producida por las fuerzas: F neta / m. */
  dynamicAcceleration: number;
  /** Aceleración total: propia + dinámica. */
  totalAcceleration: number;
}

/**
 * Tramo de movimiento con aceleración constante.
 * La trayectoria se construye como una secuencia de tramos parabólicos;
 * un nuevo tramo comienza cada vez que el cuerpo rebota en el suelo.
 */
export interface MotionSegment {
  startTime: number;
  endTime: number;
  startHeight: number;
  startVelocity: number;
  acceleration: number;
}

export interface MotionState {
  time: number;
  /** Altura sobre el suelo (m). */
  height: number;
  /** Velocidad vertical (m/s). */
  velocity: number;
  /** Aceleración vertical (m/s²). */
  acceleration: number;
}

export type MotionSample = MotionState;

/** Resultado completo de una simulación. */
export interface MotionSimulation {
  params: MotionParams;
  forces: DerivedForces;
  segments: MotionSegment[];
  duration: number;
  maxHeight: number;
  timeToMaxHeight: number;
  /** Primer contacto con el suelo; `null` si sigue en el aire al terminar. */
  timeToLand: number | null;
  bounceCount: number;
  /** Estado del cuerpo al final de la simulación. */
  endState: MotionState;
  summary: MotionSummary;
}

export interface MotionSummary {
  maxHeight: number;
  timeToMaxHeight: number;
  timeToLand: number | null;
  /** Tiempo efectivo de vuelo (hasta el aterrizaje o el final). */
  flightTime: number;
  landed: boolean;
  bounces: number;
  weight: number;
  netForce: number;
  totalAcceleration: number;
  initialEnergy: number;
  finalEnergy: number;
  energyLoss: number;
}

export interface Scenario {
  id: string;
  name: string;
  color: string;
  params: MotionParams;
}

export type MotionMetric = 'height' | 'velocity' | 'acceleration';
