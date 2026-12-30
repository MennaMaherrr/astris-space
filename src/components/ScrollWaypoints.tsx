import { ArrowDown, ArrowUpRight, Orbit, Play } from 'lucide-react';
import { CELESTIAL_WAYPOINTS } from '../data/celestialBodies';
import { useLanguage } from '../context/languageContext';
import { TRANSLATIONS } from '../data/translations';
import type { WaypointId } from '../types/cosmos';

interface ScrollWaypointsProps {
  isCinemaMode: boolean;
  isOrbitMode: boolean;
  onInspectWorld: (id: WaypointId) => void;
  onEnterOrbitMode: (id: WaypointId) => void;
  onStartAutoPilot: () => void;
  onJumpToWaypoint: (targetProgress: number) => void;
}

export function ScrollWaypoints({
  isCinemaMode,
  isOrbitMode,
  onInspectWorld,
  onEnterOrbitMode,
  onStartAutoPilot,
  onJumpToWaypoint,
}: ScrollWaypointsProps) {
  const { locale, isArabic } = useLanguage();
  const t = TRANSLATIONS[locale];
  const hidden = isCinemaMode || isOrbitMode;

  return (
    <main
      className={`relative z-20 w-full overflow-x-clip transition-opacity duration-500 ${
        hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {CELESTIAL_WAYPOINTS.map((wp, index) => {
        const copy = t.waypoints[wp.id];
        const isArrival = wp.id === 'arrival';
        const isObservatory = wp.id === 'observatory';
        // Keep editorial text strictly opposite the 3D world in physical viewport coordinates
        // (Solaris & Nyx are on RIGHT -> text on LEFT; Aurelia & Gargantua are on LEFT -> text on RIGHT)
        const placePhysicalRight = wp.id === 'aurelia' || wp.id === 'gargantua';
        const justifyClass = isObservatory
          ? 'justify-center'
          : placePhysicalRight
            ? isArabic
              ? 'justify-start lg:ps-28'
              : 'justify-end lg:pe-28'
            : isArabic
              ? 'justify-end'
              : 'justify-start';

        return (
          <section
            key={wp.id}
            aria-label={copy.name}
            className={`flex h-screen min-h-[680px] w-full px-5 pt-24 pb-28 sm:px-10 lg:px-16 ${
              isArrival ? 'items-end pb-28 sm:pb-32' : 'items-center'
            }`}
          >
            {isArrival ? (
              /* Asymmetric Observatory Hero — Zero Boxy Cards, Zero Centered AI Template */
              <div className="mx-auto flex w-full max-w-7xl flex-col justify-end gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="editorial-scrim max-w-2xl p-2 sm:p-4">
                  <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-[4.5rem] lg:leading-[1.03]">
                    <span className="block">{t.hero.headlineLine1}</span>
                    <span className="block text-[#BFE3FF]">{t.hero.headlineLine2}</span>
                  </h1>

                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#C6D3E3] sm:text-base">
                    {t.hero.lead}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={() => onJumpToWaypoint(0.2)}
                      className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#020409] transition hover:bg-[#DDF0FF] cursor-pointer"
                    >
                      <span>{t.hero.primaryCta}</span>
                      <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
                    </button>

                    <button
                      type="button"
                      onClick={onStartAutoPilot}
                      className="inline-flex items-center gap-2 border-b border-white/35 pb-1 text-xs font-medium text-[#E4EDF7] transition hover:border-white hover:text-white cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 text-[#8ED8FF]" />
                      <span>{t.hero.secondaryCta}</span>
                    </button>
                  </div>
                </div>

                {/* Right Astronomical Plate Stamp + Hairline Scroll Indicator */}
                <div className="editorial-scrim hidden flex-col items-end gap-4 pb-3 lg:flex">
                  <div className="flex items-center gap-3 text-[11px] text-[#B8CAE0]">
                    <span dir="ltr" className="font-mono-tech">J2000.0</span>
                    <span className="opacity-40">/</span>
                    <span>{isArabic ? '6,500 نجمة' : '6,500 Stars'}</span>
                    <span className="opacity-40">/</span>
                    <span>{isArabic ? '4 عوالم GLSL' : '4 GLSL Worlds'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-[#D8E5F5]">{t.hero.scrollHint}</span>
                    <span className="block h-10 w-px bg-white/20">
                      <span className="animate-scroll-hairline block h-full w-full bg-[#8ED8FF]" />
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* Borderless Editorial Observatory Plate anchored by a single 2px luminous hairline */
              <div className={`mx-auto flex w-full max-w-7xl ${justifyClass}`}>
                <article
                  className={`editorial-scrim w-full p-3 sm:p-5 ${
                    isObservatory
                      ? 'max-w-xl text-center'
                      : 'max-w-[360px] border-s-2 ps-5 sm:max-w-[400px] sm:ps-6'
                  }`}
                  style={!isObservatory ? { borderColor: wp.accentHex } : undefined}
                >
                  <p
                    className="font-mono-tech text-xs font-medium"
                    style={{ color: wp.accentHex }}
                  >
                    {copy.code}
                  </p>

                  <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                    {copy.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#9BB0C9]">{copy.classification}</p>

                  <p className="mt-4 text-sm leading-relaxed text-[#D9E3F0] sm:text-[15px]">
                    {copy.narrative}
                  </p>

                  {/* Precision Astronomical Data Columns */}
                  <div
                    className={`mt-6 grid grid-cols-3 gap-4 border-t border-white/15 pt-4 ${
                      isObservatory ? 'text-center' : ''
                    }`}
                  >
                    {copy.facts.map((fact) => (
                      <div key={fact.label} className="min-w-0">
                        <p className="truncate text-[11px] text-[#8A9DB6]">{fact.label}</p>
                        <p className="font-mono-tech mt-1 text-xs font-medium text-white sm:text-sm">
                          {fact.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Minimal Hairline Action Controls */}
                  <div
                    className={`mt-6 flex flex-wrap items-center gap-4 ${
                      isObservatory ? 'justify-center' : ''
                    }`}
                  >
                    {wp.inspectable && (
                      <button
                        type="button"
                        onClick={() => onEnterOrbitMode(wp.id)}
                        className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#020409] transition hover:opacity-90 cursor-pointer"
                        style={{ backgroundColor: wp.accentHex }}
                      >
                        <Orbit className="h-3.5 w-3.5" />
                        <span>{t.hud.orbitAction}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onInspectWorld(isObservatory ? 'gargantua' : wp.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium transition cursor-pointer ${
                        isObservatory
                          ? 'rounded-full px-5 py-2.5 font-semibold text-[#020409] hover:opacity-90'
                          : 'border-b border-white/30 pb-0.5 text-[#E8F0FA] hover:border-white'
                      }`}
                      style={isObservatory ? { backgroundColor: wp.accentHex } : undefined}
                    >
                      <span>{isObservatory ? t.hud.launchLabAction : t.hud.physicsAction}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    {index < CELESTIAL_WAYPOINTS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToWaypoint(CELESTIAL_WAYPOINTS[index + 1].scrollTarget)
                        }
                        className="inline-flex items-center gap-1 text-xs text-[#9DB0C9] transition hover:text-white cursor-pointer"
                      >
                        <span>{t.waypoints[CELESTIAL_WAYPOINTS[index + 1].id].shortName}</span>
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onJumpToWaypoint(0)}
                        className="border-b border-white/25 pb-0.5 text-xs text-[#C7D6EA] transition hover:border-white hover:text-white cursor-pointer"
                      >
                        {t.hud.restartAction}
                      </button>
                    )}
                  </div>
                </article>
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
