import { useEffect, useRef } from 'react';

/**
 * Bucle de animación basado en requestAnimationFrame.
 * El delta se limita para que una pestaña en segundo plano no "salte" la simulación.
 */
export function useAnimationFrame(callback: (delta: number) => void, active: boolean): void {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!active) return;

    let frame = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      callbackRef.current(delta);
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [active]);
}
