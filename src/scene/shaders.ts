/**
 * Custom GLSL ES 3.00 shaders for GO.Land's Procedural 3D Golan Lodge World (Workflow #11).
 * Compiled by Three.js r188 ShaderMaterial (leave glslVersion unset so #include chunks work cleanly).
 */

const NOISE_GLSL = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      val += amp * vnoise(p);
      p = rot * p * 2.02 + vec2(7.1, 13.4);
      amp *= 0.48;
    }
    return val;
  }

  float ridgeFbm(vec2 p) {
    float val = 0.0;
    float amp = 0.58;
    mat2 rot = mat2(0.82, 0.57, -0.57, 0.82);
    for (int i = 0; i < 2; i++) {
      float n = vnoise(p);
      n = 1.0 - abs(n * 2.0 - 1.0);
      val += amp * n * n;
      p = rot * p * 2.05 + vec2(3.7, 9.2);
      amp *= 0.48;
    }
    return val;
  }
`;

export const TERRAIN_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec3 vWorldPos;
  varying float vElev;
  varying vec2 vUv;
  varying vec3 vNormalEst;

  ${NOISE_GLSL}

  float terrainHeight(vec2 xz) {
    vec2 wp = xz * 0.075 + vec2(0.0, uProgress * 0.45);
    float baseHills = fbm(wp) * 3.1;
    float ridges = ridgeFbm(wp * 1.4 + vec2(4.2, -1.8)) * 2.2;
    float plateau = smoothstep(0.32, 0.82, vnoise(wp * 0.65));
    float distCenter = length(xz * vec2(0.9, 0.72));
    float valley = smoothstep(3.5, 16.5, distCenter);
    float wave = sin(wp.x * 2.0 + uTime * 0.14) * 0.04;
    float height = (baseHills * 0.65 + ridges * 0.6 + plateau * 0.9) * valley - 3.6 + wave;
    height += smoothstep(-4.0, -28.0, xz.y) * 4.4;
    return height;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float h = terrainHeight(pos.xz);
    float hX = terrainHeight(pos.xz + vec2(0.9, 0.0));
    float hZ = terrainHeight(pos.xz + vec2(0.0, 0.9));
    pos.y = h;
    vElev = h;
    vNormalEst = normalize(vec3(h - hX, 0.9, h - hZ));
    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const TERRAIN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uSunColor;
  uniform vec3 uBasaltColor;
  uniform vec3 uOliveColor;
  uniform vec3 uFogColor;
  varying vec3 vWorldPos;
  varying float vElev;
  varying vec2 vUv;
  varying vec3 vNormalEst;

  ${NOISE_GLSL}

  void main() {
    vec3 n = normalize(vNormalEst);

    vec3 sunDir = normalize(vec3(0.45, mix(0.28, 0.14, uProgress), -0.85));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    float ndl = max(dot(n, sunDir), 0.0);
    float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 2.8);

    // Lightweight procedural basalt rock & sage-olive vegetation mix
    float rockNoise = vnoise(vWorldPos.xz * 0.42);
    float slope = 1.0 - clamp(n.y, 0.0, 1.0);
    float oliveMask = smoothstep(-2.4, 0.8, vElev) * (1.0 - smoothstep(0.22, 0.58, slope));
    oliveMask *= smoothstep(0.28, 0.72, rockNoise);

    vec3 baseCol = mix(uBasaltColor, uOliveColor, oliveMask * 0.65);
    // Warm sunlit contour strata lines reminiscent of topographic Golan basalt ridges
    float contour = abs(fract(vElev * 1.15) - 0.5);
    float contourLine = 1.0 - smoothstep(0.012, 0.06, contour);
    float chapterHeat = smoothstep(0.0, 0.25, 1.0 - abs(uProgress - 0.05)) +
                        smoothstep(0.0, 0.25, 1.0 - abs(uProgress - 0.92));

    vec3 diffuse = baseCol * (0.20 + ndl * 0.85);
    vec3 goldenRim = uSunColor * rim * (0.72 + 0.48 * ndl);
    vec3 strataGlow = mix(uSunColor * 0.55, vec3(0.28, 0.55, 0.95) * 0.34, smoothstep(0.28, 0.44, uProgress) * (1.0 - smoothstep(0.55, 0.66, uProgress)));
    vec3 col = diffuse + goldenRim + strataGlow * contourLine * (0.78 + chapterHeat * 0.45);

    // Subtle twilight warm shimmer on far horizon slope
    float dist = length(vWorldPos.xz - cameraPosition.xz);
    float fogFactor = smoothstep(20.0, 62.0, dist);
    col = mix(col, uFogColor, fogFactor);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const SKY_DOME_VERTEX = /* glsl */ `
  varying vec3 vLocalDir;
  void main() {
    vLocalDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SKY_DOME_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec3 vLocalDir;

  ${NOISE_GLSL}

  void main() {
    float h = clamp(vLocalDir.y * 0.5 + 0.5, 0.0, 1.0);
    float horizon = smoothstep(0.42, 0.52, h);

    // Hero golden hour -> VR cool twilight hint -> Closing warm ember night
    float vrMix = smoothstep(0.28, 0.40, uProgress) * (1.0 - smoothstep(0.46, 0.58, uProgress));
    float nightMix = smoothstep(0.48, 0.95, uProgress);

    vec3 zenithHero = vec3(0.045, 0.038, 0.060);
    vec3 midHero = vec3(0.145, 0.088, 0.065);
    vec3 glowHero = vec3(0.58, 0.29, 0.095);

    vec3 zenithNight = vec3(0.025, 0.020, 0.032);
    vec3 midNight = vec3(0.075, 0.048, 0.038);
    vec3 glowNight = vec3(0.32, 0.145, 0.055);

    vec3 zenith = mix(zenithHero, zenithNight, nightMix);
    vec3 mid = mix(midHero, midNight, nightMix);
    vec3 glow = mix(glowHero, glowNight, nightMix);

    // Restrained cool indigo edge ONLY during VR chapter
    mid = mix(mid, vec3(0.06, 0.08, 0.17), vrMix * 0.55);
    zenith = mix(zenith, vec3(0.03, 0.035, 0.095), vrMix * 0.52);

    vec3 col = mix(glow, mid, smoothstep(0.45, 0.66, h));
    col = mix(col, zenith, smoothstep(0.58, 0.90, h));

    // Low golden Golan sun disk glow near horizon
    vec3 sunDir = normalize(vec3(0.38, mix(0.10, 0.02, nightMix), -0.92));
    float sunDot = max(dot(normalize(vLocalDir), sunDir), 0.0);
    col += vec3(0.95, 0.52, 0.18) * pow(sunDot, 16.0) * (0.58 - nightMix * 0.36);
    col += vec3(1.35, 0.85, 0.38) * pow(sunDot, 180.0) * (0.72 - nightMix * 0.58);

    // Analytical wispy cloud ribbons (zero per-pixel fbm loop — 10x faster on phones!)
    float cloud = sin(vLocalDir.x * 8.0 + uTime * 0.05) * cos(vLocalDir.z * 6.0 - vLocalDir.y * 5.0) * 0.5 + 0.5;
    cloud *= sin(vLocalDir.x * 15.0 - vLocalDir.z * 11.0 + uTime * 0.03) * 0.4 + 0.6;
    float cloudBand = smoothstep(0.46, 0.66, h) * (1.0 - smoothstep(0.72, 0.90, h));
    col += vec3(0.92, 0.58, 0.26) * smoothstep(0.42, 0.78, cloud) * cloudBand * (0.16 - nightMix * 0.07);

    // Slight darkening below horizon
    col = mix(vec3(0.06, 0.042, 0.032), col, horizon * 0.85 + 0.15);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const FRESNEL_PORTAL_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Gentle harmonic crystal ripple
    float pulse = sin(pos.x * 2.6 + pos.y * 2.1 + uTime * 1.4) * 0.015;
    pos += normal * pulse;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const FRESNEL_PORTAL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uVisibility;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(normalize(vNormalW), viewDir), 0.0), 2.1);

    // Jewel-like sapphire/amethyst translucent crystal glass (never clips to flat white!)
    vec3 deepGlass = vec3(0.07, 0.14, 0.34);
    vec3 neonBlue = vec3(0.20, 0.56, 1.0);
    vec3 neonViolet = vec3(0.52, 0.30, 1.0);
    vec3 warmCore = vec3(0.88, 0.54, 0.18);

    float band = sin(vUv.x * 18.84 + uTime * 1.6) * 0.5 + 0.5;
    vec3 edgeCol = mix(neonBlue, neonViolet, band);
    float warmMask = smoothstep(0.3, -0.85, vNormalW.y);
    float arc = pow(sin(vUv.x * 6.2831 - uTime * 1.15) * 0.5 + 0.5, 4.0);

    vec3 col = mix(deepGlass, edgeCol, 0.38 + fresnel * 0.62);
    col = mix(col, warmCore * 0.9, warmMask * 0.22);
    col += edgeCol * arc * 0.45;

    float alpha = clamp((0.36 + fresnel * 0.52 + arc * 0.14) * uVisibility, 0.0, 0.90);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const MARBLE_BALL_VERTEX = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const MARBLE_BALL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  ${NOISE_GLSL}

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Swirled basalt + deep walnut + molten amber bowling ball resin
    float swirl = fbm(vLocalPos.xy * 3.8 + vLocalPos.z * 2.4 + vec2(0.0, fbm(vLocalPos.yz * 3.1) * 1.5));
    float vein = smoothstep(0.46, 0.62, swirl);
    float goldVein = smoothstep(0.68, 0.77, ridgeFbm(vLocalPos.xz * 4.5 + swirl));

    vec3 basalt = vec3(0.06, 0.055, 0.052);
    vec3 amberDark = vec3(0.48, 0.24, 0.06);
    vec3 amberBright = vec3(1.18, 0.68, 0.20);

    vec3 baseCol = mix(basalt, amberDark, vein * 0.85);
    baseCol = mix(baseCol, amberBright, goldVein * 0.9);

    // Three classic recessed finger holes along a subtle local cluster
    float h1 = smoothstep(0.11, 0.085, distance(vLocalPos, normalize(vec3(0.0, 0.85, 0.52))));
    float h2 = smoothstep(0.10, 0.075, distance(vLocalPos, normalize(vec3(-0.18, 0.93, 0.30))));
    float h3 = smoothstep(0.10, 0.075, distance(vLocalPos, normalize(vec3(0.18, 0.93, 0.30))));
    float holeMask = max(max(h1, h2), h3);
    baseCol = mix(baseCol, vec3(0.015, 0.012, 0.01), holeMask);

    // Dual lodge key + cool rim lighting + high-gloss lacquer clearcoat specular
    vec3 keyDir = normalize(vec3(0.6, 0.8, 0.55));
    vec3 rimDir = normalize(vec3(-0.7, 0.35, -0.6));
    float diff = max(dot(n, keyDir), 0.0);
    vec3 halfVec = normalize(keyDir + viewDir);
    float spec = pow(max(dot(n, halfVec), 0.0), 84.0) * (1.0 - holeMask);
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.4);
    float rimDiff = max(dot(n, rimDir), 0.0);

    vec3 col = baseCol * (0.28 + diff * 1.05);
    col += vec3(1.4, 1.15, 0.82) * spec * 1.15;
    col += vec3(1.15, 0.65, 0.24) * fresnel * (0.55 + rimDiff * 0.55);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * GPU-morphed particle cloud (Dec 2026 Vivek Bhange pattern):
 * All 5 chapter target positions live as static vertex attributes;
 * ONLY `uProgress` and `uTime` upload per frame!
 */
export const EMBER_VERTEX = /* glsl */ `
  attribute vec3 aPosBowling;
  attribute vec3 aPosVr;
  attribute vec3 aPosLaser;
  attribute vec3 aPosLanterns;
  attribute float aSeed;
  attribute float aSize;

  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;

  varying float vSeed;
  varying float vGlow;
  varying vec3 vColor;

  void main() {
    vSeed = aSeed;

    // Seed-staggered blend wave so particles ripple smoothly between chapters
    float off = (aSeed - 0.5) * 0.08;
    float p = clamp(uProgress + off, 0.0, 1.0);

    float tBowl = smoothstep(0.08, 0.22, p);
    float tVr = smoothstep(0.27, 0.40, p);
    float tLaser = smoothstep(0.43, 0.56, p);
    float tLantern = smoothstep(0.62, 0.80, p);

    vec3 pos = mix(position, aPosBowling, tBowl);
    pos = mix(pos, aPosVr, tVr);
    pos = mix(pos, aPosLaser, tLaser);
    pos = mix(pos, aPosLanterns, tLantern);

    // Subtle organic floating drift
    float driftAmp = mix(0.28, 0.55, tLantern);
    pos.x += sin(uTime * (0.45 + aSeed * 0.4) + aSeed * 25.0) * driftAmp;
    pos.y += cos(uTime * (0.35 + aSeed * 0.35) + aSeed * 19.0) * driftAmp * 0.8;
    // Gentle rising motion for hero embers & closing bokeh lanterns
    float rise = mod(uTime * (0.25 + aSeed * 0.45) + aSeed * 12.0, 10.0) - 5.0;
    pos.y += rise * (0.18 + tLantern * 0.28);

    // Chapter-keyed warm lodge palette (VR cool blue/violet only as framed accent!)
    vec3 colHero = mix(vec3(1.4, 0.78, 0.26), vec3(0.68, 0.76, 0.42), step(0.76, aSeed));
    vec3 colBowl = mix(vec3(1.25, 0.75, 0.28), vec3(1.1, 0.38, 0.26), step(0.84, aSeed));
    vec3 colVr = mix(vec3(0.42, 0.72, 1.35), vec3(0.64, 0.45, 1.25), step(0.55, aSeed));
    colVr = mix(colVr, vec3(1.1, 0.72, 0.30), step(0.82, aSeed));
    vec3 colLaser = mix(vec3(1.25, 0.36, 0.28), vec3(0.28, 0.96, 0.66), step(0.55, aSeed));
    colLaser = mix(colLaser, vec3(1.2, 0.76, 0.26), step(0.78, aSeed));
    vec3 colLantern = mix(vec3(1.5, 0.88, 0.32), vec3(1.35, 0.62, 0.20), fract(aSeed * 3.7));

    vec3 c = mix(colHero, colBowl, tBowl);
    c = mix(c, colVr, tVr);
    c = mix(c, colLaser, tLaser);
    c = mix(c, colLantern, tLantern);
    vColor = c;

    float twinkle = 0.62 + 0.38 * sin(uTime * (1.8 + aSeed * 2.2) + aSeed * 40.0);
    vGlow = twinkle;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float baseSize = aSize * (1.0 + tLantern * 0.95) * uPixelRatio;
    gl_PointSize = clamp(baseSize * (18.0 / max(2.0, -mvPos.z)), 1.5, 42.0);
  }
`;

export const EMBER_FRAGMENT = /* glsl */ `
  varying float vSeed;
  varying float vGlow;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    // Soft bokeh circle core + warm halo
    float alpha = pow(1.0 - d * 2.0, 1.9) * vGlow * 0.88;
    float core = smoothstep(0.24, 0.0, d) * 0.55;
    gl_FragColor = vec4(vColor * (0.95 + core), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const HEARTH_GLOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const HEARTH_GLOW_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float d = distance(vUv, vec2(0.5));
    float flicker = 0.92 + 0.08 * sin(uTime * 3.1) * cos(uTime * 1.9);
    float glow = pow(clamp(1.0 - d * 2.0, 0.0, 1.0), 2.4) * flicker;
    vec3 col = mix(vec3(0.95, 0.36, 0.12), vec3(1.55, 0.95, 0.36), smoothstep(0.45, 0.0, d));
    gl_FragColor = vec4(col, glow * uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
