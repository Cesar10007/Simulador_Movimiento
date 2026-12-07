import { memo } from 'react';
import { IconBook, IconRestart } from '../components/Icons';

interface HeaderProps {
  onOpenGuide: () => void;
  onResetParams: () => void;
}

export const Header = memo(function Header({ onOpenGuide, onResetParams }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand__mark" aria-hidden="true">
          <span className="brand__ring" />
          <span className="brand__core" />
          <span className="brand__satellite" />
        </span>
        <div className="brand__text">
          <span className="brand__eyebrow">Kinema Lab</span>
          <h1>Simulador de Movimiento</h1>
          <p>Cinemática y dinámica en tiempo real</p>
        </div>
      </div>

      <div className="topbar__actions">
        <span className="status-pill status-pill--live">
          <span className="status-pill__dot" aria-hidden="true" />
          Motor físico activo
        </span>
        <button type="button" className="btn btn--ghost" onClick={onOpenGuide}>
          <IconBook size={16} />
          <span>Modelo físico</span>
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--square"
          onClick={onResetParams}
          title="Restablecer las variables (no borra los escenarios)"
          aria-label="Restablecer las variables"
        >
          <IconRestart size={17} />
        </button>
      </div>
    </header>
  );
});
