import * as THREE from 'three';

export const METAL_PRESETS = {
  'antique-gold': {
    label: 'Antique Gold',
    color: '#D4A84F',
    rimColor: '#B88933',
    metalness: 0.92,
    roughness: 0.24,
    swatch: 'linear-gradient(135deg, #F3DC9F, #C49A4A, #7E5B1E)',
  },
  'antique-silver': {
    label: 'Antique Silver',
    color: '#CFD5DC',
    rimColor: '#9AA3AE',
    metalness: 0.93,
    roughness: 0.22,
    swatch: 'linear-gradient(135deg, #F2F5F8, #BAC3CE, #697380)',
  },
  'dual-tone': {
    label: 'Dual-Tone Gold & Silver',
    color: '#DFBE72',
    rimColor: '#C5CCD4',
    metalness: 0.92,
    roughness: 0.2,
    swatch: 'linear-gradient(135deg, #F0D28C 0%, #C49A4A 48%, #CFD5DC 52%, #7D8793 100%)',
  },
  'black-nickel': {
    label: 'Black Nickel',
    color: '#3B424C',
    rimColor: '#232830',
    metalness: 0.88,
    roughness: 0.28,
    swatch: 'linear-gradient(135deg, #656E7C, #2A3039, #12151A)',
  },
  'antique-copper': {
    label: 'Antique Bronze',
    color: '#C57B50',
    rimColor: '#8E4E2B',
    metalness: 0.9,
    roughness: 0.27,
    swatch: 'linear-gradient(135deg, #E8A67D, #B56A3F, #6D381B)',
  },
};

export function createEdgeBumpTexture(edgeStyle = 'reeded') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (edgeStyle === 'smooth') {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  if (edgeStyle === 'rope') {
    for (let x = -64; x < canvas.width + 64; x += 16) {
      const grad = ctx.createLinearGradient(x, 0, x + 16, canvas.height);
      grad.addColorStop(0, '#303030');
      grad.addColorStop(0.5, '#f2f2f2');
      grad.addColorStop(1, '#303030');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 10, 0);
      ctx.lineTo(x + 26, canvas.height);
      ctx.lineTo(x + 16, canvas.height);
      ctx.closePath();
      ctx.fill();
    }
  } else if (edgeStyle === 'diamond') {
    for (let x = -64; x < canvas.width + 64; x += 18) {
      ctx.strokeStyle = '#e8e8e8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 24, canvas.height);
      ctx.moveTo(x + 24, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
  } else {
    // Classic reeded coin grooves
    for (let x = 0; x < canvas.width; x += 8) {
      ctx.fillStyle = '#efefef';
      ctx.fillRect(x, 0, 4, canvas.height);
      ctx.fillStyle = '#2c2c2c';
      ctx.fillRect(x + 4, 0, 4, canvas.height);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(8, 1);
  return texture;
}

function drawCurvedText(ctx, text, centerX, centerY, radius, startAngle, isBottom = false) {
  if (!text) return;
  const upper = text.toUpperCase().slice(0, 26);
  ctx.save();
  ctx.font = '700 26px "Montserrat", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const step = Math.min(0.14, 2.3 / Math.max(upper.length, 1));
  const totalAngle = step * (upper.length - 1);

  for (let i = 0; i < upper.length; i++) {
    const angle = isBottom
      ? startAngle + totalAngle / 2 - i * step
      : startAngle - totalAngle / 2 + i * step;
    ctx.save();
    ctx.translate(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
    ctx.rotate(isBottom ? angle - Math.PI / 2 : angle + Math.PI / 2);
    ctx.fillText(upper[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

function drawEmblemVector(ctx, artworkId, cx, cy, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';

  if (artworkId === 'shield' || artworkId === 'badge') {
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.lineTo(62, -54);
    ctx.quadraticCurveTo(64, 28, 0, 82);
    ctx.quadraticCurveTo(-64, 28, -62, -54);
    ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 0.18;
    ctx.fill();
    ctx.globalAlpha = 1;
    // Star inside
    drawStar(ctx, 0, -4, 5, 28, 12);
  } else if (artworkId === 'eagle') {
    // Stylized heraldic wings + shield crest
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(-82, -52);
    ctx.lineTo(-68, -14);
    ctx.lineTo(-84, 2);
    ctx.lineTo(-42, 18);
    ctx.lineTo(0, 62);
    ctx.lineTo(42, 18);
    ctx.lineTo(84, 2);
    ctx.lineTo(68, -14);
    ctx.lineTo(82, -52);
    ctx.closePath();
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
    drawStar(ctx, 0, -42, 5, 18, 8);
  } else if (artworkId === 'maltese') {
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(-28, -74);
      ctx.lineTo(0, -56);
      ctx.lineTo(28, -74);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 0.22;
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();
  } else if (artworkId === 'flag') {
    ctx.strokeRect(-68, -42, 136, 84);
    for (let y = -28; y <= 28; y += 14) {
      ctx.beginPath();
      ctx.moveTo(-68, y);
      ctx.lineTo(68, y);
      ctx.stroke();
    }
    ctx.fillRect(-68, -42, 56, 42);
  } else {
    // Classic 5-point honor star & laurel ring
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    drawStar(ctx, 0, 0, 5, 44, 18);
  }

  ctx.restore();
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
}

export function createCustomCoinTextures({
  plating = 'antique-gold',
  finish = 'antique',
  enamelColor = '#101C2B',
  topText = 'FRONTLINE COINS USA',
  bottomText = 'HONOR • SERVICE • PRIDE',
  artwork = 'shield',
  uploadedImage = null,
  side = 'front',
}) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const preset = METAL_PRESETS[plating] || METAL_PRESETS['antique-gold'];
  const cx = size / 2;
  const cy = size / 2;

  // Base metallic radial sheen
  const bgGrad = ctx.createRadialGradient(cx - 80, cy - 80, 20, cx, cy, 256);
  if (finish === 'polished') {
    bgGrad.addColorStop(0, '#FFFFFF');
    bgGrad.addColorStop(0.35, preset.color);
    bgGrad.addColorStop(1, preset.rimColor);
  } else {
    bgGrad.addColorStop(0, preset.color);
    bgGrad.addColorStop(0.7, preset.rimColor);
    bgGrad.addColorStop(1, '#1E232A');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, size, size);

  // Outer raised rim
  ctx.strokeStyle = preset.color;
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(cx, cy, 236, 0, Math.PI * 2);
  ctx.stroke();

  bCtx.strokeStyle = '#ffffff';
  bCtx.lineWidth = 24;
  bCtx.beginPath();
  bCtx.arc(cx, cy, 236, 0, Math.PI * 2);
  bCtx.stroke();

  // Enamel banner ring
  ctx.strokeStyle = enamelColor;
  ctx.lineWidth = 48;
  ctx.beginPath();
  ctx.arc(cx, cy, 194, 0, Math.PI * 2);
  ctx.stroke();

  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 48;
  bCtx.beginPath();
  bCtx.arc(cx, cy, 194, 0, Math.PI * 2);
  bCtx.stroke();

  // Inner metallic divider ring
  ctx.strokeStyle = preset.color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 166, 0, Math.PI * 2);
  ctx.stroke();

  bCtx.strokeStyle = '#eeeeee';
  bCtx.lineWidth = 6;
  bCtx.beginPath();
  bCtx.arc(cx, cy, 166, 0, Math.PI * 2);
  bCtx.stroke();

  // Inner dark recessed field
  ctx.fillStyle = finish === 'polished' ? '#162336' : '#101C2B';
  ctx.beginPath();
  ctx.arc(cx, cy, 162, 0, Math.PI * 2);
  ctx.fill();

  // Text in gold/silver on enamel ring
  ctx.fillStyle = preset.color;
  bCtx.fillStyle = '#ffffff';
  const mainLabel = side === 'front' ? topText : 'CUSTOM MINTED EDITION';
  const subLabel = side === 'front' ? bottomText : 'EST. FRONTLINE COINS USA';
  drawCurvedText(ctx, mainLabel, cx, cy, 194, -Math.PI / 2, false);
  drawCurvedText(bCtx, mainLabel, cx, cy, 194, -Math.PI / 2, false);
  drawCurvedText(ctx, subLabel, cx, cy, 194, Math.PI / 2, true);
  drawCurvedText(bCtx, subLabel, cx, cy, 194, Math.PI / 2, true);

  // Center artwork or uploaded image
  if (uploadedImage && side === 'front') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 134, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(uploadedImage, cx - 134, cy - 134, 268, 268);
    ctx.restore();
  } else {
    const centerIcon = side === 'front' ? artwork : 'star';
    drawEmblemVector(ctx, centerIcon, cx, cy, preset.color);
    drawEmblemVector(bCtx, centerIcon, cx, cy, '#ffffff');
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}
