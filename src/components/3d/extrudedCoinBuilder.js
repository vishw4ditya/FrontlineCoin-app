import * as THREE from 'three';

export const WEBSITE_METAL_PRESETS = {
  gold: {
    id: 'gold',
    label: 'Gold',
    swatch: '#D8B15B',
    edgeColor: '#DFBA66',
    metalness: 0.95,
    roughness: 0.21,
  },
  'antique-gold': {
    id: 'antique-gold',
    label: 'Antique Gold',
    swatch: '#C89E46',
    edgeColor: '#CE9F45',
    metalness: 0.91,
    roughness: 0.3,
  },
  silver: {
    id: 'silver',
    label: 'Silver',
    swatch: '#C9CFD6',
    edgeColor: '#CFD5DC',
    metalness: 0.95,
    roughness: 0.22,
  },
  'antique-silver': {
    id: 'antique-silver',
    label: 'Antique Silver',
    swatch: '#AEB6C0',
    edgeColor: '#B4BCC6',
    metalness: 0.9,
    roughness: 0.31,
  },
  'dual-tone': {
    id: 'dual-tone',
    label: 'Dual-Tone',
    swatch: 'linear-gradient(135deg, #D8B15B 50%, #B4BCC6 50%)',
    edgeColor: '#DFBA66',
    metalness: 0.92,
    roughness: 0.26,
  },
  'black-nickel': {
    id: 'black-nickel',
    label: 'Black Nickel',
    swatch: '#3B424C',
    edgeColor: '#363D47',
    metalness: 0.89,
    roughness: 0.27,
  },
  bronze: {
    id: 'bronze',
    label: 'Bronze',
    swatch: '#B5794A',
    edgeColor: '#B87B4C',
    metalness: 0.9,
    roughness: 0.32,
  },
};

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function getTargetTextureSize() {
  if (typeof window !== 'undefined') {
    const mobileOrLowCore =
      window.innerWidth < 768 ||
      (typeof navigator !== 'undefined' && navigator.hardwareConcurrency <= 4);
    if (mobileOrLowCore) return 512;
  }
  return 1024;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load coin texture: ${src}`));
    img.src = src;
  });
}

const cachedEdgeMaps = {};
export function getBrushedEdgeMaps(edgeStyle = 'reeded') {
  if (cachedEdgeMaps[edgeStyle]) return cachedEdgeMaps[edgeStyle];

  const size = 256;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');
  const rData = rCtx.createImageData(size, size);

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d');
  const nData = nCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const micro = (((x * 43 + y * 19) % 23) / 23 - 0.5) * 0.08;

      let groove = 0;
      let gx = 0;
      if (edgeStyle === 'rope') {
        const phase = ((x + y) / size) * Math.PI * 2 * 14;
        groove = Math.sin(phase) * 0.24;
        gx = Math.cos(phase) * 0.22;
      } else if (edgeStyle === 'diamond') {
        const p1 = Math.sin(((x + y) / size) * Math.PI * 2 * 12);
        const p2 = Math.sin(((x - y) / size) * Math.PI * 2 * 12);
        groove = (p1 + p2) * 0.14;
        gx = (p1 - p2) * 0.14;
      } else if (edgeStyle === 'smooth') {
        groove = Math.sin((y / size) * Math.PI * 2 * 6) * 0.03;
      } else {
        groove = Math.sin((y / size) * Math.PI * 2 * 18) * 0.16;
      }

      const roughByte = clamp(Math.round((0.3 + micro + Math.abs(groove) * 0.18) * 255), 42, 145);
      rData.data[idx] = roughByte;
      rData.data[idx + 1] = roughByte;
      rData.data[idx + 2] = roughByte;
      rData.data[idx + 3] = 255;

      const nx = clamp(micro * 0.6 + gx, -0.45, 0.45);
      const ny = clamp(-groove * 0.45, -0.45, 0.45);
      const nz = Math.sqrt(Math.max(0.15, 1 - nx * nx - ny * ny));
      nData.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      nData.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nData.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nData.data[idx + 3] = 255;
    }
  }

  rCtx.putImageData(rData, 0, 0);
  nCtx.putImageData(nData, 0, 0);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(3, 3);

  cachedEdgeMaps[edgeStyle] = { roughnessMap, normalMap };
  return cachedEdgeMaps[edgeStyle];
}

export function createDefaultCircleOutline(segments = 96) {
  const points = [];
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    points.push([Math.cos(angle), Math.sin(angle)]);
  }
  return { points };
}

function buildCoinShape(outline, scale = 1.55) {
  const rawPoints = Array.isArray(outline) ? outline : outline?.points;
  const pts =
    rawPoints && rawPoints.length >= 3
      ? rawPoints
      : createDefaultCircleOutline().points;

  const vectors = pts.map(([x, y]) => new THREE.Vector2(x * scale, y * scale));
  if (THREE.ShapeUtils.isClockWise(vectors)) {
    vectors.reverse();
  }

  const shape = new THREE.Shape();
  shape.moveTo(vectors[0].x, vectors[0].y);
  for (let i = 1; i < vectors.length; i++) {
    shape.lineTo(vectors[i].x, vectors[i].y);
  }
  shape.closePath();
  return shape;
}

function buildFaceGeometry(shape, scale, flipBack = false) {
  const geom = new THREE.ShapeGeometry(shape, 48);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = flipBack ? 0.5 - x / (scale * 2) : 0.5 + x / (scale * 2);
    const v = 0.5 + y / (scale * 2);
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;

  if (flipBack && geom.index) {
    const arr = geom.index.array;
    for (let i = 0; i < arr.length; i += 3) {
      const tmp = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = tmp;
    }
    geom.index.needsUpdate = true;
  }

  geom.computeVertexNormals();
  return geom;
}

function synthesizeFacePBRMaps(img, mapping, preset, texSize = null) {
  const size = texSize || getTargetTextureSize();

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');
  aCtx.clearRect(0, 0, size, size);

  if (mapping && mapping.size > 0) {
    aCtx.drawImage(img, mapping.x, mapping.y, mapping.size, mapping.size, 0, 0, size, size);
  } else {
    aCtx.drawImage(img, 0, 0, size, size);
  }

  const pixels = aCtx.getImageData(0, 0, size, size).data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');
  const rImg = rCtx.createImageData(size, size);

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = size;
  metalCanvas.height = size;
  const mCtx = metalCanvas.getContext('2d');
  const mImg = mCtx.createImageData(size, size);

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d');
  const nImg = nCtx.createImageData(size, size);

  const height = new Float32Array(size * size);
  const smoothed = new Float32Array(size * size);

  for (let i = 0; i < size * size; i++) {
    const p = i * 4;
    const r = pixels[p];
    const g = pixels[p + 1];
    const b = pixels[p + 2];

    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const maxC = Math.max(r, g, b);
    const sat = maxC > 0 ? (maxC - Math.min(r, g, b)) / maxC : 0;
    const isEnamel = sat > 0.36 && lum < 0.72;
    const isRecessed = lum < 0.23 && !isEnamel;

    let h;
    let rough;
    let metal;
    if (isEnamel) {
      h = 0.14 + lum * 0.12;
      rough = 0.16;
      metal = 0.08;
    } else if (isRecessed) {
      h = 0.2 + lum * 0.32;
      rough = 0.54;
      metal = 0.38;
    } else {
      h = 0.3 + Math.pow(lum, 0.85) * 0.66;
      rough = clamp(preset.roughness + 0.18 - lum * 0.26, 0.16, 0.48);
      metal = clamp(0.56 + lum * 0.34, 0.44, 0.9);
    }

    height[i] = h;
    const rVal = Math.round(rough * 255);
    rImg.data[p] = rVal;
    rImg.data[p + 1] = rVal;
    rImg.data[p + 2] = rVal;
    rImg.data[p + 3] = 255;

    const mVal = Math.round(metal * 255);
    mImg.data[p] = mVal;
    mImg.data[p + 1] = mVal;
    mImg.data[p + 2] = mVal;
    mImg.data[p + 3] = 255;
  }

  for (let y = 0; y < size; y++) {
    const y0 = y > 0 ? y - 1 : 0;
    const y1 = y < size - 1 ? y + 1 : size - 1;
    for (let x = 0; x < size; x++) {
      const x0 = x > 0 ? x - 1 : 0;
      const x1 = x < size - 1 ? x + 1 : size - 1;
      const idx = y * size + x;
      smoothed[idx] =
        (height[y0 * size + x0] +
          2 * height[y0 * size + x] +
          height[y0 * size + x1] +
          2 * height[y * size + x0] +
          4 * height[idx] +
          2 * height[y * size + x1] +
          height[y1 * size + x0] +
          2 * height[y1 * size + x] +
          height[y1 * size + x1]) /
        16;
    }
  }

  for (let y = 0; y < size; y++) {
    const y0 = y > 0 ? y - 1 : 0;
    const y1 = y < size - 1 ? y + 1 : size - 1;
    for (let x = 0; x < size; x++) {
      const x0 = x > 0 ? x - 1 : 0;
      const x1 = x < size - 1 ? x + 1 : size - 1;
      const tl = smoothed[y0 * size + x0];
      const tc = smoothed[y0 * size + x];
      const tr = smoothed[y0 * size + x1];
      const ml = smoothed[y * size + x0];
      const mr = smoothed[y * size + x1];
      const bl = smoothed[y1 * size + x0];
      const bc = smoothed[y1 * size + x];
      const br = smoothed[y1 * size + x1];

      const dx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * 2;
      const dy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * 2;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const p = (y * size + x) * 4;
      nImg.data[p] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      nImg.data[p + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      nImg.data[p + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      nImg.data[p + 3] = 255;
    }
  }

  rCtx.putImageData(rImg, 0, 0);
  mCtx.putImageData(mImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.anisotropy = 8;

  return {
    albedoMap,
    normalMap,
    roughnessMap: new THREE.CanvasTexture(roughCanvas),
    metalnessMap: new THREE.CanvasTexture(metalCanvas),
  };
}

function createReversePlaceholderCanvas(preset) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx - 70, cy - 70, 24, cx, cy, 260);
  grad.addColorStop(0, preset.edgeColor);
  grad.addColorStop(0.65, '#3E4652');
  grad.addColorStop(1, '#1A2029');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = preset.edgeColor;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.arc(cx, cy, 186, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '700 24px "Montserrat", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('REVERSE ARTWORK', cx, cy - 18);
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillStyle = 'rgba(232,200,122,0.85)';
  ctx.fillText('NOT PROVIDED FOR THIS COIN', cx, cy + 16);

  return canvas;
}

export async function buildExtrudedWebsiteCoin({
  frontImage,
  backImage,
  outline,
  thickness = 0.21,
  presetId = 'antique-gold',
  edgeStyle = 'reeded',
  scale = 1.6,
  bevelThickness = 0.024,
  bevelSize = 0.022,
}) {
  const preset = WEBSITE_METAL_PRESETS[presetId] || WEBSITE_METAL_PRESETS['antique-gold'];
  const coreDepth = Math.max(0.05, thickness - bevelThickness * 2);
  const faceOffsetZ = coreDepth / 2 + bevelThickness + 0.0012;

  const frontMapping = !Array.isArray(outline) ? outline?.frontMapping || null : null;
  const backMapping = !Array.isArray(outline) ? outline?.backMapping || null : null;

  const [frontImg, backImg] = await Promise.all([
    loadImage(frontImage),
    backImage ? loadImage(backImage).catch(() => null) : Promise.resolve(null),
  ]);

  const shape = buildCoinShape(outline, scale);
  const root = new THREE.Group();
  const disposables = [];
  const edgeMaps = getBrushedEdgeMaps(edgeStyle);

  // 1. Extruded Metallic Body + Beveled Rim
  const bodyGeom = new THREE.ExtrudeGeometry(shape, {
    depth: coreDepth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 64,
  });
  bodyGeom.translate(0, 0, -coreDepth / 2);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(preset.edgeColor),
    metalness: preset.metalness,
    roughness: preset.roughness,
    roughnessMap: edgeMaps.roughnessMap,
    normalMap: edgeMaps.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    envMapIntensity: 1.45,
  });

  const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);
  disposables.push(bodyGeom, bodyMat);

  // 2. Front Die-Struck Face
  const frontMaps = synthesizeFacePBRMaps(frontImg, frontMapping, preset);
  disposables.push(
    frontMaps.albedoMap,
    frontMaps.normalMap,
    frontMaps.roughnessMap,
    frontMaps.metalnessMap
  );

  const frontGeom = buildFaceGeometry(shape, scale, false);
  const frontMat = new THREE.MeshStandardMaterial({
    map: frontMaps.albedoMap,
    normalMap: frontMaps.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: frontMaps.roughnessMap,
    metalnessMap: frontMaps.metalnessMap,
    metalness: 1,
    roughness: 1,
    envMapIntensity: 1.35,
  });

  const frontMesh = new THREE.Mesh(frontGeom, frontMat);
  frontMesh.position.z = faceOffsetZ;
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  root.add(frontMesh);
  disposables.push(frontGeom, frontMat);

  // 3. Reverse Face (actual reverse artwork OR clearly identified metallic blank placeholder)
  const backSource = backImg || createReversePlaceholderCanvas(preset);
  const backMaps = synthesizeFacePBRMaps(backSource, backImg ? backMapping : null, preset, backImg ? null : 512);
  disposables.push(
    backMaps.albedoMap,
    backMaps.normalMap,
    backMaps.roughnessMap,
    backMaps.metalnessMap
  );

  const backGeom = buildFaceGeometry(shape, scale, true);
  const backMat = new THREE.MeshStandardMaterial({
    map: backMaps.albedoMap,
    normalMap: backMaps.normalMap,
    normalScale: new THREE.Vector2(backImg ? 1.1 : 0.45, backImg ? 1.1 : 0.45),
    roughnessMap: backMaps.roughnessMap,
    metalnessMap: backMaps.metalnessMap,
    metalness: 1,
    roughness: 1,
    envMapIntensity: 1.35,
  });

  const backMesh = new THREE.Mesh(backGeom, backMat);
  backMesh.position.z = -faceOffsetZ;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  root.add(backMesh);
  disposables.push(backGeom, backMat);

  return {
    root,
    hasBackArtwork: Boolean(backImg),
    dispose: () => {
      disposables.forEach((item) => item?.dispose?.());
    },
  };
}
