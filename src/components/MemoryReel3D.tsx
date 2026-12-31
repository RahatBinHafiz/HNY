import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { MemoryChapter } from '../data/storyData';
import {
  createMemoryPaneTexture,
  detectSoftwareWebGL,
  disposeObjectTree,
  hasWebGLSupport,
  scheduleSoftwareFrame
} from '../lib/webgl';

interface MemoryReel3DProps {
  months: MemoryChapter[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  calmMode: boolean;
}

export function MemoryReel3D({
  months,
  activeIndex,
  onSelectIndex,
  calmMode
}: MemoryReel3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const activeRef = useRef(activeIndex);
  const selectRef = useRef(onSelectIndex);
  const calmRef = useRef(calmMode);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragDeltaRef = useRef(0);

  activeRef.current = activeIndex;
  selectRef.current = onSelectIndex;
  calmRef.current = calmMode;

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
    scene.background = new THREE.Color('#060913');
    scene.fog = new THREE.FogExp2('#060913', 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 60);
    camera.position.set(0, 0.35, 9.6);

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
    renderer.toneMappingExposure = 1.15;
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

    const hemi = new THREE.HemisphereLight('#c4d4f5', '#090d1a', 0.85);
    scene.add(hemi);
    const key = new THREE.DirectionalLight('#f7e4ba', 1.4);
    key.position.set(4, 6, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#d9a7a0', 0.55);
    rim.position.set(-6, 2, -4);
    scene.add(rim);

    // Subtle reflective floor beneath the arc
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 20),
      new THREE.MeshStandardMaterial({
        color: '#070b16',
        roughness: 0.25,
        metalness: 0.82
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.35;
    scene.add(floor);

    const textures: THREE.CanvasTexture[] = [];
    const panes: THREE.Group[] = [];
    const hitTargets: THREE.Mesh[] = [];

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#d8b46c',
      roughness: 0.28,
      metalness: 0.92
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: '#0a0f1e',
      roughness: 0.65,
      metalness: 0.4
    });

    months.forEach((m, idx) => {
      const group = new THREE.Group();

      // Composite framed glass memory pane (outer bevel frame + dark backing + glass front + inner lip)
      const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(2.42, 3.22, 0.09), frameMat);
      group.add(frameOuter);

      const backing = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.1, 0.105), backMat);
      group.add(backing);

      const tex = createMemoryPaneTexture(
        m.monthShort,
        m.dateLabel,
        m.title,
        m.accentHex,
        m.moonCaption,
        idx + 1
      );
      tex.anisotropy = maxAniso;
      textures.push(tex);

      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: new THREE.Color('#ffffff'),
        emissiveMap: tex,
        emissiveIntensity: 0.56,
        roughness: 0.2,
        metalness: 0.15
      });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 3.04), faceMat);
      face.position.z = 0.058;
      group.add(face);

      // Subtle glass sheen cover
      const glassCover = new THREE.Mesh(
        new THREE.PlaneGeometry(2.28, 3.06),
        new THREE.MeshStandardMaterial({
          color: '#ffffff',
          roughness: 0.08,
          metalness: 0.9,
          transparent: true,
          opacity: 0.07,
          depthWrite: false
        })
      );
      glassCover.position.z = 0.068;
      group.add(glassCover);

      // Corner brass finials
      const cornerGeo = new THREE.BoxGeometry(0.11, 0.11, 0.13);
      [
        [-1.16, 1.56],
        [1.16, 1.56],
        [-1.16, -1.56],
        [1.16, -1.56]
      ].forEach(([cx, cy]) => {
        const cap = new THREE.Mesh(cornerGeo, frameMat);
        cap.position.set(cx, cy, 0.01);
        group.add(cap);
      });

      // Invisible simplified raycast target
      const hit = new THREE.Mesh(
        new THREE.PlaneGeometry(2.45, 3.25),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.z = 0.08;
      hit.userData = { index: idx };
      group.add(hit);
      hitTargets.push(hit);

      scene.add(group);
      panes.push(group);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      dragStartXRef.current = e.clientX;
      dragDeltaRef.current = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      dragDeltaRef.current = e.clientX - dragStartXRef.current;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = dragDeltaRef.current;
      draggingRef.current = false;
      dragDeltaRef.current = 0;

      if (Math.abs(dx) > 48) {
        const next =
          dx < 0
            ? Math.min(months.length - 1, activeRef.current + 1)
            : Math.max(0, activeRef.current - 1);
        selectRef.current(next);
        return;
      }

      // Click / tap selection via raycaster
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.index as number;
        if (typeof hitIdx === 'number') {
          selectRef.current(hitIdx);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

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
    let smoothIndex = activeRef.current;
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta() || 0.016);
      elapsed += dt;
      const calm = calmRef.current;
      const isNarrow = camera.aspect < 1.15;

      const dragOffset = draggingRef.current ? -dragDeltaRef.current * 0.004 : 0;
      smoothIndex = THREE.MathUtils.damp(
        smoothIndex,
        activeRef.current + dragOffset,
        calm ? 5.5 : 7.0,
        dt
      );

      panes.forEach((pane, idx) => {
        const rel = idx - smoothIndex;
        const absRel = Math.abs(rel);

        const spacingX = isNarrow ? 2.5 : 2.95;
        const targetX = rel * spacingX;
        const targetZ = 1.9 - Math.min(4.8, absRel * absRel * 0.58 + absRel * 0.75);
        const targetY =
          Math.sin(elapsed * 0.9 + idx * 0.7) * (calm ? 0.02 : 0.07) - absRel * 0.08;
        const targetRotY = THREE.MathUtils.clamp(-rel * 0.34, -0.95, 0.95);
        const targetScale = THREE.MathUtils.clamp(1.12 - absRel * 0.14, 0.68, 1.12);

        pane.position.set(targetX, targetY, targetZ);
        pane.rotation.y = targetRotY;
        pane.scale.setScalar(targetScale);
        pane.visible = absRel < 4.4;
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
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);

      textures.forEach((t) => t.dispose());
      disposeObjectTree(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [months]);

  if (!webglOk) {
    return (
      <div className="glass-rooftop flex h-[280px] items-center justify-center rounded-2xl p-6 text-center">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#E6C27A]">
            {months[activeIndex]?.dateLabel}
          </p>
          <p className="font-display mt-3 text-2xl text-[#F5EFE2]">
            {months[activeIndex]?.title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[420px]"
      style={{ touchAction: 'pan-y' }}
      aria-label="Interactive 3D 2026 memory arc. Drag horizontally or tap a chapter frame to inspect."
    />
  );
}
