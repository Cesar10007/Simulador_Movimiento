import { useEffect, useRef } from 'react';

export interface KeyboardHandlers {
  onTogglePlay: () => void;
  onReset: () => void;
  onStep: (delta: number) => void;
}

const INTERACTIVE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON']);

/**
 * Atajos globales: espacio (reproducir), R (reiniciar), ←/→ (avanzar).
 * Se ignoran mientras el foco está en un campo o botón.
 */
export function useKeyboardShortcuts(handlers: KeyboardHandlers): void {
  const handlersRef = useRef(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (INTERACTIVE_TAGS.has(target.tagName) || target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        handlersRef.current.onTogglePlay();
        return;
      }

      if (event.key === 'r' || event.key === 'R') {
        handlersRef.current.onReset();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handlersRef.current.onStep(0.1);
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlersRef.current.onStep(-0.1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
