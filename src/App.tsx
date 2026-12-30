import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LanguageProvider } from './context/LanguageProvider';
import { SpaceUniverseCanvas } from './components/SpaceUniverseCanvas';
import { BootSequenceOverlay } from './components/BootSequenceOverlay';
import { MissionHud } from './components/MissionHud';
import { ScrollWaypoints } from './components/ScrollWaypoints';
import { CelestialInspectorDrawer } from './components/CelestialInspectorDrawer';
import { CELESTIAL_WAYPOINTS } from './data/celestialBodies';
import { getActiveWaypointIndex } from './utils/astrophysics';
import { spaceAudio } from './utils/spaceAudio';
import type { WaypointId } from './types/cosmos';

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function AstrisExperience() {
  const [bootComplete, setBootComplete] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isAutoPilot, setIsAutoPilot] = useState(false);
  const [isCinemaMode, setIsCinemaMode] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [timeScale, setTimeScale] = useState(1.0);
  const [meteorBurstId, setMeteorBurstId] = useState(0);
  const [orbitTargetId, setOrbitTargetId] = useState<WaypointId | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [selectedInspectId, setSelectedInspectId] = useState<WaypointId>('solaris');

  const currentWaypointRef = useRef<number>(0);
  const snapAnimRef = useRef<number>(0);
  const wheelLockUntilRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);

  const waypointTargets = useMemo(() => CELESTIAL_WAYPOINTS.map((w) => w.scrollTarget), []);

  // Continuous scroll progress across all 6 sectors
  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        setScrollProgress(p);
        currentWaypointRef.current = getActiveWaypointIndex(p, waypointTargets);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [waypointTargets]);

  // Smooth custom cinematic glide to any target scroll progress (0..1)
  const animateScrollTo = useCallback((targetProgress: number, durationMs = 880) => {
    if (snapAnimRef.current) {
      window.cancelAnimationFrame(snapAnimRef.current);
      snapAnimRef.current = 0;
    }

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const startY = window.scrollY;
    const endY = Math.round(Math.max(0, Math.min(1, targetProgress)) * maxScroll);
    const delta = endY - startY;
    if (Math.abs(delta) < 2) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      window.scrollTo({ top: endY });
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / durationMs);
      window.scrollTo({ top: startY + delta * easeInOutCubic(p) });
      if (p < 1) {
        snapAnimRef.current = window.requestAnimationFrame(tick);
      } else {
        snapAnimRef.current = 0;
      }
    };

    snapAnimRef.current = window.requestAnimationFrame(tick);
  }, []);

  const jumpToWaypoint = useCallback(
    (targetProgress: number) => {
      setIsAutoPilot(false);
      setOrbitTargetId(null);
      currentWaypointRef.current = getActiveWaypointIndex(targetProgress, waypointTargets);
      animateScrollTo(targetProgress, 900);
    },
    [animateScrollTo, waypointTargets],
  );

  // Instant 1-flick Mouse Wheel, Keyboard, and Touch-Swipe full-world snap navigation
  useEffect(() => {
    if (!bootComplete || orbitTargetId !== null || inspectorOpen) return;

    const stepSection = (direction: 1 | -1) => {
      const now = performance.now();
      if (now < wheelLockUntilRef.current) return;

      const nextIdx = Math.max(
        0,
        Math.min(CELESTIAL_WAYPOINTS.length - 1, currentWaypointRef.current + direction),
      );
      if (nextIdx === currentWaypointRef.current) return;

      wheelLockUntilRef.current = now + 820;
      currentWaypointRef.current = nextIdx;
      setIsAutoPilot(false);
      animateScrollTo(CELESTIAL_WAYPOINTS[nextIdx].scrollTarget, 860);
    };

    const onWheel = (e: WheelEvent) => {
      // Allow scrolling inside inner horizontal docks or popovers if any
      const target = e.target as HTMLElement | null;
      if (target?.closest('[role="dialog"]')) return;

      e.preventDefault();
      if (Math.abs(e.deltaY) < 10) return;
      stepSection(e.deltaY > 0 ? 1 : -1);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        stepSection(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        stepSection(-1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const diff = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (Math.abs(diff) > 42) {
        stepSection(diff > 0 ? 1 : -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [animateScrollTo, bootComplete, inspectorOpen, orbitTargetId]);

  // Dynamic variable-speed Auto-Pilot (~12–13s full voyage)
  useEffect(() => {
    if (!isAutoPilot || orbitTargetId) return;
    if (snapAnimRef.current) {
      window.cancelAnimationFrame(snapAnimRef.current);
      snapAnimRef.current = 0;
    }

    let rafId = 0;
    let lastTs = performance.now();
    const stops = [0.2, 0.4, 0.6, 0.8];

    const step = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const currentP = window.scrollY / maxScroll;

      const nearestStopDist = Math.min(...stops.map((s) => Math.abs(currentP - s)));
      const pacingMultiplier = nearestStopDist < 0.045 ? 0.58 : 1.32;
      const nextY = window.scrollY + maxScroll * 0.082 * pacingMultiplier * dt;

      if (nextY >= maxScroll - 2) {
        window.scrollTo({ top: maxScroll });
        setIsAutoPilot(false);
        return;
      }

      window.scrollTo({ top: nextY });
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isAutoPilot, orbitTargetId]);

  useEffect(() => {
    return () => {
      if (snapAnimRef.current) window.cancelAnimationFrame(snapAnimRef.current);
      spaceAudio.stop();
    };
  }, []);

  const activeIndex = getActiveWaypointIndex(scrollProgress, waypointTargets);
  const activeWaypoint = CELESTIAL_WAYPOINTS[activeIndex] ?? CELESTIAL_WAYPOINTS[0];

  const handleInspectWorld = useCallback((id: WaypointId) => {
    setIsAutoPilot(false);
    setOrbitTargetId(null);
    setSelectedInspectId(id === 'arrival' || id === 'observatory' ? 'gargantua' : id);
    setInspectorOpen(true);
  }, []);

  const handleEnterOrbitMode = useCallback((id: WaypointId) => {
    setIsAutoPilot(false);
    setInspectorOpen(false);
    setOrbitTargetId(id);
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = spaceAudio.toggle();
    setIsSoundOn(next);
  }, []);

  const handleCompleteBoot = useCallback(() => {
    setBootComplete(true);
  }, []);

  const handleStartAutoPilot = useCallback(() => {
    setOrbitTargetId(null);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (window.scrollY >= maxScroll - 24) {
      window.scrollTo({ top: 0 });
    }
    setIsAutoPilot(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#020409] text-[#F1F5FA]">
      {!bootComplete && <BootSequenceOverlay onComplete={handleCompleteBoot} />}

      <SpaceUniverseCanvas
        scrollProgress={scrollProgress}
        bootComplete={bootComplete}
        timeScale={timeScale}
        meteorBurstId={meteorBurstId}
        orbitTargetId={orbitTargetId}
      />

      <MissionHud
        activeWaypoint={activeWaypoint}
        scrollProgress={scrollProgress}
        isAutoPilot={isAutoPilot}
        isCinemaMode={isCinemaMode}
        isSoundOn={isSoundOn}
        timeScale={timeScale}
        orbitTargetId={orbitTargetId}
        onToggleAutoPilot={() => {
          if (isAutoPilot) {
            setIsAutoPilot(false);
          } else {
            handleStartAutoPilot();
          }
        }}
        onToggleCinemaMode={() => setIsCinemaMode((prev) => !prev)}
        onToggleSound={handleToggleSound}
        onChangeTimeScale={setTimeScale}
        onTriggerMeteorShower={() => setMeteorBurstId((n) => n + 1)}
        onExitOrbitMode={() => setOrbitTargetId(null)}
        onOpenInspector={() => handleInspectWorld(activeWaypoint.id)}
        onJumpToWaypoint={jumpToWaypoint}
      />

      <ScrollWaypoints
        isCinemaMode={isCinemaMode}
        isOrbitMode={orbitTargetId !== null}
        onInspectWorld={handleInspectWorld}
        onEnterOrbitMode={handleEnterOrbitMode}
        onStartAutoPilot={handleStartAutoPilot}
        onJumpToWaypoint={jumpToWaypoint}
      />

      <CelestialInspectorDrawer
        isOpen={inspectorOpen}
        selectedId={selectedInspectId}
        onSelectId={setSelectedInspectId}
        onJumpToWaypoint={jumpToWaypoint}
        onClose={() => setInspectorOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AstrisExperience />
    </LanguageProvider>
  );
}
