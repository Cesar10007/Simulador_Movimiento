import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { simulate, stateAtTime } from '../domain/physics/model';
import { sampleMotion } from '../domain/physics/sampling';
import { CURRENT_SCENARIO_COLOR, MAX_SCENARIOS } from '../domain/physics/parameters';
import type {
  MotionMetric,
  MotionParams,
  MotionSample,
  MotionSimulation,
  MotionState,
  ParamKey,
  Scenario,
} from '../domain/physics/types';
import { useAnimationFrame } from './hooks/useAnimationFrame';
import {
  createInitialState,
  persistState,
  simulatorReducer,
  type SimulatorState,
  type TabKey,
} from './simulatorState';

/** Serie de datos lista para gráficas y comparaciones. */
export interface SimulationSeries {
  id: string;
  name: string;
  color: string;
  isCurrent: boolean;
  simulation: MotionSimulation;
  samples: MotionSample[];
}

export interface SimulatorActions {
  setParam: (key: ParamKey, value: number) => void;
  resetParams: () => void;
  applyPreset: (params: MotionParams) => void;
  togglePlay: () => void;
  seek: (time: number, pause?: boolean) => void;
  setSpeed: (speed: number) => void;
  toggleLoop: () => void;
  setTab: (tab: TabKey) => void;
  setMetric: (metric: MotionMetric) => void;
  toggleVectors: () => void;
  addScenario: () => void;
  removeScenario: (id: string) => void;
  loadScenario: (id: string) => void;
  resetApp: () => void;
}

export interface UseSimulatorResult {
  state: SimulatorState;
  simulation: MotionSimulation;
  samples: MotionSample[];
  currentSeries: SimulationSeries;
  scenarioSeries: SimulationSeries[];
  scenarios: Scenario[];
  canAddScenario: boolean;
  stateAt: (time: number) => MotionState;
  actions: SimulatorActions;
}

export function useSimulator(): UseSimulatorResult {
  const [state, dispatch] = useReducer(simulatorReducer, undefined, createInitialState);

  const simulation = useMemo(() => simulate(state.params), [state.params]);
  const samples = useMemo(() => sampleMotion(simulation, 320), [simulation]);

  const scenarioSeries = useMemo<SimulationSeries[]>(
    () =>
      state.scenarios.map((scenario) => {
        const scenarioSimulation = simulate(scenario.params);
        return {
          id: scenario.id,
          name: scenario.name,
          color: scenario.color,
          isCurrent: false,
          simulation: scenarioSimulation,
          samples: sampleMotion(scenarioSimulation, 200),
        };
      }),
    [state.scenarios],
  );

  const currentSeries = useMemo<SimulationSeries>(
    () => ({
      id: 'current',
      name: 'Escenario actual',
      color: CURRENT_SCENARIO_COLOR,
      isCurrent: true,
      simulation,
      samples,
    }),
    [simulation, samples],
  );

  // Reloj de simulación: avanza el tiempo mientras la reproducción está activa.
  const tick = useCallback((delta: number) => {
    dispatch({ type: 'playback/tick', delta });
  }, []);

  useAnimationFrame(tick, state.isPlaying);

  // Persistencia de parámetros y escenarios entre sesiones
  // (sólo cuando cambian: el reloj de animación no debe escribir en disco).
  useEffect(() => {
    persistState(state);
  }, [state.params, state.scenarios]);

  const actions = useMemo<SimulatorActions>(
    () => ({
      setParam: (key, value) => dispatch({ type: 'param/set', key, value }),
      resetParams: () => dispatch({ type: 'params/reset' }),
      applyPreset: (params) => dispatch({ type: 'params/apply', params, autoplay: true }),
      togglePlay: () => dispatch({ type: 'playback/toggle' }),
      seek: (time, pause = false) => dispatch({ type: 'playback/seek', time, pause }),
      setSpeed: (speed) => dispatch({ type: 'playback/speed', speed }),
      toggleLoop: () => dispatch({ type: 'playback/loop' }),
      setTab: (tab) => dispatch({ type: 'ui/tab', tab }),
      setMetric: (metric) => dispatch({ type: 'ui/metric', metric }),
      toggleVectors: () => dispatch({ type: 'ui/vectors' }),
      addScenario: () => dispatch({ type: 'scenario/add' }),
      removeScenario: (id) => dispatch({ type: 'scenario/remove', id }),
      loadScenario: (id) => dispatch({ type: 'scenario/load', id }),
      resetApp: () => dispatch({ type: 'app/reset' }),
    }),
    [],
  );

  const stateAt = useCallback((time: number) => stateAtTime(simulation, time), [simulation]);

  return {
    state,
    simulation,
    samples,
    currentSeries,
    scenarioSeries,
    scenarios: state.scenarios,
    canAddScenario: state.scenarios.length < MAX_SCENARIOS,
    stateAt,
    actions,
  };
}
