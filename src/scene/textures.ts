/**
 * Procedural CanvasTexture generators for GO.Land 3D assets (zero external downloads).
 * Color maps use SRGBColorSpace; scalar bump/roughness maps keep NoColorSpace.
 */
import * as THREE from "three";

export interface WoodTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createCedarWoodTexture(): WoodTextureSet {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#6e4728";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const wave =
      Math.sin(y * 0.09) * 14 +
      Math.sin(y * 0.27 + 1.4) * 6 +
      Math.sin(y * 0.65) * 3;
    const tone = Math.round(wave);
    const r = Math.max(48, Math.min(165, 118 + tone));
    const g = Math.max(28, Math.min(115, 76 + Math.round(tone * 0.72)));
    const b = Math.max(16, Math.min(72, 42 + Math.round(tone * 0.45)));
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(0, y, size, 1);

    const bv = Math.max(60, Math.min(200, 128 + tone * 2));
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 1);
  }

  // Subtle plank seams
  cCtx.fillStyle = "rgba(32, 18, 10, 0.42)";
  bCtx.fillStyle = "rgba(30, 30, 30, 0.85)";
  for (let p = 64; p < size; p += 64) {
    cCtx.fillRect(0, p, size, 2);
    bCtx.fillRect(0, p, size, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.repeat.set(1.5, 1.5);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1.5, 1.5);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createBasaltTexture(): WoodTextureSet {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#2b2420";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 9;
    const shade = 28 + Math.round(rand() * 34);
    cCtx.fillStyle = `rgba(${shade + 6}, ${shade + 2}, ${shade}, 0.25)`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bv = 70 + Math.round(rand() * 115);
    bCtx.fillStyle = `rgba(${bv}, ${bv}, ${bv}, 0.32)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Masonry stone coursing joints
  cCtx.strokeStyle = "rgba(18, 13, 10, 0.55)";
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = "rgba(30, 30, 30, 0.8)";
  bCtx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
    const offset = (row % 2) * 42;
    for (let x = offset; x < size; x += 84) {
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x, y + 64);
      cCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x, y + 64);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Glossy maple bowling pin texture mapped along LatheGeometry V coordinate (0=base, 1=crown).
 * Twin crimson neck stripes + hairline warm amber accent echoing the lodge crest.
 */
export function createBowlingPinTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Warm cream-ivory lacquered maple base
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, "#f9f1e2");
  grad.addColorStop(0.35, "#f2e7d0");
  grad.addColorStop(0.85, "#ede0c5");
  grad.addColorStop(1.0, "#d7c49f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle turned wood rings
  ctx.fillStyle = "rgba(156, 106, 62, 0.055)";
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 1);
  }

  // Note: Lathe UV v=0 is bottom (canvas y=h), v=1 is top (canvas y=0).
  // Neck stripes sit around v = 0.66–0.77 -> canvas y = 118–174
  ctx.fillStyle = "#a63a2b"; // lodge crimson
  ctx.fillRect(0, h * 0.23, w, h * 0.042);
  ctx.fillRect(0, h * 0.295, w, h * 0.042);

  // Hairline amber lodge stripe
  ctx.fillStyle = "#d9922c";
  ctx.fillRect(0, h * 0.278, w, h * 0.008);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
