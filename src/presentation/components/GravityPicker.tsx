import type { CSSProperties } from 'react';
import { formatNumber } from '../../domain/physics/format';
import { GRAVITY_PRESETS } from '../../domain/physics/parameters';

interface GravityPickerProps {
  value: number;
  onChange: (gravity: number) => void;
}

/**
 * Atajos de gravedad: un clic ajusta g al valor del cuerpo celeste.
 * El deslizador sigue disponible para valores personalizados.
 */
export function GravityPicker({ value, onChange }: GravityPickerProps) {
  return (
    <div className="gravity-picker">
      <div className="gravity-picker__label">
        <span>Cuerpos celestes</span>
        <span className="gravity-picker__hint">g en m/s²</span>
      </div>

      <div
        className="gravity-picker__grid"
        role="group"
        aria-label="Elegir la gravedad de un cuerpo celeste"
      >
        {GRAVITY_PRESETS.map((body) => {
          const active = Math.abs(value - body.gravity) < 0.005;

          return (
            <button
              key={body.id}
              type="button"
              className={`planet-chip${active ? ' is-active' : ''}`}
              aria-pressed={active}
              aria-label={`${body.name}: ${formatNumber(body.gravity, 2)} m/s²`}
              onClick={() => onChange(body.gravity)}
              title={`${body.name}: ${formatNumber(body.gravity, 2)} m/s²`}
            >
              <i
                className="planet-chip__dot"
                style={{ '--planet-color': body.color } as CSSProperties}
                aria-hidden="true"
              />
              <span className="planet-chip__name">{body.name}</span>
              <span className="planet-chip__value">{formatNumber(body.gravity, 2)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
