import { describe, expect, it } from 'vitest';
import {
  calculateBlackHoleTimeDilation,
  calculateWeightOnWorld,
  formatTemperature,
  getActiveWaypointIndex,
} from './astrophysics';

describe('ASTRIS astrophysics calculations', () => {
  it('computes apparent weight across exoplanet and stellar gravities', () => {
    expect(calculateWeightOnWorld(65, 1.24)).toBe(80.6);
    expect(calculateWeightOnWorld(65, 27.9)).toBe(1813.5);
    expect(calculateWeightOnWorld(0, 1.24)).toBe(0);
    expect(calculateWeightOnWorld(-10, 1.24)).toBe(0);
  });

  it('computes Schwarzschild gravitational time dilation accurately', () => {
    // At r = 1.05 Rs: 1 / sqrt(1 - 1/1.05) = sqrt(21) ≈ 4.58257
    const res = calculateBlackHoleTimeDilation(1, 1.05);
    expect(res.valid).toBe(true);
    expect(res.factor).toBeCloseTo(4.58, 2);
    expect(res.earthHours).toBeCloseTo(4.58, 2);

    // At r = 1.01 Rs: 1 / sqrt(1 - 1/1.01) = sqrt(101) ≈ 10.05
    const deep = calculateBlackHoleTimeDilation(2, 1.01);
    expect(deep.valid).toBe(true);
    expect(deep.factor).toBeCloseTo(10.05, 2);
    expect(deep.earthHours).toBeCloseTo(20.1, 1);
  });

  it('rejects invalid durations and orbits inside the event horizon', () => {
    expect(calculateBlackHoleTimeDilation(0, 1.5).valid).toBe(false);
    expect(calculateBlackHoleTimeDilation(1, 0.99).valid).toBe(false);
    expect(calculateBlackHoleTimeDilation(1, 1.0).valid).toBe(false);
  });

  it('formats Kelvin & Celsius temperatures cleanly', () => {
    expect(formatTemperature(284)).toBe('284 K (+11°C)');
    expect(formatTemperature(5780)).toBe('5,780 K (+5,507°C)');
    expect(formatTemperature(1400000)).toBe('1.40M K');
  });

  it('maps scroll progress to the nearest celestial waypoint', () => {
    const targets = [0, 0.2, 0.4, 0.6, 0.8, 1.0];
    expect(getActiveWaypointIndex(0.04, targets)).toBe(0);
    expect(getActiveWaypointIndex(0.22, targets)).toBe(1);
    expect(getActiveWaypointIndex(0.41, targets)).toBe(2);
    expect(getActiveWaypointIndex(0.62, targets)).toBe(3);
    expect(getActiveWaypointIndex(0.81, targets)).toBe(4);
    expect(getActiveWaypointIndex(0.97, targets)).toBe(5);
  });
});
