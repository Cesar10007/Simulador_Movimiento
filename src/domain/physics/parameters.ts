import type { MotionParams, ParameterGroup, ParameterSpec } from './types';

/**
 * Especificación única de cada variable: se usa para validar el modelo,
 * construir los controles de la interfaz y formatear los valores.
 */
export const PARAM_SPECS: readonly ParameterSpec[] = [
  {
    key: 'mass',
    label: 'Masa',
    shortLabel: 'm',
    unit: 'kg',
    min: 0.1,
    max: 100,
    step: 0.1,
    decimals: 1,
    group: 'body',
    hint: 'Cantidad de materia del cuerpo. Afecta la inercia y la aceleración que producen las fuerzas (a = F / m).',
  },
  {
    key: 'initialVelocity',
    label: 'Velocidad inicial',
    shortLabel: 'v₀',
    unit: 'm/s',
    min: -50,
    max: 50,
    step: 0.5,
    decimals: 1,
    group: 'initial',
    hint: 'Velocidad con la que parte el cuerpo. Valores positivos apuntan hacia arriba; negativos, hacia abajo.',
  },
  {
    key: 'initialHeight',
    label: 'Altura inicial',
    shortLabel: 'h₀',
    unit: 'm',
    min: 0,
    max: 120,
    step: 0.5,
    decimals: 1,
    group: 'initial',
    hint: 'Posición vertical de partida medida desde el suelo.',
  },
  {
    key: 'acceleration',
    label: 'Aceleración propia',
    shortLabel: 'a₀',
    unit: 'm/s²',
    min: -20,
    max: 20,
    step: 0.1,
    decimals: 1,
    group: 'dynamics',
    hint: 'Aceleración constante adicional del cuerpo (por ejemplo, el empuje de un motor). Se suma a la aceleración de las fuerzas.',
  },
  {
    key: 'appliedForce',
    label: 'Fuerza aplicada',
    shortLabel: 'F',
    unit: 'N',
    min: -300,
    max: 300,
    step: 1,
    decimals: 0,
    group: 'dynamics',
    hint: 'Fuerza externa constante sobre el cuerpo. Positiva hacia arriba, negativa hacia abajo.',
  },
  {
    key: 'gravity',
    label: 'Gravedad',
    shortLabel: 'g',
    unit: 'm/s²',
    min: 0,
    max: 25,
    step: 0.01,
    decimals: 2,
    group: 'dynamics',
    hint: 'Magnitud del campo gravitatorio. Tierra: 9,81 · Luna: 1,62 · Marte: 3,71 · Júpiter: 24,79.',
  },
  {
    key: 'duration',
    label: 'Tiempo de simulación',
    shortLabel: 't',
    unit: 's',
    min: 1,
    max: 30,
    step: 0.5,
    decimals: 1,
    group: 'time',
    hint: 'Intervalo de tiempo que se simula y se grafica.',
  },
  {
    key: 'restitution',
    label: 'Rebote del suelo',
    shortLabel: 'e',
    unit: '',
    min: 0,
    max: 0.9,
    step: 0.05,
    decimals: 2,
    group: 'time',
    hint: 'Coeficiente de restitución: fracción de la velocidad que conserva el cuerpo al chocar con el suelo. 0 = se detiene.',
  },
];

export const PARAM_SPEC_BY_KEY = Object.fromEntries(
  PARAM_SPECS.map((spec) => [spec.key, spec]),
) as Record<keyof MotionParams, ParameterSpec>;

export const PARAM_GROUPS: ReadonlyArray<{ id: ParameterGroup; label: string; caption: string }> = [
  { id: 'body', label: 'Cuerpo', caption: 'Inercia del sistema' },
  { id: 'initial', label: 'Condiciones iniciales', caption: 'Punto de partida' },
  { id: 'dynamics', label: 'Fuerzas y gravedad', caption: 'Lo que impulsa y frena' },
  { id: 'time', label: 'Simulación', caption: 'Ventana de observación' },
];

export const DEFAULT_PARAMS: MotionParams = {
  mass: 2,
  initialVelocity: 0,
  acceleration: 0,
  appliedForce: 0,
  gravity: 9.81,
  duration: 3.5,
  initialHeight: 45,
  restitution: 0,
};

export const MAX_SCENARIOS = 4;

/** Colores reservados para los escenarios guardados (el actual usa el acento menta). */
export const SCENARIO_COLORS = ['#ffb457', '#b388ff', '#6aa7ff', '#ff8fa3'] as const;

export const CURRENT_SCENARIO_COLOR = '#5ee6c0';

/** Gravedades de referencia de distintos cuerpos del sistema solar. */
export interface GravityPreset {
  id: string;
  name: string;
  gravity: number;
  color: string;
}

export const GRAVITY_PRESETS: readonly GravityPreset[] = [
  { id: 'pluto', name: 'Plutón', gravity: 0.62, color: '#b9a99a' },
  { id: 'moon', name: 'Luna', gravity: 1.62, color: '#cfd6e4' },
  { id: 'mercury', name: 'Mercurio', gravity: 3.7, color: '#a9a29c' },
  { id: 'mars', name: 'Marte', gravity: 3.71, color: '#e2795b' },
  { id: 'uranus', name: 'Urano', gravity: 8.69, color: '#7fd8e8' },
  { id: 'venus', name: 'Venus', gravity: 8.87, color: '#e6c77a' },
  { id: 'earth', name: 'Tierra', gravity: 9.81, color: '#5b9bd5' },
  { id: 'saturn', name: 'Saturno', gravity: 10.44, color: '#e3c98f' },
  { id: 'neptune', name: 'Neptuno', gravity: 11.15, color: '#5f8bff' },
  { id: 'jupiter', name: 'Júpiter', gravity: 24.79, color: '#d9a06b' },
];

export interface Preset {
  id: string;
  name: string;
  description: string;
  params: MotionParams;
}

/** Casos de estudio listos para usar en clase. */
export const PRESETS: readonly Preset[] = [
  {
    id: 'free-fall',
    name: 'Caída libre',
    description: 'Se suelta un cuerpo desde 45 m sobre la Tierra.',
    params: {
      mass: 2,
      initialVelocity: 0,
      acceleration: 0,
      appliedForce: 0,
      gravity: 9.81,
      duration: 3.5,
      initialHeight: 45,
      restitution: 0,
    },
  },
  {
    id: 'vertical-launch',
    name: 'Lanzamiento vertical',
    description: 'Sale del suelo a 20 m/s y vuelve a caer.',
    params: {
      mass: 1,
      initialVelocity: 20,
      acceleration: 0,
      appliedForce: 0,
      gravity: 9.81,
      duration: 4.5,
      initialHeight: 1.5,
      restitution: 0,
    },
  },
  {
    id: 'rocket',
    name: 'Cohete de prueba',
    description: 'Empuje de 30 N sobre 2 kg desde el suelo.',
    params: {
      mass: 2,
      initialVelocity: 0,
      acceleration: 0,
      appliedForce: 30,
      gravity: 9.81,
      duration: 5,
      initialHeight: 0,
      restitution: 0,
    },
  },
  {
    id: 'moon',
    name: 'Luna',
    description: 'Caída desde 45 m con g = 1,62 m/s² y rebote.',
    params: {
      mass: 2,
      initialVelocity: 0,
      acceleration: 0,
      appliedForce: 0,
      gravity: 1.62,
      duration: 8,
      initialHeight: 45,
      restitution: 0.4,
    },
  },
  {
    id: 'mars',
    name: 'Marte',
    description: 'Caída desde 30 m con g = 3,71 m/s² y un pequeño rebote.',
    params: {
      mass: 1.5,
      initialVelocity: 0,
      acceleration: 0,
      appliedForce: 0,
      gravity: 3.71,
      duration: 4.5,
      initialHeight: 30,
      restitution: 0.3,
    },
  },
  {
    id: 'jupiter',
    name: 'Júpiter',
    description: 'Caída desde 60 m con g = 24,79 m/s², la gravedad más intensa.',
    params: {
      mass: 2,
      initialVelocity: 0,
      acceleration: 0,
      appliedForce: 0,
      gravity: 24.79,
      duration: 3,
      initialHeight: 60,
      restitution: 0,
    },
  },
  {
    id: 'hover',
    name: 'Suspensión',
    description: 'La fuerza aplicada iguala al peso: el cuerpo flota.',
    params: {
      mass: 2,
      initialVelocity: 0,
      acceleration: 0,
      appliedForce: 20,
      gravity: 10,
      duration: 4,
      initialHeight: 10,
      restitution: 0,
    },
  },
  {
    id: 'retro-rocket',
    name: 'Frenado',
    description: 'Un retrocohete de 12 N frena un lanzamiento de 22 m/s.',
    params: {
      mass: 1.5,
      initialVelocity: 22,
      acceleration: 0,
      appliedForce: -12,
      gravity: 9.81,
      duration: 4,
      initialHeight: 0,
      restitution: 0,
    },
  },
];

export const DEFAULT_SCENARIO_NAMES = ['Escenario A', 'Escenario B', 'Escenario C', 'Escenario D'];
