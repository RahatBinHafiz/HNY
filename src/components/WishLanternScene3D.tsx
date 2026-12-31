import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { WishLantern } from '../data/storyData';
import {
  createCompositeLantern,
  createLanternPaperTexture,
  createRadialGlowTexture,
  detectSoftwareWebGL,
  disposeObjectTree,
  hasWebGLSupport,
  scheduleSoftwareFrame
} from '../lib/webgl';

interface WishLanternScene3DProps {
  lanterns: WishLantern[];
  selectedId: string | null;
  onSelectLantern: (id: string) => void;
  calmMode: boolean;
}

interface FloatingNode {
  id: string;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  speed: number;
  phase: number;
  isNew: boolean;
}

export function WishLanternScene3D({
  lanterns,
  selectedId,
  onSelectLantern,
  calmMode
}: WishLanternScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const selectRef = useRef(onSelectLantern);
  const calmRef = useRef(calmMode);
  const selectedRef = useRef(selectedId);
  const lanternsRef = useRef(lanterns);
  const syncFnRef = useRef<(() => void) | null>(null);

  selectRef.current = onSelectLantern;
  calmRef.current = calmMode;
  selectedRef.current = selectedId;
  lanternsRef.current = lanterns;

  useEffect(() => {
    syncFnRef.current?.();
  }, [lanterns]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!hasWebGLSupport()) {
      setWebglOk(false);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050812');
    scene.fog = new THREE.FogExp2('#050812', 0.025);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 90);
    camera.position.set(0, 1.5, 16);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglOk(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight('#2a3b64', '#080b15', 0.85);
    scene.add(hemi);
    const warmLight = new THREE.PointLight('#f5d693', 28, 30, 1.4);
    warmLight.position.set(0, 2, 4);
    scene.add(warmLight);

    const paperTex = createLanternPaperTexture('#f7d894', '#cf9549');
    const glowTex = createRadialGlowTexture();
    const sparkTex = createRadialGlowTexture(
      'rgba(255,255,255,1)',
      'rgba(245,214,147,0.6)',
      'rgba(245,214,147,0)'
    );

    // Subtle starry sky backdrop
    const starCount = 420;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 48;
      starPos[i * 3 + 1] = Math.random() * 24 - 6;
      starPos[i * 3 + 2] = -8 - Math.random() * 26;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.25,
      map: sparkTex,
      color: '#f2e8d2',
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    scene.add(new THREE.Points(starGeo, starMat));

    const nodes = new Map<string, FloatingNode>();

    const hashSeed = (str: string) => {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return Math.abs(h);
    };

    const syncLanterns = () => {
      const activeIds = new Set(lanternsRef.current.map((l) => l.id));

      // Remove deleted lanterns
      nodes.forEach((node, id) => {
        if (!activeIds.has(id)) {
          scene.remove(node.group);
          disposeObjectTree(node.group);
          nodes.delete(id);
        }
      });

      // Add new lanterns
      lanternsRef.current.forEach((item, idx) => {
        if (nodes.has(item.id)) return;
        const seed = hashSeed(item.id);
        const tintHex =
          item.tint === 'rose'
            ? '#e8b4aa'
            : item.tint === 'amber'
              ? '#f7d894'
              : '#e6c27a';
        const scale = item.author === 'Suhana' ? 1.12 : 0.92 + (seed % 20) / 100;
        const group = createCompositeLantern(paperTex, glowTex, scale, tintHex);

        const baseX =
          item.author === 'Suhana' && idx >= 4
            ? ((seed % 100) / 100 - 0.5) * 10
            : -8 + ((idx * 3.8) % 16) + ((seed % 100) / 100 - 0.5) * 1.4;
        const baseZ = -1.5 - ((seed >> 3) % 10) * 1.05;
        const startY =
          item.isStarter ? -2.2 + ((idx * 2.15) % 8.4) : -4.2;

        group.position.set(baseX, startY, baseZ);

        const hitMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 8, 8),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hitMesh.position.y = 0.45;
        hitMesh.userData = { id: item.id };
        group.add(hitMesh);

        scene.add(group);
        nodes.set(item.id, {
          id: item.id,
          group,
          hitMesh,
          baseX,
          baseZ,
          speed: item.author === 'Suhana' ? 0.55 : 0.34 + ((seed % 15) / 100),
          phase: (seed % 628) / 100,
          isNew: !item.isStarter
        });
      });
    };

    syncLanterns();
    syncFnRef.current = syncLanterns;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = Array.from(nodes.values()).map((n) => n.hitMesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.id as string;
        if (hitId) selectRef.current(hitId);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const onLost = (e: Event) => {
      e.preventDefault();
      setWebglOk(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta() || 0.016);
      elapsed += dt;
      const calm = calmRef.current;

      nodes.forEach((n) => {
        n.group.position.y += n.speed * dt * (calm ? 0.5 : 1);
        n.group.position.x = n.baseX + Math.sin(elapsed * 0.5 + n.phase) * 0.55;
        n.group.rotation.z = Math.sin(elapsed * 0.7 + n.phase) * 0.05;
        n.group.rotation.y += dt * 0.16;

        const isSelected = selectedRef.current === n.id;
        const targetScalar = isSelected ? 1.32 : 1.0;
        const cur = n.group.scale.x;
        // Keep a smooth gentle emphasis pulse without jarring jumps
        const nextScale = THREE.MathUtils.damp(cur, targetScalar, 6, dt);
        n.group.scale.setScalar(nextScale);

        if (n.group.position.y > 7.8) {
          n.group.position.y = -4.2;
        }
      });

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
      syncFnRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      disposeObjectTree(scene);
      paperTex.dispose();
      glowTex.dispose();
      sparkTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (!webglOk) {
    return (
      <div className="glass-rooftop flex h-[320px] items-center justify-center rounded-2xl p-6 text-center">
        <p className="font-serif-body text-lg text-[#F5D693]">
          {lanterns.length} wish lanterns glowing quietly into 2027.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-[340px] w-full cursor-pointer sm:h-[420px]"
      style={{ touchAction: 'pan-y' }}
      aria-label="Interactive 3D sky of 2027 wish lanterns. Tap any glowing lantern to read its wish."
    />
  );
}
