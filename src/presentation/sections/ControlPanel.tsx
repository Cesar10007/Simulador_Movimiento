import { memo } from 'react';
import {
  MAX_SCENARIOS,
  PARAM_GROUPS,
  PARAM_SPECS,
  PRESETS,
} from '../../domain/physics/parameters';
import type { MotionParams, ParamKey } from '../../domain/physics/types';
import { GravityPicker } from '../components/GravityPicker';
import { IconPlus, IconRestart, IconSparkles } from '../components/Icons';
import { SliderField } from '../components/SliderField';

interface ControlPanelProps {
  params: MotionParams;
  scenarioCount: number;
  canAddScenario: boolean;
  onParamChange: (key: ParamKey, value: number) => void;
  onResetParams: () => void;
  onApplyPreset: (params: MotionParams) => void;
  onSaveScenario: () => void;
}

export const ControlPanel = memo(function ControlPanel({
  params,
  scenarioCount,
  canAddScenario,
  onParamChange,
  onResetParams,
  onApplyPreset,
  onSaveScenario,
}: ControlPanelProps) {
  return (
    <aside className="card sidebar" aria-label="Variables de la simulación">
      <div className="sidebar__head">
        <div>
          <span className="eyebrow">Panel de control</span>
          <h2>Variables físicas</h2>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={onResetParams}
          title="Volver a los valores iniciales"
          aria-label="Volver a los valores iniciales"
        >
          <IconRestart size={16} />
        </button>
      </div>

      <div className="sidebar__scroll">
        <section className="preset-block" aria-labelledby="presets-title">
          <div className="group-title">
            <span id="presets-title">Casos de estudio</span>
            <IconSparkles size={14} />
          </div>
          <div className="preset-grid">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="preset-chip"
                onClick={() => onApplyPreset(preset.params)}
                title={preset.description}
              >
                <span className="preset-chip__name">{preset.name}</span>
              </button>
            ))}
          </div>
        </section>

        {PARAM_GROUPS.map((group) => {
          const specs = PARAM_SPECS.filter((spec) => spec.group === group.id);
          if (specs.length === 0) return null;

          return (
            <section className="param-group" key={group.id} aria-labelledby={`group-${group.id}`}>
              <div className="group-title">
                <span id={`group-${group.id}`}>{group.label}</span>
                <span className="group-title__caption">{group.caption}</span>
              </div>
              <div className="param-group__fields">
                {specs.map((spec) => (
                  <SliderField
                    key={spec.key}
                    spec={spec}
                    value={params[spec.key]}
                    onChange={(value) => onParamChange(spec.key, value)}
                  />
                ))}

                {group.id === 'dynamics' ? (
                  <GravityPicker
                    value={params.gravity}
                    onChange={(gravity) => onParamChange('gravity', gravity)}
                  />
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      <div className="sidebar__foot">
        <button
          type="button"
          className="btn btn--accent btn--block"
          onClick={onSaveScenario}
          disabled={!canAddScenario}
        >
          <IconPlus size={17} />
          <span>Fijar escenario</span>
          <span className="btn__badge">
            {scenarioCount}/{MAX_SCENARIOS}
          </span>
        </button>
        <p className="sidebar__hint">
          {canAddScenario
            ? 'Guarda la configuración actual para superponerla en la gráfica y comparar resultados.'
            : 'Límite alcanzado: elimina un escenario desde la pestaña Comparación.'}
        </p>
      </div>
    </aside>
  );
});
