import { memo } from 'react';
import { formatNumber } from '../../domain/physics/format';
import { PARAM_SPECS } from '../../domain/physics/parameters';

const LAYERS = [
  {
    name: 'Dominio · física pura',
    path: 'src/domain/physics',
    detail:
      'Modelo sin dependencias de React: parámetros validados, dinámica, simulación analítica por tramos, muestreo, formato y 19 pruebas unitarias.',
  },
  {
    name: 'Aplicación · estado',
    path: 'src/application',
    detail:
      'Reducer con acciones tipadas, hook de orquestación, reloj de animación y persistencia en localStorage. La interfaz sólo consume estado y acciones.',
  },
  {
    name: 'Presentación · interfaz',
    path: 'src/presentation',
    detail:
      'Componentes React, escena en Canvas 2D, gráficas SVG interactivas, panel de control y tablas. Estilos con variables CSS y diseño adaptable.',
  },
];

const SHORTCUTS = [
  { key: 'Espacio', action: 'Reproducir o pausar' },
  { key: 'R', action: 'Reiniciar el tiempo' },
  { key: '← →', action: 'Retroceder o avanzar 0,1 s' },
];

export const ModelPanel = memo(function ModelPanel() {
  return (
    <div className="model">
      <div className="model__intro">
        <h3>Cómo se calcula el movimiento</h3>
        <p>
          El simulador combina un modelo dinámico (masa, peso y fuerza aplicada) con un modelo
          cinemático (velocidad inicial, aceleración propia, altura y tiempo). El eje vertical
          apunta hacia arriba y el suelo se encuentra en <strong>y = 0</strong>.
        </p>
      </div>

      <div className="model__grid">
        <section className="model__card">
          <span className="model__index">01</span>
          <h4>Fuerzas y aceleración</h4>
          <div className="formula">
            P = m · g
          </div>
          <div className="formula">
            F<sub>neta</sub> = F<sub>aplicada</sub> − P
          </div>
          <div className="formula">
            a<sub>total</sub> = a<sub>propia</sub> + F<sub>neta</sub> / m
          </div>
          <p>
            El peso atrae siempre hacia abajo. La fuerza aplicada y la aceleración propia son
            positivas hacia arriba y negativas hacia abajo.
          </p>
        </section>

        <section className="model__card">
          <span className="model__index">02</span>
          <h4>Cinemática del cuerpo</h4>
          <div className="formula">
            y(t) = h₀ + v₀·t + ½·a·t²
          </div>
          <div className="formula">
            v(t) = v₀ + a·t
          </div>
          <p>
            Se integra de forma exacta dentro de cada tramo de aceleración constante, sin
            acumulación de error numérico. La posición y la velocidad mostradas se leen de la
            misma solución que dibuja la gráfica.
          </p>
        </section>

        <section className="model__card">
          <span className="model__index">03</span>
          <h4>Suelo y rebotes</h4>
          <div className="formula">
            v′ = −e · v<sub>impacto</sub>
          </div>
          <p>
            Cuando el cuerpo toca el suelo se resuelve el instante exacto del impacto. Con
            e = 0 se detiene; con e &gt; 0 rebota perdiendo energía en cada choque y se abre un
            nuevo tramo parabólico.
          </p>
        </section>

        <section className="model__card">
          <span className="model__index">04</span>
          <h4>Supuestos del modelo</h4>
          <ul className="model__list">
            <li>Cuerpo puntual sin rotación.</li>
            <li>Sin resistencia del aire ni fricción.</li>
            <li>Gravedad constante durante todo el vuelo.</li>
            <li>Aceleración y fuerza aplicada constantes.</li>
            <li>Suelo rígido con rebote configurable.</li>
          </ul>
        </section>
      </div>

      <div className="model__grid model__grid--two">
        <section className="model__card">
          <h4>Variables de entrada</h4>
          <div className="variables-table">
            {PARAM_SPECS.map((spec) => (
              <div className="variables-row" key={spec.key}>
                <span className="variables-row__symbol">{spec.shortLabel}</span>
                <span className="variables-row__label">{spec.label}</span>
                <span className="variables-row__range">
                  {formatNumber(spec.min, 2)} – {formatNumber(spec.max, 2)} {spec.unit}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="model__card">
          <h4>Arquitectura del software</h4>
          <ol className="layer-list">
            {LAYERS.map((layer) => (
              <li key={layer.name}>
                <div className="layer-list__head">
                  <strong>{layer.name}</strong>
                  <code>{layer.path}</code>
                </div>
                <p>{layer.detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="model__card model__card--wide">
        <h4>Atajos de teclado</h4>
        <div className="shortcut-list">
          {SHORTCUTS.map((shortcut) => (
            <div className="shortcut" key={shortcut.key}>
              <kbd>{shortcut.key}</kbd>
              <span>{shortcut.action}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
});
