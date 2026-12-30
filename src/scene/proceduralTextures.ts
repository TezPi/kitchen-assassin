import * as THREE from 'three';
import type { LevelId, RawIngredient } from '../game/types';

export interface ProceduralTexturePack {
  mapleFloorGrid: THREE.CanvasTexture;
  flagLabels: Record<LevelId, THREE.CanvasTexture>;
  ivoryMarble: THREE.CanvasTexture;
  tealCabinetFront: THREE.CanvasTexture;
  brassSunrise: THREE.CanvasTexture;
  butcherBlock: THREE.CanvasTexture;
  turntableTop: THREE.CanvasTexture;
  conveyorBelt: THREE.CanvasTexture;
  hazardStripes: THREE.CanvasTexture;
  woodCrateSide: THREE.CanvasTexture;
  binIcons: Record<RawIngredient, THREE.CanvasTexture>;
  tomatoSliceTop: THREE.CanvasTexture;
  wickerWeave: THREE.CanvasTexture;
  wickerBump: THREE.CanvasTexture;
  lavaFlow: THREE.CanvasTexture;
  oceanWaves: THREE.CanvasTexture;
  darkHullPlanks: THREE.CanvasTexture;
  feltGrass: THREE.CanvasTexture;
  sunsetSky: THREE.CanvasTexture;
  sunnySky: THREE.CanvasTexture;
  overworldRoad: THREE.CanvasTexture;
  stripedAwning: THREE.CanvasTexture;
}

let cachedPack: ProceduralTexturePack | null = null;

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  options: {
    srgb?: boolean;
    repeatX?: number;
    repeatY?: number;
    wrap?: boolean;
  } = {},
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (options.wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  tex.needsUpdate = true;
  return tex;
}

function createMapleFloorGrid10x10(): THREE.CanvasTexture {
  const size = 1024;
  const tile = size / 10;
  const [c, ctx] = makeCanvas(size, size);

  for (let row = 0; row < 10; row += 1) {
    for (let col = 0; col < 10; col += 1) {
      const x = col * tile;
      const y = row * tile;
      const isLight = (row + col) % 2 === 0;

      // Warm honey-maple base tile
      const grad = ctx.createLinearGradient(x, y, x + tile, y + tile);
      if (isLight) {
        grad.addColorStop(0, '#f6ddac');
        grad.addColorStop(1, '#ecc78c');
      } else {
        grad.addColorStop(0, '#e8c286');
        grad.addColorStop(1, '#dca967');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, tile, tile);

      // Hand-painted wood grain wisps unique per tile
      ctx.strokeStyle = isLight ? 'rgba(176, 120, 56, 0.17)' : 'rgba(150, 96, 38, 0.19)';
      for (let g = 0; g < 6; g += 1) {
        const gy = y + (g + 0.5) * (tile / 6);
        const seed = row * 13 + col * 7 + g * 5;
        ctx.lineWidth = 1.4 + (seed % 2);
        ctx.beginPath();
        ctx.moveTo(x + 2, gy);
        ctx.bezierCurveTo(
          x + tile * 0.35,
          gy + Math.sin(seed) * 3.2,
          x + tile * 0.7,
          gy - Math.cos(seed) * 3.2,
          x + tile - 2,
          gy,
        );
        ctx.stroke();
      }

      // Mid-tile wood plank seam
      ctx.strokeStyle = 'rgba(128, 78, 30, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + tile / 2);
      ctx.lineTo(x + tile - 2, y + tile / 2);
      ctx.stroke();

      // Soft beveled top-left catchlight & crisp dark wood grout border
      ctx.strokeStyle = 'rgba(255, 250, 236, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 2.5, y + 2.5, tile - 5, tile - 5);

      ctx.strokeStyle = 'rgba(116, 70, 28, 0.38)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
    }
  }

  // Soft baked ambient occlusion along inner perimeter cabinet rim
  const rim = tile;
  const aoFade = tile * 0.55;
  const edges: [number, number, number, number, number, number, number, number][] = [
    [rim, rim, rim, rim + aoFade, rim, rim, size - rim * 2, aoFade],
    [rim, size - rim, rim, size - rim - aoFade, rim, size - rim - aoFade, size - rim * 2, aoFade],
    [rim, rim, rim + aoFade, rim, rim, rim, aoFade, size - rim * 2],
    [size - rim, rim, size - rim - aoFade, rim, size - rim - aoFade, rim, aoFade, size - rim * 2],
  ];
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of edges) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(62, 34, 14, 0.3)');
    g.addColorStop(1, 'rgba(62, 34, 14, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  }

  // Soft circular contact AO halo under the central wooden turntable
  const centerAo = ctx.createRadialGradient(512, 512, tile * 0.9, 512, 512, tile * 1.65);
  centerAo.addColorStop(0, 'rgba(54, 28, 12, 0.38)');
  centerAo.addColorStop(1, 'rgba(54, 28, 12, 0)');
  ctx.fillStyle = centerAo;
  ctx.beginPath();
  ctx.arc(512, 512, tile * 1.65, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(c);
}

function createFlagLabelTexture(label: LevelId): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 160);
  const bg = ctx.createLinearGradient(0, 0, 0, 160);
  bg.addColorStop(0, '#fffdf7');
  bg.addColorStop(1, '#f4e6ca');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 160);

  ctx.strokeStyle = '#d4a441';
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 240, 144);

  ctx.fillStyle = '#182b4d';
  ctx.font = '900 94px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 86);

  return finalizeTexture(c);
}

function createIvoryMarbleTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#fffdf7');
  grad.addColorStop(0.55, '#fbf3e2');
  grad.addColorStop(1, '#f3e7cf');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // One delicate warm stone vein + faint secondary wisp (Prompt 07)
  ctx.strokeStyle = 'rgba(189, 166, 134, 0.34)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, 232);
  ctx.bezierCurveTo(78, 175, 138, 148, 240, 32);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(205, 183, 152, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 244);
  ctx.bezierCurveTo(118, 184, 168, 172, 248, 92);
  ctx.stroke();

  // Crisp subtle cream rim glow
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 248);

  return finalizeTexture(c);
}

function createTealCabinetTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#26b0b4');
  grad.addColorStop(0.5, '#1d9a9e');
  grad.addColorStop(1, '#14777b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Recessed Shaker-style toybox cabinet door panel
  ctx.fillStyle = '#188589';
  ctx.beginPath();
  ctx.roundRect(24, 28, 208, 182, 18);
  ctx.fill();

  ctx.fillStyle = '#21a4a8';
  ctx.beginPath();
  ctx.roundRect(34, 38, 188, 162, 14);
  ctx.fill();

  // Top drawer seam line
  ctx.strokeStyle = 'rgba(10, 62, 66, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, 94);
  ctx.lineTo(230, 94);
  ctx.stroke();

  // Soft upper specular highlight along bevel
  ctx.strokeStyle = 'rgba(190, 255, 250, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(34, 38, 188, 162, 14);
  ctx.stroke();

  // Satin steel bottom kickplate
  ctx.fillStyle = '#5f7387';
  ctx.fillRect(0, 224, 256, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, 224, 256, 4);

  return finalizeTexture(c);
}

function createBrassSunriseTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const cx = 64;
  const cy = 64;

  // Polished gold coin disc
  const bg = ctx.createRadialGradient(cx - 14, cy - 14, 6, cx, cy, 60);
  bg.addColorStop(0, '#ffe896');
  bg.addColorStop(0.55, '#dfa838');
  bg.addColorStop(1, '#9c6a12');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 60, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#744b08';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Rising sun rays above horizon line
  ctx.strokeStyle = '#fff3bf';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 26, cy + 12 + Math.sin(a) * 26);
    ctx.lineTo(cx + Math.cos(a) * 44, cy + 12 + Math.sin(a) * 44);
    ctx.stroke();
  }

  // Sun dome
  ctx.fillStyle = '#fff7d6';
  ctx.beginPath();
  ctx.arc(cx, cy + 12, 20, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Horizon bar
  ctx.fillStyle = '#7a4f0a';
  ctx.fillRect(22, cy + 13, 84, 7);

  return finalizeTexture(c);
}

function createButcherBlockTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const tones = ['#d99f62', '#cb8d4f', '#e1ac72', '#c18245'];
  const cols = 6;
  const rows = 4;
  const w = 256 / cols;
  const h = 256 / rows;

  for (let r = 0; r < rows; r += 1) {
    for (let col = 0; col < cols; col += 1) {
      ctx.fillStyle = tones[(r * 3 + col * 5) % tones.length];
      ctx.fillRect(col * w, r * h, w, h);
      ctx.strokeStyle = 'rgba(105, 58, 22, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * w, r * h, w, h);
    }
  }

  // Recessed juice groove (Prompt 07)
  ctx.strokeStyle = 'rgba(92, 48, 16, 0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(18, 18, 220, 220, 14);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 232, 196, 0.38)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(22, 22, 212, 212, 12);
  ctx.stroke();

  return finalizeTexture(c);
}

function createTurntableTopTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  // Warm radial honey-maple turntable wood
  const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 254);
  grad.addColorStop(0, '#e9be7d');
  grad.addColorStop(0.7, '#d8a561');
  grad.addColorStop(0.92, '#c78d48');
  grad.addColorStop(1, '#a97030');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle concentric lathe wood rings
  for (let r = 48; r < 245; r += 16) {
    ctx.strokeStyle = 'rgba(128, 76, 26, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Four wedge-pad divider grooves
  ctx.strokeStyle = 'rgba(110, 65, 20, 0.34)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
    ctx.lineTo(cx + Math.cos(a) * 238, cy + Math.sin(a) * 238);
    ctx.stroke();
  }

  // Two curved mint directional arrows engraved into the rim (Prompt 01 & 07)
  for (const baseAngle of [0.35, Math.PI + 0.35]) {
    ctx.strokeStyle = '#6fe7c8';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, 224, baseAngle, baseAngle + 0.92);
    ctx.stroke();

    // Arrowhead pointing clockwise
    const tipAngle = baseAngle + 0.98;
    const tx = cx + Math.cos(tipAngle) * 224;
    const ty = cy + Math.sin(tipAngle) * 224;
    const tanX = -Math.sin(tipAngle);
    const tanY = Math.cos(tipAngle);
    const radX = Math.cos(tipAngle);
    const radY = Math.sin(tipAngle);

    ctx.fillStyle = '#7ae3c7';
    ctx.beginPath();
    ctx.moveTo(tx + tanX * 14, ty + tanY * 14);
    ctx.lineTo(tx - tanX * 14 + radX * 16, ty - tanY * 14 + radY * 16);
    ctx.lineTo(tx - tanX * 14 - radX * 16, ty - tanY * 14 - radY * 16);
    ctx.closePath();
    ctx.fill();
  }

  // Satin brass outer inlay ring
  ctx.strokeStyle = '#e1b44c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 246, 0, Math.PI * 2);
  ctx.stroke();

  return finalizeTexture(c);
}

function createConveyorBeltTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#252b36';
  ctx.fillRect(0, 0, 256, 256);

  // Ribbed graphite rubber slats
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = '#333b4a';
    ctx.fillRect(x + 3, 0, 22, 256);
    ctx.fillStyle = '#475266';
    ctx.fillRect(x + 3, 0, 5, 256);
    ctx.fillStyle = '#181d26';
    ctx.fillRect(x + 26, 0, 6, 256);
  }

  // Glowing mint forward chevron guide arrows printed on belt
  ctx.fillStyle = 'rgba(122, 227, 199, 0.72)';
  for (const offsetX of [48, 176]) {
    ctx.beginPath();
    ctx.moveTo(offsetX + 34, 128);
    ctx.lineTo(offsetX - 8, 88);
    ctx.lineTo(offsetX - 8, 110);
    ctx.lineTo(offsetX + 12, 128);
    ctx.lineTo(offsetX - 8, 146);
    ctx.lineTo(offsetX - 8, 168);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(c, { wrap: true, repeatX: 1, repeatY: 1 });
}

function createHazardStripesTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 64);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#1f2937';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 24, 64);
    ctx.lineTo(x + 56, 0);
    ctx.lineTo(x + 32, 0);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(c, { wrap: true, repeatX: 1, repeatY: 1 });
}

function createWoodCrateSideTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#bf8040';
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal wooden slats
  for (let y = 0; y < 256; y += 64) {
    const grad = ctx.createLinearGradient(0, y, 0, y + 64);
    grad.addColorStop(0, '#d29452');
    grad.addColorStop(1, '#ab6d30');
    ctx.fillStyle = grad;
    ctx.fillRect(14, y + 4, 228, 56);
    ctx.fillStyle = '#6c3e16';
    ctx.fillRect(14, y + 60, 228, 4);
  }

  // Sturdy side corner battens with brass nail heads
  ctx.fillStyle = '#995f27';
  ctx.fillRect(0, 0, 24, 256);
  ctx.fillRect(232, 0, 24, 256);
  ctx.fillRect(0, 0, 256, 20);
  ctx.fillRect(0, 236, 256, 20);

  ctx.fillStyle = '#e5bc59';
  for (const x of [12, 244]) {
    for (const y of [32, 96, 160, 224]) {
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(c);
}

function createBinPictogramTexture(ingredient: RawIngredient): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);

  // Start with slatted crate wood background
  ctx.fillStyle = '#bf8040';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    ctx.fillStyle = y % 128 === 0 ? '#cd8e4d' : '#b77738';
    ctx.fillRect(16, y + 4, 224, 56);
  }
  ctx.fillStyle = '#965c24';
  ctx.fillRect(0, 0, 22, 256);
  ctx.fillRect(234, 0, 22, 256);
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillRect(0, 238, 256, 18);

  // Cream medallion badge on the front facing the camera (Prompt 01 & 07)
  ctx.fillStyle = '#fff9eb';
  ctx.strokeStyle = '#744519';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(40, 42, 176, 172, 28);
  ctx.fill();
  ctx.stroke();

  const cx = 128;
  const cy = 128;

  switch (ingredient) {
    case 'bun': {
      ctx.fillStyle = '#e59a3a';
      ctx.strokeStyle = '#8b4e0f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy + 16, 56, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f2bd6c';
      ctx.beginPath();
      ctx.roundRect(72, cy + 20, 112, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff9e0';
      for (const [sx, sy] of [
        [-22, -14],
        [0, -24],
        [22, -12],
        [-10, -2],
        [14, 0],
      ]) {
        ctx.beginPath();
        ctx.ellipse(cx + sx, cy + sy, 5, 3, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'lettuce': {
      ctx.fillStyle = '#4eb849';
      ctx.strokeStyle = '#1f6b24';
      ctx.lineWidth = 6;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 24, cy + Math.sin(a) * 22, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#7de06c';
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'tomato': {
      ctx.fillStyle = '#e63946';
      ctx.strokeStyle = '#8f1622';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 52, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glossy highlight
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(cx - 18, cy - 6, 14, 8, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Green calyx star
      ctx.fillStyle = '#2f9e44';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 46);
      ctx.lineTo(cx + 10, cy - 30);
      ctx.lineTo(cx + 28, cy - 34);
      ctx.lineTo(cx + 12, cy - 20);
      ctx.lineTo(cx, cy - 26);
      ctx.lineTo(cx - 12, cy - 20);
      ctx.lineTo(cx - 28, cy - 34);
      ctx.lineTo(cx - 10, cy - 30);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'cheese': {
      ctx.fillStyle = '#f7c948';
      ctx.strokeStyle = '#a66f0c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 52, cy + 36);
      ctx.lineTo(cx + 56, cy + 28);
      ctx.lineTo(cx + 42, cy - 38);
      ctx.lineTo(cx - 46, cy - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0a21c';
      for (const [hx, hy, hr] of [
        [-18, 6, 10],
        [18, -6, 12],
        [8, 18, 7],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + hx, cy + hy, hr, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'raw_patty': {
      ctx.fillStyle = '#d96b75';
      ctx.strokeStyle = '#8b2f3b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 54, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Marbling specks
      ctx.fillStyle = '#f9c5ca';
      for (const [mx, my] of [
        [-22, 0],
        [10, -8],
        [24, 10],
        [-6, 14],
      ]) {
        ctx.beginPath();
        ctx.ellipse(cx + mx, cy + my, 9, 4, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }

  return finalizeTexture(c);
}

function createTomatoSliceTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const cx = 64;
  const cy = 64;

  ctx.fillStyle = '#e63946';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#f25c69';
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();

  // Four juicy seed chambers
  ctx.fillStyle = '#c81e2c';
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24, 16, 10, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c81e2c';
  }

  return finalizeTexture(c);
}

function createWickerTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const [c, ctx] = makeCanvas(256, 256);
  const [b, bctx] = makeCanvas(256, 256);

  ctx.fillStyle = '#995f28';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, 256, 256);

  const cell = 32;
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const horiz = (row + col) % 2 === 0;
      const x = col * cell;
      const y = row * cell;
      const grad = horiz
        ? ctx.createLinearGradient(x, y, x, y + cell)
        : ctx.createLinearGradient(x, y, x + cell, y);
      grad.addColorStop(0, '#a16227');
      grad.addColorStop(0.5, '#d99a54');
      grad.addColorStop(1, '#8c531f');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);

      bctx.fillStyle = horiz ? '#e0e0e0' : '#b8b8b8';
      bctx.fillRect(x + 3, y + 3, cell - 6, cell - 6);
    }
  }

  return [
    finalizeTexture(c, { wrap: true, repeatX: 4, repeatY: 1 }),
    finalizeTexture(b, { srgb: false, wrap: true, repeatX: 4, repeatY: 1 }),
  ];
}

function createLavaFlowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#ff6b00';
  ctx.fillRect(0, 0, 512, 512);

  // Hot yellow core streaks
  for (let i = 0; i < 18; i += 1) {
    const y = (i / 18) * 512;
    ctx.strokeStyle = i % 2 === 0 ? '#ffd166' : '#ff9500';
    ctx.lineWidth = 10 + (i % 5) * 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + 22, 340, y - 22, 512, y);
    ctx.stroke();
  }

  // Dark basalt crust islands floating on lava
  ctx.fillStyle = '#2d1c36';
  for (let i = 0; i < 24; i += 1) {
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    ctx.beginPath();
    ctx.ellipse(x, y, 22 + (i % 3) * 14, 10 + (i % 2) * 8, (i % 5) * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, { wrap: true, repeatX: 4, repeatY: 2 });
}

function createOceanWavesTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  // Symmetric top-to-bottom gradient so wrapT repeats with zero seam
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#14b3b8');
  grad.addColorStop(0.5, '#11a1a8');
  grad.addColorStop(1, '#14b3b8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Evenly tiling 8x8 stylized scalloped wave crests (64px pitch divides 512 cleanly)
  for (let row = 0; row < 8; row += 1) {
    const y = row * 64 + 32;
    ctx.strokeStyle = row % 2 === 0 ? 'rgba(176, 247, 224, 0.36)' : 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    for (let col = 0; col < 8; col += 1) {
      const x = ((col * 64 + (row % 2) * 32) % 512) + 32;
      ctx.beginPath();
      ctx.arc(x, y, 22, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    }
  }

  return finalizeTexture(c, { wrap: true, repeatX: 6, repeatY: 6 });
}

function createDarkHullPlanksTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#5c361e';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 42) {
    ctx.fillStyle = y % 84 === 0 ? '#693f24' : '#54301a';
    ctx.fillRect(0, y + 2, 256, 38);
    ctx.fillStyle = '#361d0e';
    ctx.fillRect(0, y + 40, 256, 3);
    // Brass hull studs
    ctx.fillStyle = '#c89b44';
    for (let x = 24; x < 256; x += 84) {
      ctx.beginPath();
      ctx.arc(x, y + 21, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(c, { wrap: true, repeatX: 3, repeatY: 2 });
}

function createFeltGrassTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#62be54';
  ctx.fillRect(0, 0, 256, 256);

  // Soft felt-like micro fibers & toybox color variation (Prompt 06)
  for (let i = 0; i < 650; i += 1) {
    const x = (i * 73) % 256;
    const y = (i * 139) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 224, 102, 0.28)' : 'rgba(54, 138, 48, 0.22)';
    ctx.fillRect(x, y, 6, 3);
  }

  return finalizeTexture(c, { wrap: true, repeatX: 3, repeatY: 3 });
}

function createSkyGradientTexture(stops: [number, string][]): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  return finalizeTexture(c);
}

function createOverworldRoadTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#e2b56e';
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 90; i += 1) {
    const x = (i * 37) % 128;
    const y = (i * 61) % 128;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,214,0.35)' : 'rgba(166,114,48,0.25)';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c);
}

function createStripedAwningTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? '#1d9a9e' : '#fffdf7';
    ctx.fillRect(x, 0, 32, 128);
  }
  return finalizeTexture(c);
}

export function getProceduralTextures(): ProceduralTexturePack {
  if (cachedPack) {
    return cachedPack;
  }

  const [wickerWeave, wickerBump] = createWickerTextures();

  cachedPack = {
    mapleFloorGrid: createMapleFloorGrid10x10(),
    flagLabels: {
      '1-1': createFlagLabelTexture('1-1'),
      '1-2': createFlagLabelTexture('1-2'),
      '1-5': createFlagLabelTexture('1-5'),
    },
    ivoryMarble: createIvoryMarbleTexture(),
    tealCabinetFront: createTealCabinetTexture(),
    brassSunrise: createBrassSunriseTexture(),
    butcherBlock: createButcherBlockTexture(),
    turntableTop: createTurntableTopTexture(),
    conveyorBelt: createConveyorBeltTexture(),
    hazardStripes: createHazardStripesTexture(),
    woodCrateSide: createWoodCrateSideTexture(),
    binIcons: {
      bun: createBinPictogramTexture('bun'),
      lettuce: createBinPictogramTexture('lettuce'),
      tomato: createBinPictogramTexture('tomato'),
      cheese: createBinPictogramTexture('cheese'),
      raw_patty: createBinPictogramTexture('raw_patty'),
    },
    tomatoSliceTop: createTomatoSliceTexture(),
    wickerWeave,
    wickerBump,
    lavaFlow: createLavaFlowTexture(),
    oceanWaves: createOceanWavesTexture(),
    darkHullPlanks: createDarkHullPlanksTexture(),
    feltGrass: createFeltGrassTexture(),
    sunsetSky: createSkyGradientTexture([
      [0, '#8d84c9'],
      [0.32, '#c89cd4'],
      [0.62, '#f5b89a'],
      [0.85, '#ffd8a8'],
      [1, '#fce7c4'],
    ]),
    sunnySky: createSkyGradientTexture([
      [0, '#2563eb'],
      [0.4, '#38bdf8'],
      [0.78, '#7dd3fc'],
      [1, '#e0f2fe'],
    ]),
    overworldRoad: createOverworldRoadTexture(),
    stripedAwning: createStripedAwningTexture(),
  };

  return cachedPack;
}

export function scrollAnimatedTexture(
  key: 'lavaFlow' | 'oceanWaves' | 'conveyorBelt',
  dx: number,
  dy = 0,
): void {
  if (!cachedPack) return;
  const tex = cachedPack[key];
  tex.offset.x = (tex.offset.x + dx) % 1;
  if (dy !== 0) {
    tex.offset.y = (tex.offset.y + dy) % 1;
  }
}
