import { clampParam, sanitizeParams } from '../domain/physics/model';
import {
  DEFAULT_PARAMS,
  DEFAULT_SCENARIO_NAMES,
  MAX_SCENARIOS,
  SCENARIO_COLORS,
} from '../domain/physics/parameters';
import type { MotionMetric, MotionParams, ParamKey, Scenario } from '../domain/physics/types';

export type TabKey = 'results' | 'compare' | 'model';

export interface SimulatorState {
  params: MotionParams;
  scenarios: Scenario[];
  isPlaying: boolean;
  time: number;
  speed: number;
  loop: boolean;
  metric: MotionMetric;
  showVectors: boolean;
  tab: TabKey;
}

export type SimulatorAction =
  | { type: 'param/set'; key: ParamKey; value: number }
  | { type: 'params/reset' }
  | { type: 'params/apply'; params: MotionParams; autoplay?: boolean }
  | { type: 'playback/toggle' }
  | { type: 'playback/seek'; time: number; pause?: boolean }
  | { type: 'playback/tick'; delta: number }
  | { type: 'playback/speed'; speed: number }
  | { type: 'playback/loop' }
  | { type: 'ui/tab'; tab: TabKey }
  | { type: 'ui/metric'; metric: MotionMetric }
  | { type: 'ui/vectors' }
  | { type: 'scenario/add' }
  | { type: 'scenario/remove'; id: string }
  | { type: 'scenario/load'; id: string }
  | { type: 'app/reset' };

const STORAGE_KEY = 'kinema.simulador.v1';
const EPS = 1e-6;

export const BASE_STATE: SimulatorState = {
  params: DEFAULT_PARAMS,
  scenarios: [],
  isPlaying: true,
  time: 0,
  speed: 1,
  loop: true,
  metric: 'height',
  showVectors: true,
  tab: 'results',
};

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `scenario-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function hydrateScenarios(value: unknown): Scenario[] {
  if (!Array.isArray(value)) return [];

  return value.slice(0, MAX_SCENARIOS).flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const candidate = item as Partial<Scenario>;
    if (!candidate.params) return [];

    return [
      {
        id: typeof candidate.id === 'string' ? candidate.id : createId(),
        name:
          typeof candidate.name === 'string' && candidate.name.trim()
            ? candidate.name
            : DEFAULT_SCENARIO_NAMES[index] ?? `Escenario ${index + 1}`,
        color:
          typeof candidate.color === 'string'
            ? candidate.color
            : SCENARIO_COLORS[index % SCENARIO_COLORS.length],
        params: sanitizeParams(candidate.params),
      },
    ];
  });
}

/** Recupera la sesión anterior (parámetros y escenarios) si existe. */
export function createInitialState(): SimulatorState {
  if (typeof window === 'undefined') return BASE_STATE;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return BASE_STATE;

    const parsed = JSON.parse(raw) as { params?: MotionParams; scenarios?: unknown };
    return {
      ...BASE_STATE,
      params: sanitizeParams(parsed.params ?? DEFAULT_PARAMS),
      scenarios: hydrateScenarios(parsed.scenarios),
    };
  } catch {
    return BASE_STATE;
  }
}

export function persistState(state: SimulatorState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ params: state.params, scenarios: state.scenarios }),
    );
  } catch {
    // Almacenamiento no disponible (modo privado): se ignora.
  }
}

function clampTime(time: number, duration: number): number {
  return Math.min(Math.max(time, 0), duration);
}

export function simulatorReducer(state: SimulatorState, action: SimulatorAction): SimulatorState {
  switch (action.type) {
    case 'param/set': {
      const value = clampParam(action.key, action.value);
      if (state.params[action.key] === value) return state;
      return {
        ...state,
        params: { ...state.params, [action.key]: value },
        time: 0,
      };
    }

    case 'params/reset':
      return { ...state, params: DEFAULT_PARAMS, time: 0 };

    case 'params/apply':
      return {
        ...state,
        params: sanitizeParams(action.params),
        time: 0,
        isPlaying: action.autoplay ?? state.isPlaying,
      };

    case 'playback/toggle': {
      if (!state.isPlaying && state.time >= state.params.duration - EPS) {
        return { ...state, time: 0, isPlaying: true };
      }
      return { ...state, isPlaying: !state.isPlaying };
    }

    case 'playback/seek':
      return {
        ...state,
        time: clampTime(action.time, state.params.duration),
        isPlaying: action.pause ? false : state.isPlaying,
      };

    case 'playback/tick': {
      if (!state.isPlaying) return state;
      const duration = state.params.duration;
      const next = state.time + action.delta * state.speed;

      if (next >= duration) {
        if (state.loop) {
          return { ...state, time: next % duration };
        }
        return { ...state, time: duration, isPlaying: false };
      }

      return { ...state, time: next };
    }

    case 'playback/speed':
      return { ...state, speed: action.speed };

    case 'playback/loop':
      return { ...state, loop: !state.loop };

    case 'ui/tab':
      return { ...state, tab: action.tab };

    case 'ui/metric':
      return { ...state, metric: action.metric };

    case 'ui/vectors':
      return { ...state, showVectors: !state.showVectors };

    case 'scenario/add': {
      if (state.scenarios.length >= MAX_SCENARIOS) return state;
      const index = state.scenarios.length;
      const usedNames = new Set(state.scenarios.map((scenario) => scenario.name));
      const usedColors = new Set(state.scenarios.map((scenario) => scenario.color));
      const scenario: Scenario = {
        id: createId(),
        name:
          DEFAULT_SCENARIO_NAMES.find((name) => !usedNames.has(name)) ?? `Escenario ${index + 1}`,
        color:
          SCENARIO_COLORS.find((color) => !usedColors.has(color)) ??
          SCENARIO_COLORS[index % SCENARIO_COLORS.length],
        params: { ...state.params },
      };
      return { ...state, scenarios: [...state.scenarios, scenario] };
    }

    case 'scenario/remove':
      return {
        ...state,
        scenarios: state.scenarios.filter((scenario) => scenario.id !== action.id),
      };

    case 'scenario/load': {
      const scenario = state.scenarios.find((item) => item.id === action.id);
      if (!scenario) return state;
      return {
        ...state,
        params: sanitizeParams(scenario.params),
        time: 0,
        isPlaying: true,
      };
    }

    case 'app/reset':
      return { ...BASE_STATE, isPlaying: false };

    default:
      return state;
  }
}
