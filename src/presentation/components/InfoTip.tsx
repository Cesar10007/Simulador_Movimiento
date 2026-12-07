import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconInfo } from './Icons';

/**
 * Globo de ayuda flotante. Se renderiza en un portal para que no lo recorte
 * el contenedor con scroll del panel lateral.
 */
export function InfoTip({ text }: { text: string }) {
  const iconRef = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);

  const show = () => {
    const rect = iconRef.current?.getBoundingClientRect();
    if (rect) setPosition({ x: rect.left + rect.width / 2, y: rect.top });
  };

  const hide = () => setPosition(null);

  return (
    <>
      <span
        ref={iconRef}
        className="field__info"
        role="img"
        aria-label={text}
        tabIndex={0}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onKeyDown={(event) => {
          if (event.key === 'Escape') hide();
        }}
      >
        <IconInfo size={13} />
      </span>
      {position
        ? createPortal(
            <div
              className="tooltip-bubble"
              role="tooltip"
              style={{ left: position.x, top: position.y - 10 }}
            >
              {text}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
