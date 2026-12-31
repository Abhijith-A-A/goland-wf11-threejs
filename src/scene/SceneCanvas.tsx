/**
 * Safe R3F Canvas host with ErrorBoundary, WebGL context-loss handling,
 * DPR capping (1.5 mobile / 2.0 desktop), visibilitychange pause,
 * prefers-reduced-motion graceful static-shader fallback.
 */
import React, { Component, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { LodgeWorld } from "./LodgeWorld";
import { motionBus } from "@/lib/motionBus";

interface ErrorState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorState
> {
  state: ErrorState = { hasError: false };
  static getDerivedStateFromError(): ErrorState {
    return { hasError: true };
  }
  componentDidCatch() {
    motionBus.rendererInfo.activeBackend = "fallback";
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

/**
 * Rich warm static Golan Heights golden-hour shader-style fallback
 * rendered if WebGL context is lost, unavailable, or user prefers reduced motion.
 */
function StaticGolanFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(65% 45% at 62% 28%, rgba(217, 146, 44, 0.36) 0%, rgba(156, 106, 62, 0.14) 44%, transparent 74%), linear-gradient(180deg, #1b130e 0%, #2a1d14 42%, #19130f 75%, #120d0a 100%)",
      }}
    >
      {/* Subtle topographic Golan basalt ridge silhouette */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 left-0 h-[44vh] w-full opacity-55"
      >
        <path
          d="M0,290 C220,210 390,260 640,190 C880,120 1090,235 1440,170 L1440,420 L0,420 Z"
          fill="#261c15"
        />
        <path
          d="M0,330 C260,265 490,325 760,255 C1030,185 1230,290 1440,245 L1440,420 L0,420 Z"
          fill="#1a130e"
        />
        <path
          d="M0,370 C310,330 620,375 940,325 C1180,288 1320,350 1440,335 L1440,420 L0,420 Z"
          fill="#120d0a"
        />
      </svg>
    </div>
  );
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (!dbg) return false;
    const r = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
    return /swiftshader|llvmpipe|software/i.test(r);
  } catch {
    return false;
  }
}

export function SceneCanvas() {
  const [contextLost, setContextLost] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const isSoftware = useMemo(
    () => (typeof window !== "undefined" ? detectSoftwareWebGL() : false),
    []
  );
  const [dpr, setDpr] = useState(() => {
    if (typeof window === "undefined") return 1;
    if (detectSoftwareWebGL()) return 1;
    const cap = window.innerWidth < 768 ? 1.5 : 2;
    return Math.min(window.devicePixelRatio || 1, cap);
  });

  const hasWebGL = useMemo(
    () => (typeof window !== "undefined" ? detectWebGL() : false),
    []
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => {
      setReducedMotion(mq.matches);
      motionBus.reducedMotion = mq.matches;
    };
    onMq();
    mq.addEventListener("change", onMq);

    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setDpr(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    };
    window.addEventListener("resize", onResize, { passive: true });

    const onVisibility = () => {
      setTabHidden(document.visibilityState === "hidden");
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (!hasWebGL || contextLost || reducedMotion) {
    motionBus.rendererInfo.activeBackend = "fallback";
    return <StaticGolanFallback />;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{
        background:
          "linear-gradient(180deg, #1b130e 0%, #241911 50%, #140f0b 100%)",
      }}
    >
      <CanvasErrorBoundary fallback={<StaticGolanFallback />}>
        <Canvas
          dpr={dpr}
          frameloop={tabHidden ? "demand" : isSoftware ? "demand" : "always"}
          shadows={isSoftware ? false : "percentage"}
          camera={{ position: [0.2, 2.3, 9.6], fov: 44, near: 0.1, far: 140 }}
          gl={{
            antialias: !isSoftware,
            alpha: false,
            preserveDrawingBuffer: isSoftware,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.02,
          }}
          onCreated={({ gl, invalidate }) => {
            if (isSoftware) {
              // Expose clean invalidate trigger for deterministic headless QA without starving software CPU
              (window as unknown as { __r3fInvalidate?: () => void }).__r3fInvalidate = invalidate;
              invalidate();
            }
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
              motionBus.rendererInfo.activeBackend = "fallback";
            };
            const handleRestored = () => {
              setContextLost(false);
              motionBus.rendererInfo.activeBackend = "webgl2";
            };
            canvas.addEventListener("webglcontextlost", handleLost, false);
            canvas.addEventListener("webglcontextrestored", handleRestored, false);
          }}
          style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        >
          <LodgeWorld isMobile={isMobile} onDprChange={setDpr} />
        </Canvas>
      </CanvasErrorBoundary>
      {/* Soft top/bottom atmospheric scrim so live HTML text keeps crisp WCAG contrast */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, transparent 25%, rgba(16, 11, 8, 0.38) 100%)",
        }}
      />
    </div>
  );
}
