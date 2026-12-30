import { useState } from 'react';
import {
  Eye,
  EyeOff,
  Globe,
  Orbit,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CELESTIAL_WAYPOINTS } from '../data/celestialBodies';
import { useLanguage } from '../context/languageContext';
import { TRANSLATIONS } from '../data/translations';
import { OrbitalRadar } from './OrbitalRadar';
import type { CelestialBody, WaypointId } from '../types/cosmos';

interface MissionHudProps {
  activeWaypoint: CelestialBody;
  scrollProgress: number;
  isAutoPilot: boolean;
  isCinemaMode: boolean;
  isSoundOn: boolean;
  timeScale: number;
  orbitTargetId: WaypointId | null;
  onToggleAutoPilot: () => void;
  onToggleCinemaMode: () => void;
  onToggleSound: () => void;
  onChangeTimeScale: (scale: number) => void;
  onTriggerMeteorShower: () => void;
  onExitOrbitMode: () => void;
  onOpenInspector: () => void;
  onJumpToWaypoint: (targetProgress: number) => void;
}

export function MissionHud({
  activeWaypoint,
  scrollProgress,
  isAutoPilot,
  isCinemaMode,
  isSoundOn,
  timeScale,
  orbitTargetId,
  onToggleAutoPilot,
  onToggleCinemaMode,
  onToggleSound,
  onChangeTimeScale,
  onTriggerMeteorShower,
  onExitOrbitMode,
  onOpenInspector,
  onJumpToWaypoint,
}: MissionHudProps) {
  const { locale, isArabic, toggleLocale } = useLanguage();
  const t = TRANSLATIONS[locale];
  const [sandboxOpen, setSandboxOpen] = useState(false);

  const distLy = (scrollProgress * 1180).toFixed(1);
  const activeCopy = t.waypoints[activeWaypoint.id];
  const orbitWorld = orbitTargetId
    ? CELESTIAL_WAYPOINTS.find((w) => w.id === orbitTargetId)
    : null;

  return (
    <>
      {/* Top Minimal Observatory Instrument Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
        <button
          type="button"
          onClick={() => onJumpToWaypoint(0)}
          className="pointer-events-auto flex items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white cursor-pointer"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#050811]/75 backdrop-blur-md"
            aria-hidden="true"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="4.2" stroke={activeWaypoint.accentHex} strokeWidth="1.8" />
              <ellipse
                cx="12"
                cy="12"
                rx="9.5"
                ry="3.4"
                transform="rotate(-22 12 12)"
                stroke="#F1F5FA"
                strokeWidth="1.3"
                opacity="0.85"
              />
            </svg>
          </span>
          <div>
            <span className="font-display block text-sm font-bold tracking-[0.24em] text-white">
              {isArabic ? 'أستريس' : 'ASTRIS'}
            </span>
            <span className="font-mono-tech hidden text-[10px] text-[#8B9BB2] sm:block">
              {distLy} {t.hud.distanceUnit} · {activeCopy.code}
            </span>
          </div>
        </button>

        {/* Top-End Compact Controls + AR/EN Toggle */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={isArabic ? 'Switch language to English' : 'التبديل إلى اللغة العربية'}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/14 bg-[#060A14]/75 px-3 text-xs font-medium text-white backdrop-blur-xl transition hover:border-white/30 hover:bg-white/10 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5" style={{ color: activeWaypoint.accentHex }} />
            <span>{isArabic ? 'EN' : 'عربي'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={isSoundOn}
            aria-label={isSoundOn ? t.hud.audioOn : t.hud.audioOff}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium backdrop-blur-xl transition cursor-pointer ${
              isSoundOn
                ? 'border-white/35 bg-white/16 text-white'
                : 'border-white/12 bg-[#060A14]/70 text-[#D5E0EE] hover:bg-white/10'
            }`}
          >
            {isSoundOn ? (
              <Volume2 className="h-3.5 w-3.5" style={{ color: activeWaypoint.accentHex }} />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#8E9FB7]" />
            )}
            <span className="hidden md:inline">{isSoundOn ? t.hud.audioOn : t.hud.audioOff}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoPilot}
            aria-pressed={isAutoPilot}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium backdrop-blur-xl transition cursor-pointer ${
              isAutoPilot
                ? 'border-white/35 bg-white/16 text-white'
                : 'border-white/12 bg-[#060A14]/70 text-[#D5E0EE] hover:bg-white/10'
            }`}
          >
            {isAutoPilot ? (
              <Pause className="h-3.5 w-3.5" style={{ color: activeWaypoint.accentHex }} />
            ) : (
              <Play className="h-3.5 w-3.5" style={{ color: activeWaypoint.accentHex }} />
            )}
            <span className="hidden sm:inline">{isAutoPilot ? t.hud.pause : t.hud.autoPilot}</span>
          </button>

          <button
            type="button"
            onClick={onOpenInspector}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/12 bg-[#060A14]/70 px-3 text-xs font-medium text-[#D5E0EE] backdrop-blur-xl transition hover:border-white/25 hover:bg-white/10 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: activeWaypoint.accentHex }} />
            <span className="hidden sm:inline">{t.hud.physicsLab}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCinemaMode}
            aria-label={isCinemaMode ? t.hud.cinemaOn : t.hud.cinemaOff}
            title={isCinemaMode ? t.hud.cinemaOn : t.hud.cinemaOff}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#060A14]/70 text-[#D5E0EE] backdrop-blur-xl transition hover:bg-white/10 cursor-pointer"
          >
            {isCinemaMode ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Active 360° Free-Inspect Orbit Banner */}
      {orbitWorld && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/20 bg-[#060B16]/88 px-4 py-2 text-xs shadow-2xl backdrop-blur-xl">
            <Orbit className="h-4 w-4" style={{ color: orbitWorld.accentHex }} />
            <span className="text-white">
              {t.hud.orbitBannerPrefix} · {t.waypoints[orbitWorld.id].name} · {t.hud.orbitHint}
            </span>
            <button
              type="button"
              onClick={onExitOrbitMode}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold text-[#020409] transition hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: orbitWorld.accentHex }}
            >
              <X className="h-3.5 w-3.5" />
              {t.hud.exitOrbit}
            </button>
          </div>
        </div>
      )}

      {/* Right Vertical Waypoint Rail (Desktop — hidden on Arrival so Hero stays ultra-clean!) */}
      {!isCinemaMode && !orbitTargetId && activeWaypoint.id !== 'arrival' && (
        <nav
          aria-label="Celestial waypoints"
          className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 lg:flex"
          dir="ltr"
        >
          {CELESTIAL_WAYPOINTS.map((wp) => {
            const active = wp.id === activeWaypoint.id;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => onJumpToWaypoint(wp.scrollTarget)}
                className="group flex items-center gap-3 cursor-pointer"
              >
                <span
                  className={`font-mono-tech text-[10px] transition-all ${
                    active
                      ? 'text-white opacity-100'
                      : 'text-[#8B9BB2] opacity-55 group-hover:opacity-100'
                  }`}
                >
                  {t.waypoints[wp.id].shortName}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    active
                      ? 'h-2.5 w-2.5 scale-110'
                      : 'h-1.5 w-1.5 bg-white/35 group-hover:bg-white/75'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: wp.accentHex,
                          boxShadow: `0 0 14px ${wp.accentHex}`,
                        }
                      : undefined
                  }
                />
              </button>
            );
          })}
        </nav>
      )}

      {/* Bottom-Start Universe Sandbox Controls (hidden on Arrival for pure Hero restraint) */}
      {!isCinemaMode && activeWaypoint.id !== 'arrival' && (
        <div className="fixed bottom-18 left-4 z-30 sm:left-6 lg:bottom-20" dir={isArabic ? 'rtl' : 'ltr'}>
          {sandboxOpen && (
            <div className="mb-2.5 w-60 rounded-2xl border border-white/14 bg-[#050912]/92 p-3.5 shadow-2xl backdrop-blur-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#B8C7DB]">{t.hud.sandboxTitle}</span>
                <button
                  type="button"
                  onClick={() => setSandboxOpen(false)}
                  aria-label="Close universe controls"
                  className="text-[#8E9FB7] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#9BAAC0]">{t.hud.timeSpeedLabel}</span>
                  <span className="font-mono-tech text-white">{timeScale.toFixed(1)}×</span>
                </div>
                <input
                  aria-label={t.hud.timeSpeedLabel}
                  type="range"
                  min={0}
                  max={4}
                  step={0.2}
                  value={timeScale}
                  onChange={(e) => onChangeTimeScale(Number(e.target.value))}
                  className="mt-1.5 w-full cursor-pointer accent-white"
                />
              </div>

              <button
                type="button"
                onClick={onTriggerMeteorShower}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-[#020409] transition hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: activeWaypoint.accentHex }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t.hud.launchMeteors}
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTriggerMeteorShower}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-[#050912]/80 px-3 py-1.5 text-[11px] font-medium text-[#E2EBF5] shadow-xl backdrop-blur-xl transition hover:border-white/30 hover:bg-white/10 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: activeWaypoint.accentHex }} />
              <span>{t.hud.meteors}</span>
            </button>

            <button
              type="button"
              onClick={() => setSandboxOpen((prev) => !prev)}
              aria-expanded={sandboxOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-[#050912]/80 px-3 py-1.5 font-mono-tech text-[11px] text-[#C2CFE0] shadow-xl backdrop-blur-xl transition hover:border-white/30 hover:text-white cursor-pointer"
            >
              {timeScale.toFixed(1)}× {t.hud.timeSuffix}
            </button>
          </div>
        </div>
      )}

      {/* Bottom-Right Live Mini Orbital Radar (Desktop, shown once voyage begins) */}
      {!isCinemaMode && !orbitTargetId && activeWaypoint.id !== 'arrival' && (
        <OrbitalRadar
          scrollProgress={scrollProgress}
          activeWaypoint={activeWaypoint}
          onJumpToWaypoint={onJumpToWaypoint}
        />
      )}

      {/* Bottom Compact Waypoint Dock */}
      {!isCinemaMode && !orbitTargetId && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-2.5 sm:bottom-5 sm:px-4">
          <div className="pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-white/12 bg-[#050912]/82 p-1 shadow-2xl backdrop-blur-xl sm:gap-1 sm:p-1.5">
            {CELESTIAL_WAYPOINTS.map((wp) => {
              const active = wp.id === activeWaypoint.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onJumpToWaypoint(wp.scrollTarget)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10px] transition cursor-pointer sm:px-3.5 sm:text-xs ${
                    active ? 'font-semibold text-[#020409]' : 'text-[#9BAAC0] hover:text-white'
                  }`}
                  style={active ? { backgroundColor: wp.accentHex } : undefined}
                >
                  {t.waypoints[wp.id].shortName}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
