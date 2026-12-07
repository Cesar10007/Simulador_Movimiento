import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSimulator } from './application/useSimulator';
import type { TabKey } from './application/simulatorState';
import { MAX_SCENARIOS } from './domain/physics/parameters';
import { IconBook, IconCompare, IconTable } from './presentation/components/Icons';
import { Tabs, type TabOption } from './presentation/components/Tabs';
import { useKeyboardShortcuts } from './presentation/hooks/useKeyboardShortcuts';
import { ChartPanel } from './presentation/sections/ChartPanel';
import { ComparisonPanel } from './presentation/sections/ComparisonPanel';
import { ControlPanel } from './presentation/sections/ControlPanel';
import { Header } from './presentation/sections/Header';
import { ModelPanel } from './presentation/sections/ModelPanel';
import { ResultsPanel } from './presentation/sections/ResultsPanel';
import { SceneView } from './presentation/sections/SceneView';

const TAB_OPTIONS: ReadonlyArray<TabOption<TabKey>> = [
  { value: 'results', label: 'Resultados', icon: <IconTable size={15} /> },
  { value: 'compare', label: 'Comparación', icon: <IconCompare size={15} /> },
  { value: 'model', label: 'Modelo', icon: <IconBook size={15} /> },
];

export default function App() {
  const {
    state,
    simulation,
    currentSeries,
    scenarioSeries,
    scenarios,
    canAddScenario,
    actions,
  } = useSimulator();

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const chartSeries = useMemo(
    () => [currentSeries, ...scenarioSeries],
    [currentSeries, scenarioSeries],
  );

  const handleSaveScenario = useCallback(() => {
    if (!canAddScenario) {
      setToast(`Ya hay ${MAX_SCENARIOS} escenarios. Elimina uno desde Comparación.`);
      return;
    }
    actions.addScenario();
    setToast('Escenario fijado · su curva ya aparece en la gráfica');
  }, [actions, canAddScenario]);

  const handleOpenGuide = useCallback(() => {
    actions.setTab('model');
    window.requestAnimationFrame(() => {
      document.getElementById('detalle')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [actions]);

  const handleResetParams = useCallback(() => {
    actions.resetParams();
    setToast('Variables restablecidas a los valores iniciales');
  }, [actions]);

  useKeyboardShortcuts({
    onTogglePlay: actions.togglePlay,
    onReset: () => actions.seek(0, true),
    onStep: (delta) => actions.seek(state.time + delta, true),
  });

  return (
    <div className="app">
      <Header onOpenGuide={handleOpenGuide} onResetParams={handleResetParams} />

      <main className="layout">
        <ControlPanel
          params={state.params}
          scenarioCount={scenarios.length}
          canAddScenario={canAddScenario}
          onParamChange={actions.setParam}
          onResetParams={handleResetParams}
          onApplyPreset={actions.applyPreset}
          onSaveScenario={handleSaveScenario}
        />

        <div className="stage">
          <div className="workspace">
            <SceneView
              simulation={simulation}
              time={state.time}
              isPlaying={state.isPlaying}
              speed={state.speed}
              loop={state.loop}
              showVectors={state.showVectors}
              onTogglePlay={actions.togglePlay}
              onSeek={actions.seek}
              onSpeedChange={actions.setSpeed}
              onToggleLoop={actions.toggleLoop}
              onToggleVectors={actions.toggleVectors}
            />

            <ChartPanel
              series={chartSeries}
              activeSeries={currentSeries}
              metric={state.metric}
              time={state.time}
              onMetricChange={actions.setMetric}
              onScrub={actions.seek}
            />
          </div>

          <section className="card detail" id="detalle" aria-label="Resultados y documentación">
            <div className="detail__head">
              <Tabs value={state.tab} options={TAB_OPTIONS} onChange={actions.setTab} />
              <span className="detail__meta">
                {scenarios.length === 0
                  ? 'Sin escenarios guardados'
                  : `${scenarios.length} de ${MAX_SCENARIOS} escenarios fijados`}
              </span>
            </div>

            <div
              className="detail__body"
              role="tabpanel"
              id={`panel-${state.tab}`}
              aria-labelledby={`tab-${state.tab}`}
            >
              {state.tab === 'results' ? (
                <ResultsPanel simulation={simulation} time={state.time} />
              ) : null}

              {state.tab === 'compare' ? (
                <ComparisonPanel
                  scenarios={scenarios}
                  series={chartSeries}
                  canAddScenario={canAddScenario}
                  onSave={handleSaveScenario}
                  onLoad={actions.loadScenario}
                  onRemove={actions.removeScenario}
                />
              ) : null}

              {state.tab === 'model' ? <ModelPanel /> : null}
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <span>
          <strong>Kinema Lab</strong> · Simulador de movimiento vertical
        </span>
        <span>
          React + TypeScript · motor analítico propio · datos guardados en este navegador
        </span>
      </footer>

      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
