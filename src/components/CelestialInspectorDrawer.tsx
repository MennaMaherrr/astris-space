import { useEffect, useState } from 'react';
import { Clock, Compass, Gauge, Scale, X } from 'lucide-react';
import { CELESTIAL_WAYPOINTS } from '../data/celestialBodies';
import { useLanguage } from '../context/languageContext';
import { TRANSLATIONS } from '../data/translations';
import {
  calculateBlackHoleTimeDilation,
  calculateWeightOnWorld,
  formatTemperature,
} from '../utils/astrophysics';
import type { WaypointId } from '../types/cosmos';

interface CelestialInspectorDrawerProps {
  isOpen: boolean;
  selectedId: WaypointId;
  onSelectId: (id: WaypointId) => void;
  onJumpToWaypoint: (targetProgress: number) => void;
  onClose: () => void;
}

const INSPECTABLE_WORLDS = CELESTIAL_WAYPOINTS.filter((w) => w.inspectable);

export function CelestialInspectorDrawer({
  isOpen,
  selectedId,
  onSelectId,
  onJumpToWaypoint,
  onClose,
}: CelestialInspectorDrawerProps) {
  const { locale } = useLanguage();
  const t = TRANSLATIONS[locale];
  const copy = t.inspector;

  const [earthWeightInput, setEarthWeightInput] = useState('65');
  const [properHoursInput, setProperHoursInput] = useState('1');
  const [orbitRs, setOrbitRs] = useState(1.08);

  // Escape-key dismiss + prevent underlying page scroll while modal drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const world = INSPECTABLE_WORLDS.find((w) => w.id === selectedId) ?? INSPECTABLE_WORLDS[0];
  const worldCopy = t.waypoints[world.id];

  const parsedWeight = Number(earthWeightInput);
  const weightValid = Number.isFinite(parsedWeight) && parsedWeight > 0 && parsedWeight <= 10000;
  const worldWeight = weightValid
    ? calculateWeightOnWorld(parsedWeight, world.surfaceGravityG)
    : 0;

  const parsedHours = Number(properHoursInput);
  const dilation = calculateBlackHoleTimeDilation(parsedHours, orbitRs);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-s border-white/12 bg-[#060A14]/96 text-[#F1F5FA] shadow-2xl backdrop-blur-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-[11px] text-[#8B9BB2]">{copy.eyebrow}</p>
            <h2 className="font-display text-lg font-bold text-white">{copy.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="rounded-lg p-1.5 text-[#9BAAC0] transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* 4-World Selector */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0B1120] p-1.5 sm:grid-cols-4">
            {INSPECTABLE_WORLDS.map((item) => {
              const active = item.id === world.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectId(item.id);
                    onJumpToWaypoint(item.scrollTarget);
                  }}
                  className={`rounded-xl px-2 py-2 text-[11px] font-medium transition cursor-pointer ${
                    active ? 'font-semibold text-[#020409]' : 'text-[#9BAAC0] hover:text-white'
                  }`}
                  style={active ? { backgroundColor: item.accentHex } : undefined}
                >
                  {t.waypoints[item.id].shortName}
                </button>
              );
            })}
          </div>

          {/* Core Specs */}
          <div className="rounded-2xl border border-white/10 bg-[#0B1120]/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-display text-base font-bold text-white">{worldCopy.name}</span>
              <span
                className="font-mono-tech rounded-full px-2.5 py-0.5 text-[11px]"
                style={{
                  backgroundColor: `${world.accentHex}22`,
                  color: world.accentHex,
                }}
              >
                {world.distanceLightYears} {copy.lyUnit}
              </span>
            </div>
            <p className="text-xs text-[#9BAAC0]">{worldCopy.classification}</p>

            <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
              <div>
                <p className="text-[11px] text-[#7D8EA6]">{copy.temperature}</p>
                <p className="font-mono-tech mt-0.5 text-xs text-white">
                  {formatTemperature(world.surfaceTempK)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#7D8EA6]">{copy.escapeVelocity}</p>
                <p className="font-mono-tech mt-0.5 text-xs text-white">
                  {world.escapeVelocityKms.toLocaleString('en-US')} {copy.kmsUnit}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#7D8EA6]">{copy.surfaceGravity}</p>
                <p className="font-mono-tech mt-0.5 text-xs text-white">
                  {world.surfaceGravityG.toLocaleString('en-US')} g
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#7D8EA6]">{copy.radius}</p>
                <p className="font-mono-tech mt-0.5 text-xs text-white">{world.radiusLabel}</p>
              </div>
            </div>
          </div>

          {/* Gravity Weight Simulator */}
          <section className="rounded-2xl border border-white/10 bg-[#0B1120]/80 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4" style={{ color: world.accentHex }} />
              <h3 className="font-display text-sm font-semibold text-white">{copy.weightTitle}</h3>
            </div>
            <div>
              <label htmlFor="earth-mass" className="block text-xs text-[#9BAAC0]">
                {copy.weightLabel}
              </label>
              <input
                id="earth-mass"
                type="number"
                min={1}
                max={10000}
                value={earthWeightInput}
                onChange={(e) => setEarthWeightInput(e.target.value)}
                className="font-mono-tech mt-1.5 w-full rounded-xl border border-white/12 bg-[#050912] px-3.5 py-2.5 text-sm text-white focus:border-white/35 focus:outline-none"
              />
            </div>

            {!weightValid ? (
              <p className="text-xs text-red-400">{copy.weightError}</p>
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#050912] p-3.5">
                <p className="text-[11px] text-[#8495AC]">
                  {copy.apparentWeight} {worldCopy.name}
                </p>
                <p
                  className="font-display tabular-nums mt-1 text-2xl font-bold"
                  style={{ color: world.accentHex }}
                >
                  {worldWeight.toLocaleString('en-US')} kg-f
                </p>
                <p className="mt-1 text-[11px] text-[#8E9FB7]">
                  {copy.gravityMult}: {world.surfaceGravityG.toLocaleString('en-US')}×
                </p>
              </div>
            )}
          </section>

          {/* Schwarzschild Time Dilation Simulator */}
          <section className="rounded-2xl border border-white/10 bg-[#0B1120]/80 p-4 space-y-3.5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#FF9E57]" />
              <h3 className="font-display text-sm font-semibold text-white">
                {copy.dilationTitle}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[#9BAAC0]">{copy.dilationDesc}</p>

            <div>
              <label htmlFor="proper-hours" className="block text-xs text-[#9BAAC0]">
                {copy.orbitHoursLabel}
              </label>
              <input
                id="proper-hours"
                type="number"
                min={0.5}
                max={1000}
                step={0.5}
                value={properHoursInput}
                onChange={(e) => setProperHoursInput(e.target.value)}
                className="font-mono-tech mt-1.5 w-full rounded-xl border border-white/12 bg-[#050912] px-3.5 py-2 text-sm text-white focus:border-white/35 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-[#9BAAC0]">
                  <Gauge className="h-3.5 w-3.5 text-[#FF9E57]" />
                  {copy.orbitRadiusLabel}
                </span>
                <span className="font-mono-tech text-white">{orbitRs.toFixed(2)} Rs</span>
              </div>
              <input
                aria-label={copy.orbitRadiusLabel}
                type="range"
                min={1.02}
                max={5}
                step={0.01}
                value={orbitRs}
                onChange={(e) => setOrbitRs(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer accent-[#FF9E57]"
              />
              <div className="mt-1 flex justify-between font-mono-tech text-[10px] text-[#7D8EA6]">
                <span>{copy.extremeEdge}</span>
                <span>{copy.safeEdge}</span>
              </div>
            </div>

            {!dilation.valid ? (
              <p className="text-xs text-red-400">{dilation.error}</p>
            ) : (
              <div className="rounded-xl border border-[#FF9E57]/30 bg-[#FF9E57]/10 p-3.5">
                <p className="text-[11px] text-[#FFB880]">{copy.earthElapsed}</p>
                <p className="font-display tabular-nums mt-1 text-2xl font-bold text-white">
                  {dilation.earthHours.toLocaleString('en-US')} {copy.hoursUnit}
                </p>
                <p className="mt-1 font-mono-tech text-[11px] text-[#FFD4AE]">
                  {copy.dilationFactor}: {dilation.factor}×
                </p>
              </div>
            )}
          </section>

          <button
            type="button"
            onClick={() => {
              onJumpToWaypoint(world.scrollTarget);
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold text-[#020409] transition hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: world.accentHex }}
          >
            <Compass className="h-4 w-4" />
            {copy.flyTo} {worldCopy.name}
          </button>
        </div>
      </div>
    </div>
  );
}
