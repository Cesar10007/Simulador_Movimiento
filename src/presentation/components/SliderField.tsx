import { useId, useState, type CSSProperties } from 'react';
import type { ParameterSpec } from '../../domain/physics/types';
import { parseNumberInput, toEditableNumber } from '../../domain/physics/format';
import { InfoTip } from './InfoTip';

interface SliderFieldProps {
  spec: ParameterSpec;
  value: number;
  onChange: (value: number) => void;
}

/**
 * Campo híbrido: deslizador para exploración rápida + entrada numérica exacta.
 * Mientras se escribe se conserva el texto original y sólo se confirman valores válidos.
 */
export function SliderField({ spec, value, onChange }: SliderFieldProps) {
  const inputId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const percent = ((value - spec.min) / (spec.max - spec.min || 1)) * 100;

  const commit = (text: string) => {
    const parsed = parseNumberInput(text);
    if (parsed === null) return;
    onChange(Math.min(spec.max, Math.max(spec.min, parsed)));
  };

  const nudge = (direction: 1 | -1) => {
    const next = Math.min(spec.max, Math.max(spec.min, value + direction * spec.step));
    onChange(Number(next.toFixed(4)));
    setDraft(null);
  };

  const sliderStyle = { '--fill': `${percent}%` } as CSSProperties;

  return (
    <div className="field">
      <div className="field__head">
        <div className="field__label-group">
          <span className="field__symbol" aria-hidden="true">
            {spec.shortLabel}
          </span>
          <label className="field__label" htmlFor={inputId}>
            {spec.label}
          </label>
          <InfoTip text={spec.hint} />
        </div>

        <div className="field__value">
          <input
            id={inputId}
            className="field__input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            value={draft ?? toEditableNumber(value, spec.decimals)}
            onFocus={() => setDraft(toEditableNumber(value, spec.decimals))}
            onChange={(event) => {
              setDraft(event.target.value);
              commit(event.target.value);
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.currentTarget.blur();
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                nudge(1);
              } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                nudge(-1);
              }
            }}
          />
          {spec.unit ? <span className="field__unit">{spec.unit}</span> : null}
        </div>
      </div>

      <input
        className="slider"
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        aria-label={`${spec.label} (ajuste rápido)`}
        style={sliderStyle}
        onChange={(event) => {
          onChange(Number(event.target.value));
          setDraft(null);
        }}
      />
    </div>
  );
}
