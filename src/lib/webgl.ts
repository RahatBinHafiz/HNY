import * as THREE from 'three';

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function hasWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

// Schedule next frame safely on software WebGL via GPU fence + 80ms pause
export function scheduleSoftwareFrame(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  onTimerId: (id: number) => void
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (gl && typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        onTimerId(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        onTimerId(window.setTimeout(cb, 80));
      }
    };
    onTimerId(window.setTimeout(poll, 5));
  } else {
    onTimerId(window.setTimeout(cb, 90));
  }
}

export function createRadialGlowTexture(
  innerColor = 'rgba(255, 246, 220, 1)',
  midColor = 'rgba(230, 194, 122, 0.45)',
  outerColor = 'rgba(230, 194, 122, 0)'
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.28, midColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createMoonSurfaceTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#f4efe4');
    grad.addColorStop(0.5, '#ddd3c0');
    grad.addColorStop(1, '#bfb39e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle lunar maria patches
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 28 + Math.random() * 88;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, 'rgba(90, 86, 80, 0.24)');
      g.addColorStop(1, 'rgba(90, 86, 80, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine craters with rim lighting
    for (let i = 0; i < 110; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 2 + Math.random() * 14;
      ctx.fillStyle = `rgba(76, 72, 66, ${0.12 + Math.random() * 0.16})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 252, 240, 0.16)';
      ctx.lineWidth = Math.max(1, r * 0.12);
      ctx.beginPath();
      ctx.arc(x - r * 0.12, y - r * 0.12, r * 0.92, 0.2, Math.PI * 1.1);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createLanternPaperTexture(
  baseHex = '#f7d894',
  accentHex = '#d49a4c'
): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c88b45');
    grad.addColorStop(0.28, accentHex);
    grad.addColorStop(0.68, baseHex);
    grad.addColorStop(1, '#fff3cf');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle vertical paper ribs
    ctx.strokeStyle = 'rgba(110, 68, 22, 0.26)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Horizontal decorative gold filigree band
    ctx.strokeStyle = 'rgba(255, 242, 198, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.34);
    ctx.lineTo(w, h * 0.34);
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w, h * 0.72);
    ctx.stroke();

    // Subtle paper fiber grain
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(120, 74, 24, ${Math.random() * 0.08})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createMemoryPaneTexture(
  monthShort: string,
  dateLabel: string,
  title: string,
  accentHex: string,
  moonCaption: string,
  chapterNum: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep sapphire-obsidian glass gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0d152b');
    bg.addColorStop(0.55, '#070b17');
    bg.addColorStop(1, '#04060c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial moon glow at upper center
    const glow = ctx.createRadialGradient(w * 0.5, 225, 16, w * 0.5, 225, 230);
    glow.addColorStop(0, `${accentHex}44`);
    glow.addColorStop(0.5, `${accentHex}14`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Tiny stardust speckles
    for (let i = 0; i < 65; i++) {
      const sx = 32 + Math.random() * (w - 64);
      const sy = 32 + Math.random() * 340;
      const sr = Math.random() * 1.6;
      ctx.fillStyle = `rgba(245, 236, 214, ${0.2 + Math.random() * 0.6})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Diagonal glass reflection sheen
    const sheen = ctx.createLinearGradient(0, 0, w * 0.9, h * 0.65);
    sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
    sheen.addColorStop(0.35, 'rgba(255,255,255,0.01)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Hairline inner editorial border
    ctx.strokeStyle = `${accentHex}66`;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Chapter index & month
    ctx.fillStyle = accentHex;
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `CHAPTER ${String(chapterNum).padStart(2, '0')} · ${monthShort.toUpperCase()}`,
      w / 2,
      82
    );

    // Procedural moon phase graphic
    const mx = w / 2;
    const my = 225;
    const mr = 74;

    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fillStyle = '#141a2b';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `${accentHex}66`;
    ctx.stroke();

    // Lit crescent / gibbous shape based on chapter progression
    const phaseFrac = (chapterNum - 1) / 9; // 0..1
    ctx.beginPath();
    ctx.arc(mx, my, mr - 2, -Math.PI / 2, Math.PI / 2);
    const offset = Math.cos(phaseFrac * Math.PI) * (mr - 2);
    ctx.ellipse(
      mx,
      my,
      Math.max(2, Math.abs(offset)),
      mr - 2,
      0,
      Math.PI / 2,
      -Math.PI / 2,
      offset < 0
    );
    ctx.closePath();
    const moonGrad = ctx.createRadialGradient(mx + 22, my - 18, 6, mx, my, mr);
    moonGrad.addColorStop(0, '#fff5dc');
    moonGrad.addColorStop(0.65, accentHex);
    moonGrad.addColorStop(1, '#9c7d48');
    ctx.fillStyle = moonGrad;
    ctx.fill();
    ctx.restore();

    // Moon caption
    ctx.fillStyle = 'rgba(230, 235, 245, 0.72)';
    ctx.font = 'italic 26px "Cormorant Garamond", serif';
    ctx.fillText(moonCaption, w / 2, 342);

    // Hairline divider
    const lineGrad = ctx.createLinearGradient(w * 0.2, 382, w * 0.8, 382);
    lineGrad.addColorStop(0, 'rgba(230,194,122,0)');
    lineGrad.addColorStop(0.5, `${accentHex}aa`);
    lineGrad.addColorStop(1, 'rgba(230,194,122,0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, 382);
    ctx.lineTo(w * 0.8, 382);
    ctx.stroke();

    // Title wrapped across 2 lines if needed
    ctx.fillStyle = '#F6F1E5';
    ctx.font = '500 38px "Playfair Display", Georgia, serif';
    const words = title.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > w - 96 && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    lines.slice(0, 3).forEach((ln, idx) => {
      ctx.fillText(ln, w / 2, 456 + idx * 48);
    });

    // Date footer
    ctx.fillStyle = accentHex;
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText(dateLabel, w / 2, h - 68);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildHeartPoints(count: number, scale = 1): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    pts.push({ x: (x / 16) * scale, y: (y / 16) * scale });
  }
  return pts;
}

export function buildTextPoints(text: string, scale = 1): Array<{ x: number; y: number }> {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 126px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const pts: Array<{ x: number; y: number }> = [];
  const step = 6;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const alpha = img[(y * canvas.width + x) * 4];
      if (alpha > 140) {
        pts.push({
          x: ((x - canvas.width / 2) / 140) * scale,
          y: (-(y - canvas.height / 2) / 140) * scale
        });
      }
    }
  }
  return pts;
}

// Assemble a composite 3D sky lantern group (paper body + top rim + bamboo ring + ember core + halo)
export function createCompositeLantern(
  paperTex: THREE.CanvasTexture,
  glowTex: THREE.CanvasTexture,
  scale = 1,
  tintHex = '#f5d693'
): THREE.Group {
  const group = new THREE.Group();

  // Lathe profile for organic tapered paper sky lantern
  const points = [
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.28, 0.14),
    new THREE.Vector2(0.36, 0.42),
    new THREE.Vector2(0.34, 0.68),
    new THREE.Vector2(0.22, 0.86),
    new THREE.Vector2(0.08, 0.92)
  ];
  const shadeGeo = new THREE.LatheGeometry(points, 18);
  const shadeMat = new THREE.MeshStandardMaterial({
    map: paperTex,
    color: new THREE.Color(tintHex),
    emissive: new THREE.Color('#f0ad4e'),
    emissiveIntensity: 1.05,
    roughness: 0.72,
    metalness: 0.02,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide
  });
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.y = 0;
  group.add(shade);

  // Dark bamboo lower ring rim (contrasting matte roughness)
  const rimGeo = new THREE.TorusGeometry(0.185, 0.018, 8, 20);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a1c,
    roughness: 0.92,
    metalness: 0.05
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.01;
  group.add(rim);

  // Cross-wire flame cradle
  const barGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.35, 6);
  const barMat = new THREE.MeshStandardMaterial({
    color: 0x6b5134,
    roughness: 0.6,
    metalness: 0.45
  });
  const bar1 = new THREE.Mesh(barGeo, barMat);
  bar1.rotation.z = Math.PI / 2;
  bar1.position.y = 0.02;
  group.add(bar1);
  const bar2 = new THREE.Mesh(barGeo, barMat);
  bar2.rotation.x = Math.PI / 2;
  bar2.position.y = 0.02;
  group.add(bar2);

  // Inner glowing ember core
  const emberGeo = new THREE.SphereGeometry(0.065, 10, 10);
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });
  const ember = new THREE.Mesh(emberGeo, emberMat);
  ember.position.y = 0.08;
  group.add(ember);

  // Subtle gold crown ring
  const topRingGeo = new THREE.TorusGeometry(0.085, 0.012, 8, 16);
  const topRingMat = new THREE.MeshStandardMaterial({
    color: 0xe6c27a,
    roughness: 0.3,
    metalness: 0.85
  });
  const topRing = new THREE.Mesh(topRingGeo, topRingMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 0.91;
  group.add(topRing);

  // Soft additive halo sprite
  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: new THREE.Color(tintHex),
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const halo = new THREE.Sprite(haloMat);
  halo.position.y = 0.38;
  halo.scale.set(1.9, 1.9, 1);
  group.add(halo);

  group.scale.setScalar(scale);
  return group;
}

export function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      const list = Array.isArray(mat) ? mat : [mat];
      list.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial & { map?: THREE.Texture };
        if (std.map) std.map.dispose();
        if (std.emissiveMap) std.emissiveMap.dispose();
        m.dispose();
      });
    }
  });
}
