/**
 * Shared transient motion store — zero React re-renders per frame.
 * Bridges Lenis scroll, GSAP/native progress, pointer parallax,
 * pause-motion accessibility toggle, and deterministic `window.__motionQA.seek()`.
 */

export type ChapterId =
  | "hero"
  | "bowling"
  | "vr-arena"
  | "laser-tag"
  | "parties"
  | "food-bar"
  | "closing";

export const CHAPTER_RANGES: Array<{
  id: ChapterId;
  start: number;
  end: number;
}> = [
  { id: "hero", start: 0.0, end: 0.14 },
  { id: "bowling", start: 0.14, end: 0.30 },
  { id: "vr-arena", start: 0.30, end: 0.45 },
  { id: "laser-tag", start: 0.45, end: 0.61 },
  { id: "parties", start: 0.61, end: 0.76 },
  { id: "food-bar", start: 0.76, end: 0.87 },
  { id: "closing", start: 0.87, end: 1.0 },
];

export const motionBus = {
  targetProgress: 0,
  smoothProgress: 0,
  pointerX: 0,
  pointerY: 0,
  smoothPointerX: 0,
  smoothPointerY: 0,
  pointerMovedSinceScroll: false,
  lastPointerX: 0,
  lastPointerY: 0,
  paused: false,
  reducedMotion: false,
  qaLocked: false,
  chapterListeners: new Set<(chapter: ChapterId) => void>(),
  currentChapter: "hero" as ChapterId,
  sectionStops: {
    hero: 0.0,
    bowling: 0.25,
    vr: 0.40,
    laser: 0.56,
    parties: 0.72,
    food: 0.84,
    contact: 0.96,
  },
  rendererInfo: {
    calls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    dpr: 1,
    activeBackend: "webgl2" as "webgl2" | "fallback",
  },
};

export function getChapterForProgress(p: number): ChapterId {
  const clamped = Math.max(0, Math.min(1, p));
  for (const ch of CHAPTER_RANGES) {
    if (clamped >= ch.start && clamped <= ch.end) return ch.id;
  }
  return clamped >= 0.5 ? "closing" : "hero";
}

export function setProgressTarget(p: number, immediate = false) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
  motionBus.targetProgress = clamped;
  if (immediate) {
    motionBus.smoothProgress = clamped;
  }
  const ch = getChapterForProgress(clamped);
  if (ch !== motionBus.currentChapter) {
    motionBus.currentChapter = ch;
    motionBus.chapterListeners.forEach((fn) => fn(ch));
  }
  (window as unknown as { __r3fInvalidate?: () => void }).__r3fInvalidate?.();
}

export function attachPointerAndScrollGuards() {
  const onScroll = () => {
    motionBus.pointerMovedSinceScroll = false;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const dx = Math.abs(e.clientX - motionBus.lastPointerX);
    const dy = Math.abs(e.clientY - motionBus.lastPointerY);
    if (dx + dy > 2) {
      motionBus.pointerMovedSinceScroll = true;
      motionBus.lastPointerX = e.clientX;
      motionBus.lastPointerY = e.clientY;
      motionBus.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      motionBus.pointerY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointerMove);
  };
}

declare global {
  interface Window {
    __motionQA?: {
      seek: (progress: number) => void;
      getProgress: () => number;
      getChapter: () => ChapterId;
      getStats: () => typeof motionBus.rendererInfo;
      setLang?: (lang: "he" | "en") => void;
      openSection?: (id: string) => void;
      unlock?: () => void;
    };
  }
}
