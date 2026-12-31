import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../lib/audio';
import {
  buildHeartPoints,
  buildTextPoints,
  createCompositeLantern,
  createLanternPaperTexture,
  createMoonSurfaceTexture,
  createRadialGlowTexture,
  detectSoftwareWebGL,
  disposeObjectTree,
  hasWebGLSupport,
  scheduleSoftwareFrame
} from '../lib/webgl';

export interface HeroSceneHandle {
  triggerFinale: () => void;
  launchHeartBurst: () => void;
  launchAtNormalized: (nx: number, ny: number) => void;
}

interface HeroMidnightSceneProps {
  calmMode: boolean;
  celebrationBoost: boolean;
  className?: string;
}

interface Rocket {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  targetY: number;
  color: THREE.Color;
  shape: 'sphere' | 'ring' | 'willow' | 'heart' | 'text2027';
  alive: boolean;
}

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
  drag: number;
  gravity: number;
  twinkle: number;
  alive: boolean;
}

const MAX_SPARKS = 2600;
const PALETTE = [
  new THREE.Color('#f9e3ad'), // warm champagne
  new THREE.Color('#e6c27a'), // smoked gold
  new THREE.Color('#d9a7a0'), // winter rose gold
  new THREE.Color('#e6ebf5'), // moonlight frost
  new THREE.Color('#f5c987')  // candlelight amber
];

export const HeroMidnightScene = forwardRef<HeroSceneHandle, HeroMidnightSceneProps>(
  function HeroMidnightScene({ calmMode, celebrationBoost, className = '' }, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [webglOk, setWebglOk] = useState(true);
    const calmRef = useRef(calmMode);
    const boostRef = useRef(celebrationBoost);

    calmRef.current = calmMode;
    boostRef.current = celebrationBoost;

    const actionsRef = useRef<{
      spawnRocket: (
        x?: number,
        targetY?: number,
        shape?: Rocket['shape'],
        customColor?: THREE.Color
      ) => void;
      spawnShapeBurst: (
        x: number,
        y: number,
        z: number,
        shape: 'heart' | 'text2027' | 'sphere',
        color?: THREE.Color
      ) => void;
      triggerFinale: () => void;
    }>({
      spawnRocket: () => {},
      spawnShapeBurst: () => {},
      triggerFinale: () => {}
    });

    useImperativeHandle(ref, () => ({
      triggerFinale: () => {
        actionsRef.current.triggerFinale();
      },
      launchHeartBurst: () => {
        actionsRef.current.spawnShapeBurst(-3.6, 5.4, -12, 'heart', new THREE.Color('#d9a7a0'));
        actionsRef.current.spawnShapeBurst(3.6, 5.4, -12, 'heart', new THREE.Color('#f5d693'));
        soundEngine.playFireworkBurst(0.95);
      },
      launchAtNormalized: (nx: number, ny: number) => {
        const x = (nx - 0.5) * 24;
        const targetY = 1.6 + (1 - ny) * 9.0;
        const shapes: Rocket['shape'][] = ['sphere', 'ring', 'willow'];
        const chosen = shapes[Math.floor(Math.random() * shapes.length)];
        actionsRef.current.spawnRocket(x, targetY, chosen);
      }
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      if (!hasWebGLSupport()) {
        setWebglOk(false);
        return;
      }

      const isSoftwareGl = detectSoftwareWebGL();
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#05070E');
      scene.fog = new THREE.FogExp2('#070b18', 0.016);

      const camera = new THREE.PerspectiveCamera(48, width / height, 0.5, 160);
      camera.position.set(0, 2.2, 22);

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false
        });
      } catch {
        setWebglOk(false);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = false;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Studio environment reflections for metallic accents & water sheen
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      // Lighting rig (warm moonlight + cool deep night fill)
      const hemi = new THREE.HemisphereLight('#2c3e6b', '#0a0e19', 0.8);
      scene.add(hemi);

      const moonLight = new THREE.DirectionalLight('#f8ecd1', 1.35);
      moonLight.position.set(-14, 18, -12);
      scene.add(moonLight);

      const rimLight = new THREE.DirectionalLight('#d9a7a0', 0.45);
      rimLight.position.set(16, 6, 12);
      scene.add(rimLight);

      // Shared procedural textures
      const glowTex = createRadialGlowTexture();
      const sparkTex = createRadialGlowTexture(
        'rgba(255,255,255,1)',
        'rgba(255,232,185,0.65)',
        'rgba(255,198,110,0)'
      );
      const moonTex = createMoonSurfaceTexture();
      const lanternTex = createLanternPaperTexture();

      // --- 1. Crescent Moon & Lunar Halo ---
      const moonGroup = new THREE.Group();
      moonGroup.position.set(8.5, 9.6, -26);

      const moonGeo = new THREE.SphereGeometry(2.6, 36, 36);
      const moonMat = new THREE.MeshStandardMaterial({
        map: moonTex,
        emissive: new THREE.Color('#f0dfb7'),
        emissiveMap: moonTex,
        emissiveIntensity: 0.72,
        roughness: 0.9,
        metalness: 0.0
      });
      const moonMesh = new THREE.Mesh(moonGeo, moonMat);
      moonGroup.add(moonMesh);

      // Offset dark eclipse sphere to sculpt a crisp crescent moon
      const shadowGeo = new THREE.SphereGeometry(2.58, 32, 32);
      const shadowMat = new THREE.MeshBasicMaterial({ color: '#05070e' });
      const shadowSphere = new THREE.Mesh(shadowGeo, shadowMat);
      shadowSphere.position.set(-0.95, 0.52, 0.65);
      moonGroup.add(shadowSphere);

      const moonHaloMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: new THREE.Color('#f5dfaf'),
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const moonHalo = new THREE.Sprite(moonHaloMat);
      moonHalo.scale.set(16, 16, 1);
      moonHalo.position.set(0.25, -0.1, -0.8);
      moonGroup.add(moonHalo);

      scene.add(moonGroup);

      // --- 2. Starfield & Gentle Winter Stardust ---
      const starCount = 950;
      const starPos = new Float32Array(starCount * 3);
      const starCols = new Float32Array(starCount * 3);
      const _tmpColor = new THREE.Color();
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const r = 28 + Math.random() * 68;
        starPos[i * 3] = Math.cos(theta) * r * 1.15;
        starPos[i * 3 + 1] = Math.random() * 34 - 1.5;
        starPos[i * 3 + 2] = -Math.abs(Math.sin(theta) * r) - 10;

        const tint = Math.random();
        if (tint < 0.6) _tmpColor.set('#e6ebf5');
        else if (tint < 0.85) _tmpColor.set('#f5d693');
        else _tmpColor.set('#d9a7a0');
        const bright = 0.55 + Math.random() * 0.45;
        starCols[i * 3] = _tmpColor.r * bright;
        starCols[i * 3 + 1] = _tmpColor.g * bright;
        starCols[i * 3 + 2] = _tmpColor.b * bright;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(starCols, 3));
      const starMat = new THREE.PointsMaterial({
        size: 0.34,
        map: sparkTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);

      // Soft drifting foreground stardust / winter snow
      const snowCount = 260;
      const snowPos = new Float32Array(snowCount * 3);
      const snowSpeeds = new Float32Array(snowCount);
      for (let i = 0; i < snowCount; i++) {
        snowPos[i * 3] = (Math.random() - 0.5) * 44;
        snowPos[i * 3 + 1] = Math.random() * 24 - 4;
        snowPos[i * 3 + 2] = Math.random() * 26 - 8;
        snowSpeeds[i] = 0.28 + Math.random() * 0.45;
      }
      const snowGeo = new THREE.BufferGeometry();
      snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
      const snowMat = new THREE.PointsMaterial({
        size: 0.16,
        map: sparkTex,
        color: '#f7efe0',
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const snowPoints = new THREE.Points(snowGeo, snowMat);
      scene.add(snowPoints);

      // --- 3. Distant Luxury City Skyline & Lit Windows (Instanced) ---
      const buildingCount = 56;
      const towerGeo = new THREE.BoxGeometry(1, 1, 1);
      const towerMat = new THREE.MeshStandardMaterial({
        color: '#070c18',
        roughness: 0.85,
        metalness: 0.18
      });
      const towers = new THREE.InstancedMesh(towerGeo, towerMat, buildingCount);
      const _dummy = new THREE.Object3D();

      const windowPositions: Array<{ x: number; y: number; z: number; warm: number }> = [];
      for (let i = 0; i < buildingCount; i++) {
        const bx = -38 + (i / (buildingCount - 1)) * 76 + (Math.random() - 0.5) * 1.1;
        const bw = 1.1 + Math.random() * 2.1;
        const bh = 1.8 + Math.pow(Math.random(), 1.6) * 7.8;
        const bz = -24 - Math.random() * 14;
        _dummy.position.set(bx, bh / 2 - 4.2, bz);
        _dummy.scale.set(bw, bh, 1.4 + Math.random() * 1.4);
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        towers.setMatrixAt(i, _dummy.matrix);

        // Scatter warm tiny apartment windows on front facade
        const rows = Math.floor(bh * 1.6);
        const cols = Math.max(2, Math.floor(bw * 1.8));
        for (let r = 1; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (Math.random() < 0.24) {
              windowPositions.push({
                x: bx - bw * 0.34 + (c / Math.max(1, cols - 1)) * (bw * 0.68),
                y: -4.2 + r * 0.56,
                z: bz + 0.92,
                warm: Math.random()
              });
            }
          }
        }
      }
      towers.instanceMatrix.needsUpdate = true;
      towers.computeBoundingSphere();
      scene.add(towers);

      if (windowPositions.length > 0) {
        const winGeo = new THREE.PlaneGeometry(0.11, 0.14);
        const winMat = new THREE.MeshBasicMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: 0.78
        });
        const windowsMesh = new THREE.InstancedMesh(winGeo, winMat, windowPositions.length);
        windowPositions.forEach((wp, idx) => {
          _dummy.position.set(wp.x, wp.y, wp.z);
          _dummy.scale.set(1, 1, 1);
          _dummy.updateMatrix();
          windowsMesh.setMatrixAt(idx, _dummy.matrix);
          if (wp.warm > 0.35) _tmpColor.set('#f5d693');
          else if (wp.warm > 0.12) _tmpColor.set('#d9a7a0');
          else _tmpColor.set('#c4d3f2');
          windowsMesh.setColorAt(idx, _tmpColor);
        });
        windowsMesh.instanceMatrix.needsUpdate = true;
        if (windowsMesh.instanceColor) windowsMesh.instanceColor.needsUpdate = true;
        windowsMesh.computeBoundingSphere();
        scene.add(windowsMesh);
      }

      // --- 4. Horizon Glow & Reflective Rooftop Water Plane ---
      const horizonGlowMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: '#c9934c',
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const horizonGlow = new THREE.Sprite(horizonGlowMat);
      horizonGlow.position.set(0, -1.8, -30);
      horizonGlow.scale.set(62, 16, 1);
      scene.add(horizonGlow);

      const waterGeo = new THREE.PlaneGeometry(110, 64, 32, 24);
      const waterMat = new THREE.MeshStandardMaterial({
        color: '#060a14',
        roughness: 0.18,
        metalness: 0.88,
        envMapIntensity: 0.9
      });
      const water = new THREE.Mesh(waterGeo, waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, -4.15, -14);
      scene.add(water);

      // Subtle moon reflection shimmer strip on the water
      const reflMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: '#f5dfaf',
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const moonReflection = new THREE.Sprite(reflMat);
      moonReflection.rotation.x = -Math.PI / 2;
      moonReflection.position.set(5.6, -4.05, -14);
      moonReflection.scale.set(8.5, 22, 1);
      scene.add(moonReflection);

      // Rooftop balustrade foreground rail hint for grounded spatial depth
      const railGroup = new THREE.Group();
      const railMat = new THREE.MeshStandardMaterial({
        color: '#1b1d24',
        roughness: 0.42,
        metalness: 0.78
      });
      const railBar = new THREE.Mesh(new THREE.BoxGeometry(52, 0.08, 0.16), railMat);
      railBar.position.set(0, -3.1, 8.2);
      railGroup.add(railBar);

      const goldTrim = new THREE.Mesh(
        new THREE.BoxGeometry(52, 0.025, 0.175),
        new THREE.MeshStandardMaterial({
          color: '#e6c27a',
          roughness: 0.28,
          metalness: 0.92
        })
      );
      goldTrim.position.set(0, -3.05, 8.2);
      railGroup.add(goldTrim);
      scene.add(railGroup);

      // --- 5. Composite Floating 3D Sky Lanterns ---
      const lanterns: Array<{
        mesh: THREE.Group;
        baseX: number;
        speed: number;
        phase: number;
      }> = [];
      const lanternTints = ['#f5d693', '#e6c27a', '#e8b4aa'];
      for (let i = 0; i < 11; i++) {
        const tint = lanternTints[i % lanternTints.length];
        const lScale = 0.55 + Math.random() * 0.65;
        const lantern = createCompositeLantern(lanternTex, glowTex, lScale, tint);
        const bx = (Math.random() - 0.5) * 32;
        lantern.position.set(bx, -3.2 + Math.random() * 16, -2 - Math.random() * 19);
        scene.add(lantern);
        lanterns.push({
          mesh: lantern,
          baseX: bx,
          speed: 0.24 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }

      // --- 6. Realistic Physics-Based 3D Fireworks Engine ---
      const sparkPositions = new Float32Array(MAX_SPARKS * 3);
      const sparkColors = new Float32Array(MAX_SPARKS * 3);
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
      sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkColors, 3));

      const sparkMat = new THREE.PointsMaterial({
        size: 0.56,
        map: sparkTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.98,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
      sparkPoints.frustumCulled = false;
      scene.add(sparkPoints);

      const sparks: Spark[] = [];
      for (let i = 0; i < MAX_SPARKS; i++) {
        sparks.push({
          x: 0,
          y: -999,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          life: 0,
          maxLife: 1,
          r: 0,
          g: 0,
          b: 0,
          drag: 0.96,
          gravity: 1.6,
          twinkle: 0,
          alive: false
        });
      }
      let sparkCursor = 0;

      const emitSpark = (
        x: number,
        y: number,
        z: number,
        vx: number,
        vy: number,
        vz: number,
        r: number,
        g: number,
        b: number,
        maxLife: number,
        drag = 0.965,
        gravity = 1.65
      ) => {
        const s = sparks[sparkCursor];
        sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
        s.x = x;
        s.y = y;
        s.z = z;
        s.vx = vx;
        s.vy = vy;
        s.vz = vz;
        s.r = r;
        s.g = g;
        s.b = b;
        s.life = 0;
        s.maxLife = maxLife;
        s.drag = drag;
        s.gravity = gravity;
        s.twinkle = Math.random() * 100;
        s.alive = true;
      };

      const cachedTextPts = buildTextPoints('2027', 3.4);
      const cachedHeartPts = buildHeartPoints(110, 2.2);

      const spawnShapeBurst = (
        x: number,
        y: number,
        z: number,
        shape: 'sphere' | 'ring' | 'willow' | 'heart' | 'text2027',
        customColor?: THREE.Color
      ) => {
        const col = customColor || PALETTE[Math.floor(Math.random() * PALETTE.length)];
        const col2 = PALETTE[Math.floor(Math.random() * PALETTE.length)];

        if (shape === 'text2027') {
          cachedTextPts.forEach((pt) => {
            const jitter = 0.08;
            emitSpark(
              x + pt.x,
              y + pt.y,
              z + (Math.random() - 0.5) * 0.6,
              pt.x * 0.48 + (Math.random() - 0.5) * jitter,
              pt.y * 0.48 + (Math.random() - 0.5) * jitter,
              (Math.random() - 0.5) * 0.3,
              col.r,
              col.g,
              col.b,
              3.4 + Math.random() * 0.9,
              0.92,
              0.24
            );
          });
          soundEngine.playFireworkBurst(1.0);
          return;
        }

        if (shape === 'heart') {
          cachedHeartPts.forEach((pt) => {
            emitSpark(
              x,
              y,
              z,
              pt.x * 2.25 + (Math.random() - 0.5) * 0.25,
              pt.y * 2.25 + (Math.random() - 0.5) * 0.25,
              (Math.random() - 0.5) * 0.55,
              col.r,
              col.g,
              col.b,
              2.6 + Math.random() * 0.6,
              0.955,
              0.72
            );
          });
          soundEngine.playFireworkBurst(0.85);
          return;
        }

        const count = calmRef.current ? 75 : shape === 'willow' ? 140 : 120;
        for (let i = 0; i < count; i++) {
          let vx = 0;
          let vy = 0;
          let vz = 0;
          if (shape === 'ring') {
            const a = (i / count) * Math.PI * 2;
            const sp = 5.4 + Math.random() * 1.1;
            vx = Math.cos(a) * sp;
            vy = Math.sin(a) * sp;
            vz = (Math.random() - 0.5) * 1.4;
          } else {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const sp =
              shape === 'willow'
                ? 2.6 + Math.random() * 4.4
                : 3.4 + Math.random() * 4.2;
            vx = Math.sin(phi) * Math.cos(theta) * sp;
            vy = Math.cos(phi) * sp;
            vz = Math.sin(phi) * Math.sin(theta) * sp;
          }

          const mix = i % 5 === 0 ? col2 : col;
          emitSpark(
            x,
            y,
            z,
            vx,
            vy,
            vz,
            mix.r,
            mix.g,
            mix.b,
            shape === 'willow' ? 2.8 + Math.random() * 1.0 : 1.7 + Math.random() * 0.9,
            shape === 'willow' ? 0.945 : 0.96,
            shape === 'willow' ? 2.1 : 1.45
          );
        }
        soundEngine.playFireworkBurst(0.55);
      };

      const rockets: Rocket[] = [];
      const spawnRocket = (
        x = (Math.random() - 0.5) * 24,
        targetY = 4.2 + Math.random() * 5.8,
        shape: Rocket['shape'] = 'sphere',
        customColor?: THREE.Color
      ) => {
        rockets.push({
          x,
          y: -3.8,
          z: -10 - Math.random() * 10,
          vx: (Math.random() - 0.5) * 1.1,
          vy: 12.2 + Math.random() * 3.0,
          targetY,
          color: customColor || PALETTE[Math.floor(Math.random() * PALETTE.length)],
          shape,
          alive: true
        });
      };

      const pendingTimers: number[] = [];
      const triggerFinale = () => {
        const schedule = (ms: number, fn: () => void) => {
          const id = window.setTimeout(fn, ms);
          pendingTimers.push(id);
        };
        spawnRocket(-8.2, 7.6, 'willow', new THREE.Color('#e6c27a'));
        spawnRocket(8.2, 7.4, 'willow', new THREE.Color('#f5d693'));
        schedule(380, () => {
          spawnRocket(-4.0, 8.2, 'ring', new THREE.Color('#d9a7a0'));
          spawnRocket(4.0, 8.2, 'ring', new THREE.Color('#f9e3ad'));
        });
        schedule(980, () => {
          spawnShapeBurst(0, 6.2, -11, 'text2027', new THREE.Color('#f9e3ad'));
        });
        schedule(1550, () => {
          spawnShapeBurst(-6.5, 5.4, -12, 'heart', new THREE.Color('#d9a7a0'));
          spawnShapeBurst(6.5, 5.4, -12, 'heart', new THREE.Color('#e6c27a'));
        });
        schedule(2250, () => {
          spawnRocket(-9.5, 8.5, 'sphere', new THREE.Color('#e6ebf5'));
          spawnRocket(0, 9.1, 'willow', new THREE.Color('#f5d693'));
          spawnRocket(9.5, 8.3, 'sphere', new THREE.Color('#d9a7a0'));
        });
      };

      actionsRef.current = {
        spawnRocket,
        spawnShapeBurst,
        triggerFinale
      };

      // Initial welcoming burst
      spawnShapeBurst(-4.5, 6.4, -12, 'willow', new THREE.Color('#e6c27a'));

      // Mouse & scroll parallax
      let pointerX = 0;
      let pointerY = 0;
      let scrollRatio = 0;
      const handlePointerMove = (e: PointerEvent) => {
        pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      const handleScroll = () => {
        scrollRatio = Math.min(1, window.scrollY / Math.max(1, window.innerHeight * 1.4));
      };
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('scroll', handleScroll, { passive: true });

      // Resize handler
      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      // Context loss safety
      const onContextLost = (e: Event) => {
        e.preventDefault();
        setWebglOk(false);
      };
      const onContextRestored = () => {
        setWebglOk(true);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // Pre-warm shaders on real GPUs
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const clock = new THREE.Clock();
      let frameId = 0;
      let disposed = false;
      let nextRocketAt = 1.4;
      let elapsedTotal = 0;

      const tick = () => {
        if (disposed) return;
        const dt = Math.min(0.05, clock.getDelta() || 0.016);
        elapsedTotal += dt;
        const calm = calmRef.current;

        // Smooth camera parallax reacting gently to mouse & scroll
        const targetCamX = pointerX * (calm ? 0.45 : 1.15);
        const targetCamY = 2.2 - pointerY * (calm ? 0.25 : 0.6) - scrollRatio * 1.4;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.0, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.0, dt);
        camera.lookAt(0, 2.2 - scrollRatio * 0.8, -10);

        // Drift lanterns upward smoothly
        for (let i = 0; i < lanterns.length; i++) {
          const l = lanterns[i];
          l.mesh.position.y += l.speed * dt * (calm ? 0.55 : 1);
          l.mesh.position.x = l.baseX + Math.sin(elapsedTotal * 0.45 + l.phase) * 0.65;
          l.mesh.rotation.z = Math.sin(elapsedTotal * 0.6 + l.phase) * 0.06;
          if (l.mesh.position.y > 15.5) {
            l.mesh.position.y = -3.8;
          }
        }

        // Gentle snow drift
        const sArr = snowGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < snowCount; i++) {
          sArr[i * 3 + 1] -= snowSpeeds[i] * dt * (calm ? 0.45 : 1);
          sArr[i * 3] += Math.sin(elapsedTotal * 0.5 + i) * 0.008;
          if (sArr[i * 3 + 1] < -4.2) {
            sArr[i * 3 + 1] = 19.5;
          }
        }
        snowGeo.attributes.position.needsUpdate = true;

        // Subtle moonlight shimmer
        moonHalo.material.opacity = 0.36 + Math.sin(elapsedTotal * 0.8) * 0.04;
        moonReflection.material.opacity = 0.19 + Math.sin(elapsedTotal * 1.9) * 0.04;

        // Auto-spawn rockets
        nextRocketAt -= dt;
        if (nextRocketAt <= 0) {
          const shapeRoll = Math.random();
          const shape: Rocket['shape'] =
            shapeRoll < 0.45 ? 'sphere' : shapeRoll < 0.72 ? 'willow' : shapeRoll < 0.9 ? 'ring' : 'heart';
          spawnRocket(
            (Math.random() - 0.5) * 24,
            4.8 + Math.random() * 5.2,
            shape
          );
          nextRocketAt = calm
            ? 3.8 + Math.random() * 2.2
            : boostRef.current
              ? 0.95 + Math.random() * 1.15
              : 1.85 + Math.random() * 1.9;
        }

        // Update rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.x += r.vx * dt;
          r.y += r.vy * dt;
          r.vy -= 2.4 * dt;

          // Rising golden trail sparks
          emitSpark(
            r.x + (Math.random() - 0.5) * 0.08,
            r.y - 0.12,
            r.z,
            (Math.random() - 0.5) * 0.3,
            -0.8,
            (Math.random() - 0.5) * 0.3,
            0.98,
            0.84,
            0.55,
            0.42 + Math.random() * 0.18,
            0.9,
            0.4
          );

          if (r.y >= r.targetY || r.vy <= 0.5) {
            spawnShapeBurst(r.x, r.y, r.z, r.shape, r.color);
            rockets.splice(i, 1);
          }
        }

        // Update sparks
        const pArr = sparkGeo.attributes.position.array as Float32Array;
        const cArr = sparkGeo.attributes.color.array as Float32Array;
        for (let i = 0; i < MAX_SPARKS; i++) {
          const s = sparks[i];
          if (!s.alive) {
            pArr[i * 3 + 1] = -999;
            continue;
          }
          s.life += dt;
          if (s.life >= s.maxLife) {
            s.alive = false;
            pArr[i * 3 + 1] = -999;
            continue;
          }

          const dragPow = Math.pow(s.drag, dt * 60);
          s.vx *= dragPow;
          s.vy = s.vy * dragPow - s.gravity * dt;
          s.vz *= dragPow;

          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.z += s.vz * dt;

          pArr[i * 3] = s.x;
          pArr[i * 3 + 1] = s.y;
          pArr[i * 3 + 2] = s.z;

          const t = s.life / s.maxLife;
          const fade = Math.pow(1 - t, 1.35);
          const crackle = t > 0.62 ? 0.65 + 0.35 * Math.sin(elapsedTotal * 34 + s.twinkle) : 1;
          const mul = fade * crackle;
          cArr[i * 3] = s.r * mul;
          cArr[i * 3 + 1] = s.g * mul;
          cArr[i * 3 + 2] = s.b * mul;
        }
        sparkGeo.attributes.position.needsUpdate = true;
        sparkGeo.attributes.color.needsUpdate = true;

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          scheduleSoftwareFrame(renderer, tick, (id) => {
            frameId = id;
          });
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        pendingTimers.forEach((t) => clearTimeout(t));
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

        disposeObjectTree(scene);
        envTex.dispose();
        glowTex.dispose();
        sparkTex.dispose();
        moonTex.dispose();
        lanternTex.dispose();
        renderer.dispose();
      };
    }, []);

    if (!webglOk) {
      return (
        <div
          className={`pointer-events-none ${className}`}
          style={{
            background:
              'radial-gradient(circle at 74% 22%, rgba(245, 214, 147, 0.22), transparent 36%), radial-gradient(circle at 50% 88%, rgba(217, 167, 160, 0.14), transparent 46%), linear-gradient(180deg, #05070E 0%, #0B1224 68%, #05070E 100%)'
          }}
        />
      );
    }

    return <div ref={mountRef} className={className} aria-hidden="true" />;
  }
);
