/**
 * GO.Land — Procedural 3D Mountain Lodge World (Workflow #11)
 * Pure-code Three.js r188 / R3F 9.8 / Custom GLSL ES 3.00 shaders ($0 video/3D gen cost).
 * Every stage smoothly morphs, orbits, and transforms as scroll progress moves 0.0 -> 1.0.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { motionBus } from "@/lib/motionBus";
import {
  TERRAIN_VERTEX,
  TERRAIN_FRAGMENT,
  SKY_DOME_VERTEX,
  SKY_DOME_FRAGMENT,
  FRESNEL_PORTAL_VERTEX,
  FRESNEL_PORTAL_FRAGMENT,
  MARBLE_BALL_VERTEX,
  MARBLE_BALL_FRAGMENT,
  EMBER_VERTEX,
  EMBER_FRAGMENT,
  HEARTH_GLOW_VERTEX,
  HEARTH_GLOW_FRAGMENT,
} from "./shaders";
import {
  createCedarWoodTexture,
  createBasaltTexture,
  createBowlingPinTexture,
} from "./textures";

// Smooth hermite helper (no allocations)
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

// Stage prominence envelope [0..1]
const stageWeight = (p: number, fadeIn0: number, fadeIn1: number, fadeOut0: number, fadeOut1: number) =>
  smoothstep(fadeIn0, fadeIn1, p) * (1 - smoothstep(fadeOut0, fadeOut1, p));

// Pre-baked Bowling Pin Lathe silhouette (authentic tapered waist & bulbous belly)
function buildPinGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.115, 0.0),
    new THREE.Vector2(0.132, 0.07),
    new THREE.Vector2(0.165, 0.22),
    new THREE.Vector2(0.195, 0.42),
    new THREE.Vector2(0.188, 0.62),
    new THREE.Vector2(0.145, 0.80),
    new THREE.Vector2(0.088, 0.96),
    new THREE.Vector2(0.078, 1.09),
    new THREE.Vector2(0.104, 1.24),
    new THREE.Vector2(0.102, 1.35),
    new THREE.Vector2(0.072, 1.43),
    new THREE.Vector2(0.0, 1.455),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

// 10-pin exact triangular rack layout (headpin closest to camera +Z)
const PIN_RACK: Array<[number, number]> = [
  [0, 1.05],
  [-0.36, 0.48],
  [0.36, 0.48],
  [-0.72, -0.09],
  [0, -0.09],
  [0.72, -0.09],
  [-1.08, -0.66],
  [-0.36, -0.66],
  [0.36, -0.66],
  [1.08, -0.66],
];

// Deterministic PRNG so scene layout is identical across renders & QA diffs
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface LodgeWorldProps {
  isMobile: boolean;
  onDprChange?: (dpr: number) => void;
}

export function LodgeWorld({ isMobile, onDprChange }: LodgeWorldProps) {
  const { size, camera, gl, scene } = useThree();
  const isNarrow = size.width < 768 || isMobile;

  // Refs for direct mutation inside useFrame (never setState per frame!)
  const terrainMatRef = useRef<THREE.ShaderMaterial>(null);
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const emberMatRef = useRef<THREE.ShaderMaterial>(null);
  const portalMatRef = useRef<THREE.ShaderMaterial>(null);
  const ballMatRef = useRef<THREE.ShaderMaterial>(null);
  const hearthMatRef = useRef<THREE.ShaderMaterial>(null);

  const heroGroupRef = useRef<THREE.Group>(null);
  const bowlingGroupRef = useRef<THREE.Group>(null);
  const ballGroupRef = useRef<THREE.Group>(null);
  const pinRefs = useRef<Array<THREE.Mesh | null>>([]);
  const vrGroupRef = useRef<THREE.Group>(null);
  const vrShardsRef = useRef<THREE.Group>(null);
  const laserGroupRef = useRef<THREE.Group>(null);
  const beaconRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const lanternsGroupRef = useRef<THREE.Group>(null);
  const hearthGroupRef = useRef<THREE.Group>(null);

  // Reusable scratch vectors (zero per-frame GC churn)
  const camTargetPos = useMemo(() => new THREE.Vector3(), []);
  const camLookAt = useMemo(() => new THREE.Vector3(), []);
  const curLookAt = useMemo(() => new THREE.Vector3(0, 0.2, -1), []);

  // Procedural textures & geometries (memoized once, disposed on unmount)
  const assets = useMemo(() => {
    const cedar = createCedarWoodTexture();
    const basalt = createBasaltTexture();
    const pinTex = createBowlingPinTexture();
    const pinGeo = buildPinGeometry();

    // GPU-morphed particle cloud (fewer particles on mobile for crisp 60fps)
    const count = isNarrow ? 260 : 520;
    const rng = createRng(2028);
    const posHero = new Float32Array(count * 3);
    const posBowling = new Float32Array(count * 3);
    const posVr = new Float32Array(count * 3);
    const posLaser = new Float32Array(count * 3);
    const posLanterns = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r1 = rng();
      const r2 = rng();
      const r3 = rng();
      seeds[i] = r1;
      sizes[i] = 0.6 + r2 * 1.45;

      // Hero: drifting embers & olive pollen across Golan valley
      posHero[i3] = (rng() - 0.5) * 26;
      posHero[i3 + 1] = -2.2 + rng() * 9.5;
      posHero[i3 + 2] = -14 + rng() * 20;

      // Bowling: sweeping arc around rack
      const angB = r1 * Math.PI * 2;
      const radB = 2.6 + rng() * 4.8;
      posBowling[i3] = Math.cos(angB) * radB;
      posBowling[i3 + 1] = -1.2 + rng() * 5.2;
      posBowling[i3 + 2] = Math.sin(angB) * radB * 0.7;

      // VR: orbital ring constellation around the timber-framed portal
      const angV = r2 * Math.PI * 2;
      const radV = 2.2 + rng() * 3.1;
      posVr[i3] = Math.cos(angV) * radV;
      posVr[i3 + 1] = 0.7 + Math.sin(angV) * radV * 0.85;
      posVr[i3 + 2] = (rng() - 0.5) * 3.6;

      // Laser Tag: wide floating arena tactical sparks
      posLaser[i3] = (rng() - 0.5) * 14;
      posLaser[i3 + 1] = -1.5 + rng() * 7.0;
      posLaser[i3 + 2] = (rng() - 0.5) * 11;

      // Closing: rising celebratory bokeh lanterns over Golan horizon
      posLanterns[i3] = (rng() - 0.5) * 22;
      posLanterns[i3 + 1] = -1.5 + rng() * 10.5;
      posLanterns[i3 + 2] = -13 + rng() * 18;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(posHero, 3));
    particleGeo.setAttribute("aPosBowling", new THREE.BufferAttribute(posBowling, 3));
    particleGeo.setAttribute("aPosVr", new THREE.BufferAttribute(posVr, 3));
    particleGeo.setAttribute("aPosLaser", new THREE.BufferAttribute(posLaser, 3));
    particleGeo.setAttribute("aPosLanterns", new THREE.BufferAttribute(posLanterns, 3));
    particleGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    particleGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    // Floating celebratory lanterns coordinates
    const lanternCount = isNarrow ? 10 : 16;
    const lanternSpecs = Array.from({ length: lanternCount }, (_, i) => {
      const ang = (i / lanternCount) * Math.PI * 2;
      const rad = 3.2 + rng() * 5.8;
      return {
        x: Math.cos(ang) * rad,
        y: -0.6 + (i % 4) * 1.15 + rng() * 0.9,
        z: -4.5 + Math.sin(ang) * rad * 0.72,
        scale: 0.24 + rng() * 0.16,
        phase: rng() * Math.PI * 2,
      };
    });

    // VR orbiting crystal shards
    const vrShardSpecs = Array.from({ length: 12 }, (_, i) => {
      const ang = (i / 12) * Math.PI * 2;
      return {
        ang,
        radius: 2.35 + (i % 3) * 0.34,
        yOff: Math.sin(ang * 2) * 0.45,
        scale: 0.11 + (i % 2) * 0.08,
      };
    });

    return {
      cedar,
      basalt,
      pinTex,
      pinGeo,
      particleGeo,
      lanternSpecs,
      vrShardSpecs,
    };
  }, [isNarrow]);

  useEffect(() => {
    return () => {
      assets.cedar.dispose();
      assets.basalt.dispose();
      assets.pinTex.dispose();
      assets.pinGeo.dispose();
      assets.particleGeo.dispose();
    };
  }, [assets]);

  // Camera waypoint keyframes across [0..1] scroll progress
  const cameraCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.2, 2.3, 9.6),   // 0.00 Hero — wide Golan ridge + chandelier
        new THREE.Vector3(1.8, 1.5, 7.2),   // 0.20 Bowling — angled rack & ball showcase
        new THREE.Vector3(-1.3, 1.1, 6.9),  // 0.37 VR — timber frame + crystal Fresnel ring
        new THREE.Vector3(5.1, 4.1, 7.6),   // 0.54 Laser Tag — elevated two-tier monoliths
        new THREE.Vector3(-1.8, 2.4, 8.8),  // 0.70 Parties — warm lanterns ascending
        new THREE.Vector3(0.4, 1.3, 7.8),   // 0.84 Food — glowing hearth arch
        new THREE.Vector3(0.0, 3.1, 11.2),  // 1.00 Closing — serene Golan twilight bokeh
      ]),
    []
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.7, -2.5),
        new THREE.Vector3(0.0, 0.25, 0.0),
        new THREE.Vector3(0.0, 0.65, 0.0),
        new THREE.Vector3(0.0, 0.2, 0.0),
        new THREE.Vector3(0.0, 0.9, -1.2),
        new THREE.Vector3(0.0, 0.2, -1.0),
        new THREE.Vector3(0.0, 0.9, -5.0),
      ]),
    []
  );

  useEffect(() => {
    const info = gl.info;
    motionBus.rendererInfo.activeBackend = "webgl2";
    motionBus.rendererInfo.dpr = gl.getPixelRatio();
    motionBus.rendererInfo.geometries = info.memory.geometries;
    motionBus.rendererInfo.textures = info.memory.textures;
  }, [gl]);

  // Frame loop — strictly ref mutations & shader uniforms, zero React re-renders
  const elapsedRef = useRef(0);
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!motionBus.paused) {
      elapsedRef.current += delta;
    }
    const t = elapsedRef.current;

    // Smooth scroll damping (snaps directly during deterministic QA seek)
    const lerpSpeed = motionBus.qaLocked || motionBus.reducedMotion ? 1 : 1 - Math.exp(-delta * 6.0);
    motionBus.smoothProgress += (motionBus.targetProgress - motionBus.smoothProgress) * lerpSpeed;
    const p = motionBus.smoothProgress;

    // Pointer-delta gated subtle parallax (never drifts during pure scroll)
    const pTargetX = motionBus.pointerMovedSinceScroll && !motionBus.reducedMotion ? motionBus.pointerX : 0;
    const pTargetY = motionBus.pointerMovedSinceScroll && !motionBus.reducedMotion ? motionBus.pointerY : 0;
    motionBus.smoothPointerX += (pTargetX - motionBus.smoothPointerX) * (1 - Math.exp(-delta * 3.8));
    motionBus.smoothPointerY += (pTargetY - motionBus.smoothPointerY) * (1 - Math.exp(-delta * 3.8));
    const px = motionBus.smoothPointerX;
    const py = motionBus.smoothPointerY;

    // 1. Camera choreography across the 7 chapters
    cameraCurve.getPointAt(Math.max(0, Math.min(1, p)), camTargetPos);
    lookCurve.getPointAt(Math.max(0, Math.min(1, p)), camLookAt);

    // Pull back on narrow mobile viewports so sculptures never clip behind 390px cards
    if (isNarrow) {
      camTargetPos.multiplyScalar(1.36);
      camTargetPos.y += 0.35;
    } else {
      // Shift camera subtly so desktop hero breathes gracefully across the full width
      camTargetPos.x += px * 0.55;
      camTargetPos.y += py * 0.28;
    }

    camera.position.lerp(camTargetPos, motionBus.qaLocked ? 1 : Math.min(1, delta * 5.2));
    curLookAt.lerp(camLookAt, motionBus.qaLocked ? 1 : Math.min(1, delta * 5.2));
    camera.lookAt(curLookAt);

    // 2. Shader uniform updates (single GPU float uploads)
    if (terrainMatRef.current) {
      terrainMatRef.current.uniforms.uTime.value = t;
      terrainMatRef.current.uniforms.uProgress.value = p;
    }
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = t;
      skyMatRef.current.uniforms.uProgress.value = p;
    }
    if (emberMatRef.current) {
      emberMatRef.current.uniforms.uTime.value = t;
      emberMatRef.current.uniforms.uProgress.value = p;
      emberMatRef.current.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    }

    // 3. Stage weights anchored directly to LIVE DOM section scroll stops (zero cross-chapter bleed!)
    const stops = motionBus.sectionStops;
    const bell = (center: number, radius: number) => {
      const d = Math.abs(p - center) / Math.max(0.05, radius);
      if (d >= 1) return 0;
      const tBell = 1 - d;
      return tBell * tBell * (3 - 2 * tBell);
    };

    // Hero Chandelier (visible prominently above cards at scroll 0%)
    const wHero = 1 - smoothstep(0.06, Math.max(0.14, stops.bowling - 0.06), p);
    if (heroGroupRef.current) {
      heroGroupRef.current.visible = wHero > 0.01;
      heroGroupRef.current.position.y = 3.1 + (1 - wHero) * 2.4 + Math.sin(t * 0.7) * 0.06;
      heroGroupRef.current.rotation.x = 0.18;
      heroGroupRef.current.rotation.y = t * 0.14 + px * 0.22;
      heroGroupRef.current.scale.setScalar(0.92 + wHero * 0.18);
    }

    // Bowling Chapter (centered strictly on #bowling)
    const wBowl = bell(stops.bowling, 0.105);
    if (bowlingGroupRef.current) {
      bowlingGroupRef.current.visible = wBowl > 0.01;
      bowlingGroupRef.current.position.y = -0.35 + (1 - wBowl) * -1.4;
      bowlingGroupRef.current.rotation.y = -0.22 + Math.sin(t * 0.35) * 0.08 + px * 0.18;
      const snap = smoothstep(stops.bowling - 0.08, stops.bowling + 0.01, p);
      bowlingGroupRef.current.scale.setScalar(0.55 + wBowl * 0.52);

      // Animate 10 lathe pins fanning in smoothly into exact 1-2-3-4 triangular rack
      pinRefs.current.forEach((pin, idx) => {
        if (!pin) return;
        const [rx, rz] = PIN_RACK[idx];
        const scatter = 1 - snap;
        pin.position.set(
          rx * (1 + scatter * 1.45),
          scatter * (1.2 + Math.sin(idx * 1.7 + t * 1.1) * 0.4) + Math.sin(t * 1.4 + idx * 0.6) * 0.03 * snap,
          rz * (1 + scatter * 1.1)
        );
        pin.rotation.x = scatter * Math.sin(idx * 2.3) * 0.55;
        pin.rotation.z = scatter * Math.cos(idx * 1.9) * 0.55;
        pin.rotation.y = t * 0.2 + idx * 0.4;
      });
    }
    if (ballGroupRef.current && ballMatRef.current) {
      ballMatRef.current.uniforms.uTime.value = t;
      const roll = smoothstep(stops.bowling - 0.08, stops.bowling + 0.03, p);
      ballGroupRef.current.position.set(
        THREE.MathUtils.lerp(-2.5, 0.0, roll),
        0.54 + Math.sin(t * 1.3) * 0.06,
        THREE.MathUtils.lerp(4.2, 2.35, roll)
      );
      ballGroupRef.current.rotation.x = -roll * 5.2 - t * 0.45;
      ballGroupRef.current.rotation.z = t * 0.22;
    }

    // VR Arena Portal Chapter (centered strictly on #vr-arena)
    const wVr = bell(stops.vr, 0.11);
    if (vrGroupRef.current && portalMatRef.current) {
      vrGroupRef.current.visible = wVr > 0.01;
      vrGroupRef.current.position.y = 0.68 + Math.sin(t * 0.8) * 0.08 + (1 - wVr) * -0.7;
      vrGroupRef.current.rotation.y = -0.18 + px * 0.28 + Math.sin(t * 0.3) * 0.12;
      vrGroupRef.current.scale.setScalar(0.58 + wVr * 0.42);
      portalMatRef.current.uniforms.uTime.value = t;
      portalMatRef.current.uniforms.uVisibility.value = wVr;
    }
    if (vrShardsRef.current) {
      vrShardsRef.current.rotation.z = t * 0.28;
      vrShardsRef.current.rotation.x = Math.sin(t * 0.35) * 0.14;
    }

    // Laser Tag Architectural Monolith Chapter (centered strictly on #laser-tag)
    const wLaser = bell(stops.laser, 0.13);
    if (laserGroupRef.current) {
      laserGroupRef.current.visible = wLaser > 0.01;
      laserGroupRef.current.position.y = -0.55 + (1 - wLaser) * -1.4;
      laserGroupRef.current.rotation.y = -0.45 + (p - stops.laser) * 1.5 + px * 0.2;
      laserGroupRef.current.scale.setScalar(0.52 + wLaser * 0.40);

      // Pulsing amber / crimson / emerald tactical beacon strips
      beaconRefs.current.forEach((mat, i) => {
        if (!mat) return;
        const pulse = 0.8 + 0.55 * (Math.sin(t * (2.6 + i * 0.55) + i * 2.1) * 0.5 + 0.5);
        mat.emissiveIntensity = pulse * (1.25 * wLaser + 0.2);
      });
    }

    // Parties, Food & Closing Lanterns + Hearth Glow
    const wLanterns = smoothstep(stops.parties - 0.10, stops.parties + 0.04, p);
    if (lanternsGroupRef.current) {
      lanternsGroupRef.current.visible = wLanterns > 0.01;
      lanternsGroupRef.current.children.forEach((child, idx) => {
        const spec = assets.lanternSpecs[idx];
        if (!spec) return;
        const lift = smoothstep(0.75, 1.0, p) * 2.2;
        child.position.y = spec.y + lift + Math.sin(t * 0.9 + spec.phase) * 0.32;
        child.position.x = spec.x + Math.cos(t * 0.42 + spec.phase) * 0.18;
        child.rotation.y = t * 0.3 + spec.phase;
        child.scale.setScalar(spec.scale * (0.4 + wLanterns * 0.78));
      });
    }

    const wHearth = stageWeight(p, 0.65, 0.78, 0.94, 1.0);
    if (hearthGroupRef.current && hearthMatRef.current) {
      hearthGroupRef.current.visible = wHearth > 0.02 || p > 0.72;
      hearthMatRef.current.uniforms.uTime.value = t;
      hearthMatRef.current.uniforms.uOpacity.value = Math.max(wHearth * 0.82, smoothstep(0.78, 0.96, p) * 0.42);
    }

    // Keep lightweight renderer telemetry synced for QA inspection
    motionBus.rendererInfo.calls = gl.info.render.calls;
    motionBus.rendererInfo.triangles = gl.info.render.triangles;
    motionBus.rendererInfo.geometries = gl.info.memory.geometries;
    motionBus.rendererInfo.textures = gl.info.memory.textures;
    motionBus.rendererInfo.dpr = gl.getPixelRatio();
  });

  // Memoize all GLSL uniform objects once (prevents shader uniform reset on DPR/resize re-renders)
  const uniforms = useMemo(
    () => ({
      sky: { uTime: { value: 0 }, uProgress: { value: 0 } },
      terrain: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uSunColor: { value: new THREE.Color("#f09b3e") },
        uBasaltColor: { value: new THREE.Color("#181310") },
        uOliveColor: { value: new THREE.Color("#293d28") },
        uFogColor: { value: new THREE.Color("#16100c") },
      },
      ember: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uPixelRatio: { value: 1 },
      },
      ball: { uTime: { value: 0 } },
      portal: { uTime: { value: 0 }, uVisibility: { value: 1 } },
      hearth: { uTime: { value: 0 }, uOpacity: { value: 0.5 } },
    }),
    []
  );

  // Detect software WebGL (e.g. headless SwiftShader / old low-power devices)
  // Hardware GPUs run full @react-three/postprocessing Bloom+Vignette; software/tiny GPUs skip heavy FBO pyramid
  const useComposer = useMemo(() => {
    try {
      const ctx = gl.getContext();
      const dbg = ctx.getExtension("WEBGL_debug_renderer_info");
      if (dbg) {
        const rendererStr = String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
        if (/swiftshader|llvmpipe|software/i.test(rendererStr)) return false;
      }
      return true;
    } catch {
      return false;
    }
  }, [gl]);

  // Expose scene/camera ref cleanup warning-free
  useEffect(() => {
    scene.fog = new THREE.FogExp2("#1d140e", 0.024);
  }, [scene]);

  return (
    <>
      {useComposer && (
        <PerformanceMonitor
          onDecline={() => onDprChange?.(1)}
          onIncline={() => onDprChange?.(isNarrow ? 1.5 : 2)}
        />
      )}

      {/* Procedural Golden-Hour / Twilight Sky Dome */}
      <mesh scale={80} frustumCulled={false}>
        <sphereGeometry args={[1, 24, 16]} />
        <shaderMaterial
          ref={skyMatRef}
          side={THREE.BackSide}
          depthWrite={false}
          vertexShader={SKY_DOME_VERTEX}
          fragmentShader={SKY_DOME_FRAGMENT}
          uniforms={uniforms.sky}
        />
      </mesh>

      {/* Physically calibrated lodge lighting (zero external HDR download) */}
      <hemisphereLight args={["#e8c79c", "#261910", 0.92]} />
      <directionalLight
        position={[7, 9, 5]}
        intensity={2.4}
        color="#ffd4a0"
        castShadow={!isNarrow && useComposer}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-normalBias={0.025}
        shadow-bias={-0.0001}
      />
      <directionalLight position={[-6, 4, -5]} intensity={0.95} color="#7ea8ff" />
      <pointLight position={[0, 3.2, 2.2]} intensity={42} distance={18} decay={2} color="#f3a84a" />

      {useComposer && (
        <Environment resolution={64} frames={1} environmentIntensity={0.68}>
          <Lightformer form="rect" intensity={2.6} color="#ffd99a" position={[0, 6, 3]} rotation={[Math.PI / 2.2, 0, 0]} scale={[12, 4, 1]} />
          <Lightformer form="ring" intensity={1.8} color="#f39c44" position={[6, 2, -4]} rotation={[0, -Math.PI / 3, 0]} scale={6} />
          <Lightformer form="rect" intensity={0.95} color="#759eff" position={[-6, 3, -3]} rotation={[0, Math.PI / 2.4, 0]} scale={[8, 4, 1]} />
        </Environment>
      )}

      {/* Procedural Golan Heights Rolling Basalt Terrain Shader */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} frustumCulled={false}>
        <planeGeometry args={[76, 76, isNarrow || !useComposer ? 36 : 64, isNarrow || !useComposer ? 36 : 64]} />
        <shaderMaterial
          ref={terrainMatRef}
          vertexShader={TERRAIN_VERTEX}
          fragmentShader={TERRAIN_FRAGMENT}
          uniforms={uniforms.terrain}
        />
      </mesh>

      {/* GPU-Morphed Particle Cloud (Embers -> Bowling Sparks -> VR Streams -> Laser -> Bokeh Lanterns) */}
      <points geometry={assets.particleGeo} frustumCulled={false}>
        <shaderMaterial
          ref={emberMatRef}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={EMBER_VERTEX}
          fragmentShader={EMBER_FRAGMENT}
          uniforms={uniforms.ember}
        />
      </points>

      {/* === STAGE 1: HERO — Geometric Brass & Reclaimed Timber Lodge Chandelier === */}
      <group ref={heroGroupRef} position={[0, 2.0, -0.8]}>
        {/* Outer reclaimed-oak ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.15, 0.085, 10, 48]} />
          <meshStandardMaterial
            map={assets.cedar.map}
            bumpMap={assets.cedar.bumpMap}
            bumpScale={0.04}
            roughness={0.62}
            metalness={0.08}
          />
        </mesh>
        {/* Inner hammered brass ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.35, 0]}>
          <torusGeometry args={[1.38, 0.042, 10, 40]} />
          <meshStandardMaterial color="#d49b46" roughness={0.32} metalness={0.86} />
        </mesh>
        {/* Central suspension chain & canopy */}
        <mesh position={[0, 2.1, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 3.6, 8]} />
          <meshStandardMaterial color="#3c2f24" roughness={0.5} metalness={0.75} />
        </mesh>
        {/* 8 warm glowing amber Edison lantern bulbs (HDR emissive > 1.1 for selective Bloom) */}
        {Array.from({ length: 8 }, (_, i) => {
          const ang = (i / 8) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(ang) * 2.15, -0.22, Math.sin(ang) * 2.15]}>
              <mesh position={[0, 0.16, 0]}>
                <cylinderGeometry args={[0.015, 0.015, 0.3, 6]} />
                <meshStandardMaterial color="#b88437" metalness={0.85} roughness={0.3} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.105, 12, 12]} />
                <meshStandardMaterial
                  color="#fff1cf"
                  emissive="#ffac42"
                  emissiveIntensity={2.1}
                  toneMapped={false}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.28, 10, 10]} />
                <meshBasicMaterial
                  color="#ffac42"
                  transparent
                  opacity={0.2}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            </group>
          );
        })}
        {/* 4 inner brass diagonal struts */}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.18, 0]} rotation={[0, (i * Math.PI) / 4, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 4.25, 6]} />
            <meshStandardMaterial color="#8f6b36" metalness={0.8} roughness={0.38} />
          </mesh>
        ))}
      </group>

      {/* === STAGE 2: BOWLING — Lathe Maple Pins + Marbled Basalt & Amber Ball === */}
      <group ref={bowlingGroupRef} visible={false} position={[0, -0.35, 0]}>
        {/* Polished reclaimed maple lane deck slice */}
        <mesh position={[0, -0.06, 0.6]} receiveShadow>
          <boxGeometry args={[3.4, 0.12, 6.2]} />
          <meshStandardMaterial
            map={assets.cedar.map}
            bumpMap={assets.cedar.bumpMap}
            bumpScale={0.015}
            color="#c8925a"
            roughness={0.22}
            metalness={0.06}
          />
        </mesh>
        {/* Subtle brass foul-line & gutter rails */}
        {[-1.76, 1.76].map((gx, i) => (
          <mesh key={i} position={[gx, 0.02, 0.6]}>
            <boxGeometry args={[0.14, 0.14, 6.2]} />
            <meshStandardMaterial color="#2a221c" roughness={0.55} metalness={0.45} />
          </mesh>
        ))}
        {/* 10 sculptural lathe-turned maple bowling pins */}
        {PIN_RACK.map(([rx, rz], idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              pinRefs.current[idx] = el;
            }}
            geometry={assets.pinGeo}
            position={[rx, 0, rz]}
            castShadow
          >
            <meshPhysicalMaterial
              map={assets.pinTex}
              roughness={0.14}
              metalness={0.02}
              clearcoat={1.0}
              clearcoatRoughness={0.08}
            />
          </mesh>
        ))}
        {/* Marbled basalt & amber bowling ball with custom GLSL Voronoi shader */}
        <group ref={ballGroupRef} position={[0, 0.54, 2.35]}>
          <mesh castShadow>
            <sphereGeometry args={[0.52, 48, 36]} />
            <shaderMaterial
              ref={ballMatRef}
              vertexShader={MARBLE_BALL_VERTEX}
              fragmentShader={MARBLE_BALL_FRAGMENT}
              uniforms={uniforms.ball}
            />
          </mesh>
        </group>
      </group>

      {/* === STAGE 3: VR ARENA — Warm Oak Timber Frame + Framed Fresnel Crystal Ring === */}
      <group ref={vrGroupRef} visible={false} position={[0, 0.72, 0]}>
        {/* Outer octagonal reclaimed oak timber bezel */}
        {Array.from({ length: 8 }, (_, i) => {
          const ang = (i / 8) * Math.PI * 2;
          const r = 2.08;
          return (
            <group key={i} position={[Math.cos(ang) * r, Math.sin(ang) * r, 0]} rotation={[0, 0, ang]}>
              <mesh>
                <boxGeometry args={[0.32, 1.82, 0.44]} />
                <meshStandardMaterial
                  map={assets.cedar.map}
                  bumpMap={assets.cedar.bumpMap}
                  bumpScale={0.05}
                  roughness={0.62}
                  metalness={0.06}
                />
              </mesh>
              {/* Brass corner clasp */}
              <mesh position={[0, 0.85, 0.24]}>
                <boxGeometry args={[0.38, 0.16, 0.08]} />
                <meshStandardMaterial color="#d49b46" metalness={0.84} roughness={0.32} />
              </mesh>
            </group>
          );
        })}

        {/* Faceted translucent crystal portal ring with framed neon blue/violet Fresnel */}
        <mesh>
          <torusGeometry args={[1.64, 0.22, 6, 36]} />
          <shaderMaterial
            ref={portalMatRef}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            vertexShader={FRESNEL_PORTAL_VERTEX}
            fragmentShader={FRESNEL_PORTAL_FRAGMENT}
            uniforms={uniforms.portal}
          />
        </mesh>

        {/* Secondary fine brushed-brass inner rim */}
        <mesh>
          <torusGeometry args={[1.38, 0.025, 10, 48]} />
          <meshStandardMaterial color="#f3be5e" emissive="#58a6ff" emissiveIntensity={1.25} metalness={0.85} roughness={0.2} toneMapped={false} />
        </mesh>

        {/* Orbiting faceted glass/crystal mission shards */}
        <group ref={vrShardsRef}>
          {assets.vrShardSpecs.map((sh, i) => (
            <mesh
              key={i}
              position={[Math.cos(sh.ang) * sh.radius, Math.sin(sh.ang) * sh.radius, sh.yOff]}
              rotation={[sh.ang, sh.ang * 1.3, 0]}
              scale={sh.scale}
            >
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? "#82baff" : "#b194ff"}
                emissive={i % 2 === 0 ? "#58a6ff" : "#8b6bff"}
                emissiveIntensity={1.35}
                roughness={0.18}
                metalness={0.3}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* === STAGE 4: LASER TAG — Multi-Tier Basalt & Cedar Tactical Monoliths === */}
      <group ref={laserGroupRef} visible={false} position={[0, -0.75, 0]}>
        {/* Lower basalt arena floor deck */}
        <mesh position={[0, -0.15, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.3, 5.4]} />
          <meshStandardMaterial
            map={assets.basalt.map}
            bumpMap={assets.basalt.bumpMap}
            bumpScale={0.05}
            roughness={0.78}
          />
        </mesh>
        {/* Two-level raised cedar mezzanine deck */}
        <mesh position={[0, 1.45, -1.35]} castShadow>
          <boxGeometry args={[6.0, 0.24, 2.3]} />
          <meshStandardMaterial
            map={assets.cedar.map}
            bumpMap={assets.cedar.bumpMap}
            bumpScale={0.04}
            roughness={0.65}
          />
        </mesh>
        {/* 4 reclaimed timber support columns */}
        {[
          [-2.6, 0.65, -2.2],
          [2.6, 0.65, -2.2],
          [-2.6, 0.65, -0.45],
          [2.6, 0.65, -0.45],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]}>
            <boxGeometry args={[0.26, 1.65, 0.26]} />
            <meshStandardMaterial map={assets.cedar.map} roughness={0.68} />
          </mesh>
        ))}
        {/* Mezzanine timber railing */}
        <mesh position={[0, 2.02, -0.3]}>
          <boxGeometry args={[5.9, 0.12, 0.16]} />
          <meshStandardMaterial map={assets.cedar.map} roughness={0.62} />
        </mesh>
        {/* Ground tactical basalt cover monoliths (echoing Western / rustic arena cover) */}
        {[
          { pos: [-1.7, 0.55, 1.2], size: [1.2, 1.1, 0.42] },
          { pos: [1.65, 0.6, 0.95], size: [1.1, 1.2, 0.45] },
          { pos: [0.0, 0.48, 1.6], size: [1.45, 0.95, 0.36] },
          { pos: [-0.85, 0.72, -0.15], size: [0.55, 1.45, 0.8] },
        ].map((wall, i) => (
          <mesh key={i} position={wall.pos as [number, number, number]} castShadow>
            <boxGeometry args={wall.size as [number, number, number]} />
            <meshStandardMaterial
              map={assets.basalt.map}
              bumpMap={assets.basalt.bumpMap}
              bumpScale={0.04}
              roughness={0.82}
            />
          </mesh>
        ))}
        {/* Angled ramp up to mezzanine */}
        <mesh position={[2.25, 0.72, 0.5]} rotation={[-0.62, 0, 0]}>
          <boxGeometry args={[0.92, 0.16, 2.7]} />
          <meshStandardMaterial map={assets.cedar.map} roughness={0.68} />
        </mesh>
        {/* Pulsing amber, crimson & emerald beacon ribbons */}
        {[
          { pos: [0, 1.6, -0.2], size: [5.75, 0.09, 0.09], color: "#f3a83b" },
          { pos: [-1.7, 1.14, 1.2], size: [1.12, 0.08, 0.46], color: "#e84855" },
          { pos: [1.65, 1.24, 0.95], size: [1.02, 0.08, 0.49], color: "#32c48d" },
          { pos: [0, 1.0, 1.6], size: [1.38, 0.07, 0.40], color: "#f3be5e" },
        ].map((b, i) => (
          <mesh key={i} position={b.pos as [number, number, number]}>
            <boxGeometry args={b.size as [number, number, number]} />
            <meshStandardMaterial
              ref={(el) => {
                beaconRefs.current[i] = el;
              }}
              color={b.color}
              emissive={b.color}
              emissiveIntensity={1.55}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* === STAGE 5: PARTIES, FOOD & CLOSING — Rising Bokeh Timber Lanterns & Hearth Glow === */}
      <group ref={lanternsGroupRef} visible={false}>
        {assets.lanternSpecs.map((spec, i) => (
          <group key={i} position={[spec.x, spec.y, spec.z]} scale={spec.scale}>
            {/* Lantern brass cage cap & base */}
            <mesh position={[0, 0.65, 0]}>
              <cylinderGeometry args={[0.38, 0.44, 0.14, 6]} />
              <meshStandardMaterial color="#4a311e" roughness={0.5} metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.65, 0]}>
              <cylinderGeometry args={[0.42, 0.36, 0.12, 6]} />
              <meshStandardMaterial color="#4a311e" roughness={0.5} metalness={0.6} />
            </mesh>
      {/* Warm glowing paper core */}
            <mesh>
              <cylinderGeometry args={[0.34, 0.34, 1.15, 6]} />
              <meshStandardMaterial
                color="#ffdfa0"
                emissive={i % 3 === 0 ? "#ff9e38" : "#ffc566"}
                emissiveIntensity={1.85}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.85, 8, 8]} />
              <meshBasicMaterial
                color="#ffb24d"
                transparent
                opacity={0.14}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Volumetric warm hearth glow behind Food & Bar / Closing chapters */}
      <group ref={hearthGroupRef} visible={false} position={[0, 0.3, -3.5]}>
        <mesh>
          <planeGeometry args={[12, 6.5]} />
          <shaderMaterial
            ref={hearthMatRef}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            vertexShader={HEARTH_GLOW_VERTEX}
            fragmentShader={HEARTH_GLOW_FRAGMENT}
            uniforms={uniforms.hearth}
          />
        </mesh>
      </group>

      {/* Selective Bloom & Soft Lodge Vignette on hardware GPUs (skipped on software renderers) */}
      {useComposer && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.12}
            intensity={isNarrow ? 0.34 : 0.44}
            radius={0.62}
          />
          <Vignette darkness={0.36} offset={0.35} />
        </EffectComposer>
      )}
    </>
  );
}
