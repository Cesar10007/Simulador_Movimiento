// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

vi.stubGlobal('ResizeObserver', ResizeObserverMock);
vi.stubGlobal('requestAnimationFrame', () => 0);
vi.stubGlobal('cancelAnimationFrame', () => {});
Element.prototype.scrollIntoView = () => {};

function createCanvasStub() {
  const gradient = { addColorStop: () => {} };
  const context: Record<string, unknown> = {};
  for (const method of [
    'save',
    'restore',
    'beginPath',
    'closePath',
    'moveTo',
    'lineTo',
    'stroke',
    'fill',
    'arc',
    'ellipse',
    'rect',
    'clip',
    'fillRect',
    'clearRect',
    'fillText',
    'setLineDash',
    'setTransform',
  ]) {
    context[method] = () => {};
  }
  context.createLinearGradient = () => gradient;
  context.createRadialGradient = () => gradient;
  return context as unknown as CanvasRenderingContext2D;
}

HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('interfaz del simulador', () => {
  it('muestra la escena, la gráfica y las variables', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Simulador de Movimiento' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Movimiento vertical' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Curvas del movimiento' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Velocidad inicial' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Fuerza aplicada' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Gravedad' })).toBeTruthy();
  });

  it('aplica un caso de estudio y actualiza las variables', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Cohete de prueba/ }));

    const force = screen.getByLabelText('Fuerza aplicada') as HTMLInputElement;
    const height = screen.getByLabelText('Altura inicial') as HTMLInputElement;
    expect(force.value).toBe('30');
    expect(height.value).toBe('0');
  });

  it('cambia la gravedad con los atajos de cuerpos celestes', () => {
    render(<App />);
    const picker = screen.getByRole('group', { name: /Elegir la gravedad/ });
    const mars = within(picker).getByRole('button', { name: /Marte/ });

    fireEvent.click(mars);

    const gravity = screen.getByRole('textbox', { name: 'Gravedad' }) as HTMLInputElement;
    expect(gravity.value).toBe('3,71');
    expect(mars.getAttribute('aria-pressed')).toBe('true');
  });

  it('permite fijar escenarios y compararlos', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /Comparación/ }));
    expect(screen.getByText('Todavía no hay escenarios guardados')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Fijar escenario actual/ }));
    expect(screen.queryByText('Todavía no hay escenarios guardados')).toBeNull();
    expect(screen.getAllByText('Escenario A').length).toBeGreaterThan(0);
    expect(screen.getByRole('table')).toBeTruthy();
  });

  it('alterna la reproducción y los atajos de teclado', () => {
    render(<App />);
    const play = screen.getByRole('button', { name: 'Pausar la simulación' });
    fireEvent.click(play);
    expect(screen.getByRole('button', { name: 'Reproducir la simulación' })).toBeTruthy();

    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByRole('button', { name: 'Pausar la simulación' })).toBeTruthy();
  });

  it('dibuja la gráfica y la escena cuando el contenedor tiene tamaño', () => {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get: () => 640,
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get: () => 320,
    });
    HTMLCanvasElement.prototype.getContext = (() =>
      createCanvasStub()) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    const { container } = render(<App />);
    expect(container.querySelectorAll('svg path').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('svg text').length).toBeGreaterThan(0);
    expect(container.querySelector('canvas')).toBeTruthy();
  });

  it('cambia de panel sin perder el estado', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /Modelo/ }));
    expect(screen.getByRole('heading', { name: 'Cómo se calcula el movimiento' })).toBeTruthy();
    expect(screen.getByText('Variables de entrada')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Resultados/ }));
    expect(screen.getByRole('heading', { name: 'Muestras del movimiento' })).toBeTruthy();
  });
});
