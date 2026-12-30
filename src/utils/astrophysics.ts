/**
 * Pure astrophysical calculation utilities (unit-tested with Vitest).
 */

/**
 * Calculates apparent weight on a celestial body given Earth mass in kg
 * and surface gravity in Earth-g multiples.
 */
export function calculateWeightOnWorld(earthWeightKg: number, surfaceGravityG: number): number {
  if (!Number.isFinite(earthWeightKg) || earthWeightKg <= 0 || surfaceGravityG <= 0) {
    return 0;
  }
  return Math.round(earthWeightKg * surfaceGravityG * 100) / 100;
}

/**
 * Calculates Schwarzschild gravitational time dilation:
 * For a stationary clock at radius ratio `rOverRs` (r / r_s, where r_s is Schwarzschild radius, > 1),
 * 1 hour of proper time near the black hole corresponds to `1 / sqrt(1 - 1 / rOverRs)` hours
 * for a distant observer (e.g. on Earth).
 */
export function calculateBlackHoleTimeDilation(
  properHours: number,
  radiusInSchwarzschildRadii: number,
): { valid: boolean; earthHours: number; factor: number; error?: string } {
  if (!Number.isFinite(properHours) || properHours <= 0) {
    return { valid: false, earthHours: 0, factor: 0, error: 'Enter a duration greater than 0 hours.' };
  }
  if (!Number.isFinite(radiusInSchwarzschildRadii) || radiusInSchwarzschildRadii <= 1.001) {
    return {
      valid: false,
      earthHours: 0,
      factor: 0,
      error: 'Orbit radius must stay outside the Event Horizon (> 1.001 Rs).',
    };
  }

  const metricFactor = Math.sqrt(1 - 1 / radiusInSchwarzschildRadii);
  const factor = 1 / metricFactor;
  const earthHours = properHours * factor;

  return {
    valid: true,
    earthHours: Math.round(earthHours * 100) / 100,
    factor: Math.round(factor * 100) / 100,
  };
}

/**
 * Formats a temperature in Kelvin alongside Celsius for readable UI inspection.
 */
export function formatTemperature(kelvin: number): string {
  const celsius = Math.round(kelvin - 273.15);
  if (kelvin >= 10000) {
    return `${(kelvin / 1_000_000).toFixed(2)}M K`;
  }
  return `${kelvin.toLocaleString('en-US')} K (${celsius >= 0 ? '+' : ''}${celsius.toLocaleString('en-US')}°C)`;
}

/**
 * Maps continuous scroll progress (0..1) to the nearest active waypoint index.
 */
export function getActiveWaypointIndex(progress: number, targets: number[]): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < targets.length; i++) {
    const dist = Math.abs(progress - targets[i]);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}
