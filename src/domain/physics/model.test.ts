import { describe, expect, it } from 'vitest';
import { deriveForces, sanitizeParams, simulate, solveGroundTime, stateAtTime } from './model';
import { DEFAULT_PARAMS } from './parameters';
import type { MotionParams } from './types';

const base: MotionParams = {
  mass: 2,
  initialVelocity: 0,
  acceleration: 0,
  appliedForce: 0,
  gravity: 9.81,
  duration: 4,
  initialHeight: 45,
  restitution: 0,
};

describe('deriveForces', () => {
  it('compone peso, fuerza neta y aceleración total', () => {
    const forces = deriveForces({ ...base, mass: 2, gravity: 10, appliedForce: 30 });
    expect(forces.weight).toBeCloseTo(20, 9);
    expect(forces.netForce).toBeCloseTo(10, 9);
    expect(forces.dynamicAcceleration).toBeCloseTo(5, 9);
    expect(forces.totalAcceleration).toBeCloseTo(5, 9);
  });

  it('suma la aceleración propia', () => {
    const forces = deriveForces({ ...base, acceleration: 2, appliedForce: 0, gravity: 10 });
    expect(forces.totalAcceleration).toBeCloseTo(2 - 10, 9);
  });
});

describe('solveGroundTime', () => {
  it('no inventa un aterrizaje si el cuerpo flota', () => {
    expect(solveGroundTime(10, 0, 0)).toBeNull();
  });

  it('resuelve el instante de impacto de un lanzamiento', () => {
    const expected = (5 + Math.sqrt(25 + 2 * 9.81 * 10)) / 9.81;
    expect(solveGroundTime(10, 5, -9.81)).toBeCloseTo(expected, 6);
  });
});

describe('simulate · caída libre', () => {
  const simulation = simulate(base);

  it('aterriza en el tiempo esperado', () => {
    expect(simulation.timeToLand).toBeCloseTo(Math.sqrt(90 / 9.81), 5);
    expect(simulation.summary.landed).toBe(true);
  });

  it('alcanza la altura inicial como altura máxima', () => {
    expect(simulation.maxHeight).toBeCloseTo(45, 6);
    expect(simulation.timeToMaxHeight).toBe(0);
  });

  it('termina en reposo sobre el suelo', () => {
    expect(simulation.endState.height).toBeCloseTo(0, 9);
    expect(simulation.endState.velocity).toBeCloseTo(0, 9);
    expect(simulation.endState.acceleration).toBeCloseTo(0, 9);
  });

  it('registra la velocidad de impacto', () => {
    const impact = stateAtTime(simulation, (simulation.timeToLand as number) - 1e-6);
    expect(impact.velocity).toBeCloseTo(-9.81 * Math.sqrt(90 / 9.81), 3);
  });
});

describe('simulate · lanzamiento vertical', () => {
  const launch = simulate({
    ...base,
    initialHeight: 1.5,
    initialVelocity: 20,
    duration: 5,
  });

  it('calcula la altura máxima con energía', () => {
    expect(launch.maxHeight).toBeCloseTo(1.5 + 400 / (2 * 9.81), 4);
    expect(launch.timeToMaxHeight).toBeCloseTo(20 / 9.81, 4);
  });

  it('vuelve al suelo dentro de la ventana simulada', () => {
    expect(launch.timeToLand).not.toBeNull();
    expect(launch.timeToLand as number).toBeGreaterThan(launch.timeToMaxHeight);
  });
});

describe('simulate · fuerza aplicada', () => {
  it('mantiene la altura cuando la fuerza iguala al peso', () => {
    const hover = simulate({
      ...base,
      mass: 2,
      gravity: 10,
      appliedForce: 20,
      initialHeight: 10,
      initialVelocity: 0,
      duration: 6,
    });
    expect(hover.summary.netForce).toBeCloseTo(0, 9);
    expect(hover.maxHeight).toBeCloseTo(10, 6);
    expect(hover.endState.height).toBeCloseTo(10, 6);
    expect(hover.endState.velocity).toBeCloseTo(0, 6);
    expect(hover.timeToLand).toBeNull();
  });

  it('despega del suelo con empuje neto positivo', () => {
    const rocket = simulate({
      ...base,
      mass: 2,
      gravity: 9.81,
      appliedForce: 30,
      initialHeight: 0,
      initialVelocity: 0,
      duration: 5,
    });
    expect(rocket.endState.height).toBeCloseTo(0.5 * 5.19 * 25, 4);
    expect(rocket.endState.velocity).toBeCloseTo(5.19 * 5, 4);
    expect(rocket.timeToLand).toBeNull();
  });
});

describe('simulate · rebotes', () => {
  const bounce = simulate({
    ...base,
    initialHeight: 10,
    restitution: 0.5,
    duration: 6,
  });

  it('detecta el primer impacto y los rebotes', () => {
    expect(bounce.timeToLand).toBeCloseTo(Math.sqrt(20 / 9.81), 5);
    expect(bounce.bounceCount).toBeGreaterThanOrEqual(2);
  });

  it('no supera la altura inicial y termina apoyado', () => {
    expect(bounce.maxHeight).toBeLessThanOrEqual(10 + 1e-6);
    expect(bounce.endState.height).toBeCloseTo(0, 9);
  });

  it('invierte la velocidad al chocar', () => {
    const landing = bounce.timeToLand as number;
    const before = stateAtTime(bounce, landing - 1e-6);
    const after = stateAtTime(bounce, landing + 1e-6);
    expect(before.velocity).toBeLessThan(0);
    expect(after.velocity).toBeGreaterThan(0);
    expect(after.velocity).toBeCloseTo(-0.5 * before.velocity, 1);
  });
});

describe('sanitizeParams', () => {
  it('recorta valores fuera de rango', () => {
    const params = sanitizeParams({ mass: 0, gravity: -5, duration: 999, restitution: 4 });
    expect(params.mass).toBeGreaterThan(0);
    expect(params.gravity).toBe(0);
    expect(params.duration).toBe(30);
    expect(params.restitution).toBeLessThanOrEqual(0.9);
  });

  it('usa los valores por defecto ante entradas inválidas', () => {
    const params = sanitizeParams({ mass: Number.NaN });
    expect(params.mass).toBe(DEFAULT_PARAMS.mass);
  });
});

describe('stateAtTime', () => {
  it('acota el tiempo al intervalo simulado', () => {
    const simulation = simulate(base);
    expect(stateAtTime(simulation, -5).time).toBe(0);
    expect(stateAtTime(simulation, 50).time).toBe(4);
  });

  it('coincide con la cinemática en el primer tramo', () => {
    const simulation = simulate(base);
    const t = 1.234;
    const state = stateAtTime(simulation, t);
    expect(state.height).toBeCloseTo(45 - 0.5 * 9.81 * t * t, 6);
    expect(state.velocity).toBeCloseTo(-9.81 * t, 6);
  });
});
