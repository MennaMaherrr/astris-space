import { useLanguage } from '../context/languageContext';
import { TRANSLATIONS } from '../data/translations';
import type { CelestialBody } from '../types/cosmos';

interface OrbitalRadarProps {
  scrollProgress: number;
  activeWaypoint: CelestialBody;
  onJumpToWaypoint: (target: number) => void;
}

const RADAR_NODES = [
  { id: 'solaris', x: 76, y: 36, color: '#FFB55A', target: 0.2 },
  { id: 'aurelia', x: 42, y: 54, color: '#6FD4FF', target: 0.4 },
  { id: 'nyx', x: 78, y: 74, color: '#FF6B4A', target: 0.6 },
  { id: 'gargantua', x: 46, y: 94, color: '#FF9E57', target: 0.8 },
];

export function OrbitalRadar({
  scrollProgress,
  activeWaypoint,
  onJumpToWaypoint,
}: OrbitalRadarProps) {
  const { locale } = useLanguage();
  const t = TRANSLATIONS[locale];

  const vesselY = 18 + scrollProgress * 92;
  const vesselX = 60 + Math.sin(scrollProgress * Math.PI * 3.2) * 16;

  return (
    <aside
      aria-label={t.hud.radarTitle}
      className="fixed bottom-20 right-6 z-30 hidden w-36 rounded-2xl border border-white/12 bg-[#050912]/78 p-3 shadow-2xl backdrop-blur-xl lg:block"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono-tech text-[10px] text-[#8495AC]">{t.hud.radarTitle}</span>
        <span className="font-mono-tech text-[10px]" style={{ color: activeWaypoint.accentHex }}>
          {Math.round(scrollProgress * 100)}%
        </span>
      </div>

      <svg viewBox="0 0 120 120" className="mt-1.5 h-28 w-full" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="60" cy="60" r="34" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
        <circle cx="60" cy="60" r="16" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <line x1="60" y1="8" x2="60" y2="112" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <line x1="8" y1="60" x2="112" y2="60" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

        <path
          d="M 60 18 Q 76 36 42 54 T 78 74 Q 62 84 46 94 L 62 110"
          fill="none"
          stroke="rgba(142, 216, 255, 0.35)"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />

        {RADAR_NODES.map((node) => {
          const active = node.id === activeWaypoint.id;
          return (
            <g
              key={node.id}
              onClick={() => onJumpToWaypoint(node.target)}
              className="cursor-pointer"
            >
              {active && <circle cx={node.x} cy={node.y} r="8" fill={node.color} opacity="0.24" />}
              <circle cx={node.x} cy={node.y} r={active ? 4.2 : 3} fill={node.color} />
            </g>
          );
        })}

        <circle cx={vesselX} cy={vesselY} r="5.5" fill={activeWaypoint.accentHex} opacity="0.25" />
        <circle cx={vesselX} cy={vesselY} r="2.4" fill="#FFFFFF" />
      </svg>

      <p className="mt-1 truncate text-center text-[10px] text-[#B8C7DB]">
        {t.waypoints[activeWaypoint.id].shortName}
      </p>
    </aside>
  );
}
