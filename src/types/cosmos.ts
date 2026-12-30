export type WaypointId =
  | 'arrival'
  | 'solaris'
  | 'aurelia'
  | 'nyx'
  | 'gargantua'
  | 'observatory';

export interface CelestialBody {
  id: WaypointId;
  code: string;
  name: string;
  shortName: string;
  classification: string;
  distanceLightYears: number;
  surfaceGravityG: number;
  surfaceTempK: number;
  escapeVelocityKms: number;
  radiusLabel: string;
  accentHex: string;
  scrollTarget: number;
  headline: string;
  narrative: string;
  facts: { label: string; value: string }[];
  inspectable?: boolean;
  hasTimeDilation?: boolean;
}
