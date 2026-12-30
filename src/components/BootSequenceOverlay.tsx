import { useEffect, useState } from 'react';
import { useLanguage } from '../context/languageContext';
import { TRANSLATIONS } from '../data/translations';

interface BootSequenceOverlayProps {
  onComplete: () => void;
}

const CATALOG_TICKS = ['HD 189733', 'SOLARIS-IX', 'AURELIA-02', 'NYX-07', 'GARGANTUA-04'];

export function BootSequenceOverlay({ onComplete }: BootSequenceOverlayProps) {
  const { locale, isArabic } = useLanguage();
  const copy = TRANSLATIONS[locale].boot;

  const [progress, setProgress] = useState(0);
  const [lifting, setLifting] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 1200;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setProgress(eased);

      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setLifting(true);
        window.setTimeout(onComplete, 880);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onComplete]);

  const stageIndex = progress < 0.36 ? 0 : progress < 0.74 ? 1 : 2;
  const activeTick =
    CATALOG_TICKS[Math.min(CATALOG_TICKS.length - 1, Math.floor(progress * CATALOG_TICKS.length))];
  const irisRotation = progress * 65 + (lifting ? 35 : 0);

  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#02040A] px-6 transition-transform duration-[880ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        lifting ? 'pointer-events-none -translate-y-[106%]' : 'translate-y-0'
      }`}
      aria-label={copy.apertureLabel}
    >
      {/* Subtle architectural reticle center */}
      <div
        className={`relative flex flex-col items-center transition-all duration-500 ${
          lifting ? '-translate-y-8 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="relative flex h-44 w-44 items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full transition-transform duration-300"
            style={{ transform: `rotate(${irisRotation}deg)` }}
            aria-hidden="true"
          >
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.8"
            />
            <circle
              cx="100"
              cy="100"
              r="72"
              fill="none"
              stroke="rgba(142,216,255,0.38)"
              strokeWidth="0.9"
              strokeDasharray="3 7"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 100 100)`}>
                <line
                  x1="100"
                  y1="14"
                  x2="132"
                  y2="68"
                  stroke="rgba(241,245,250,0.38)"
                  strokeWidth="1"
                />
                <circle cx="100" cy="14" r="1.8" fill="#8ED8FF" />
              </g>
            ))}
          </svg>

          <div className="absolute text-center">
            <span className="font-display block text-base font-bold tracking-[0.3em] text-white">
              {isArabic ? 'أستريس' : 'ASTRIS'}
            </span>
            <span
              dir="ltr"
              className="font-mono-tech mt-1 block text-[10px] tracking-[0.2em] text-[#8ED8FF]"
            >
              {activeTick}
            </span>
          </div>
        </div>

        <div className="mt-9 flex flex-col items-center gap-2 text-center">
          <p className="text-xs text-[#A5B7CF]">{copy.stages[stageIndex]}</p>
          <p className="font-mono-tech text-[10px] text-[#5F7088]">{copy.apertureLabel}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLifting(true);
            window.setTimeout(onComplete, 650);
          }}
          className="mt-7 border-b border-white/25 pb-0.5 text-[11px] text-[#9EB0C8] transition hover:border-white hover:text-white cursor-pointer"
        >
          {copy.skip}
        </button>
      </div>

      {/* Luminous Rising Horizon Beam — rides the bottom edge upward as the curtain lifts open! */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/10"
      >
        {/* Core blazing optical beam */}
        <div
          className="mx-auto h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#BFE7FF] to-transparent transition-all duration-150"
          style={{
            width: `${lifting ? 100 : Math.max(14, progress * 100)}%`,
            boxShadow:
              '0 0 24px 4px rgba(142, 216, 255, 0.72), 0 -16px 64px 12px rgba(111, 212, 255, 0.32)',
          }}
        />
        {/* Soft upward & downward light veil trailing the rising beam */}
        <div
          className="mx-auto h-24 w-full -translate-y-full bg-gradient-to-t from-[#8ED8FF]/22 via-[#8ED8FF]/5 to-transparent transition-opacity duration-300"
          style={{ opacity: lifting ? 1 : 0.45 + progress * 0.45 }}
        />
      </div>
    </div>
  );
}
