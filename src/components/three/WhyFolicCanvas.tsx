import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface WhyFolicCanvasProps {
  activeIndex: number | null;
  className?: string;
}

const _targetScale = new THREE.Vector3(1, 1, 1);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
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

function createFolioFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF6ED';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(6, 77, 59, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.fillStyle = '#985A40';
    ctx.fillRect(48, 56, 60, 5);

    ctx.fillStyle = '#064D3B';
    ctx.font = '600 14px sans-serif';
    ctx.fillText('GROUNDED KNOWLEDGE INDEX', 48, 90);

    ctx.fillStyle = '#242722';
    ctx.font = '600 30px Georgia, serif';
    ctx.fillText('Document Stack', 48, 134);
    ctx.fillText('& Source Citations', 48, 170);

    ctx.fillStyle = 'rgba(6, 77, 59, 0.2)';
    ctx.fillRect(48, 198, 416, 1.5);

    const widths = [380, 410, 355, 392, 0, 398, 340, 382];
    let y = 236;
    widths.forEach((w, idx) => {
      if (w === 0) {
        y += 22;
        return;
      }
      if (idx === 5 || idx === 6) {
        ctx.fillStyle = 'rgba(181, 201, 165, 0.42)';
        ctx.fillRect(44, y - 10, w + 8, 18);
      }
      ctx.fillStyle =
        idx === 5 || idx === 6 ? 'rgba(6, 77, 59, 0.78)' : 'rgba(36, 39, 34, 0.22)';
      ctx.fillRect(48, y - 5, w, 7);
      y += 24;
    });

    // Botanical emblem at bottom right
    ctx.beginPath();
    ctx.moveTo(410, 560);
    ctx.quadraticCurveTo(410, 515, 446, 512);
    ctx.quadraticCurveTo(444, 554, 410, 560);
    ctx.fillStyle = 'rgba(6, 77, 59, 0.16)';
    ctx.fill();
    ctx.strokeStyle = '#064D3B';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(36, 39, 34, 0.5)';
    ctx.font = '500 13px monospace';
    ctx.fillText('FOLIC · CITATION ENGINE', 48, 578);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createSoftMoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(245, 240, 230, 1)');
    grad.addColorStop(0.45, 'rgba(232, 206, 170, 0.55)');
    grad.addColorStop(1, 'rgba(232, 206, 170, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRoundedRectShape(w: number, h: number, r = 0.08): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function WhyFolicCanvas({ activeIndex, className = '' }: WhyFolicCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef<number | null>(activeIndex);
  const triggerRenderRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = React.useState(false);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    triggerRenderRef.current?.();
  }, [activeIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCompact = window.innerWidth < 768;
    const isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 1.35, 6.2);
    camera.lookAt(0, 0.1, 0);

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isCompact ? 1.5 : 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xb5c9a5, 0x07382e, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2dc, 1.85);
    keyLight.position.set(3.8, 5.8, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = isCompact ? 512 : 1024;
    keyLight.shadow.mapSize.height = isCompact ? 512 : 1024;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb87954, 0.95);
    rimLight.position.set(-4.0, 1.2, -3.5);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [envTex];
    const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // Ground contact shadow catcher
    const shadowGeo = new THREE.PlaneGeometry(5.6, 5.6);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.24 });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.2;
    shadowPlane.receiveShadow = true;
    masterGroup.add(shadowPlane);
    disposables.push(shadowGeo, shadowMat);

    // Central Dimensional Document Stack
    const stackGroup = new THREE.Group();
    masterGroup.add(stackGroup);

    const sheetW = 1.85;
    const sheetH = 2.32;
    const sheetGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(sheetW, sheetH, 0.07), {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    sheetGeo.center();
    disposables.push(sheetGeo);

    const folioTints = [0x985a40, 0x8ca98a, 0xd9c2a0, 0xe8ceaa, 0xf2e7d5, 0xfaf6ed];
    const topFaceTex = createFolioFaceTexture(maxAnisotropy);
    disposables.push(topFaceTex);

    const sheetMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < folioTints.length; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: folioTints[i],
        roughness: i === 0 ? 0.58 : 0.84,
        metalness: i === 0 ? 0.14 : 0.02,
      });
      const mesh = new THREE.Mesh(sheetGeo, mat);
      mesh.rotation.x = -Math.PI * 0.44;
      mesh.rotation.z = (i - 2.5) * 0.048;
      mesh.position.set((i % 2 === 0 ? -1 : 1) * 0.02, -0.45 + i * 0.135, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      stackGroup.add(mesh);
      sheetMeshes.push(mesh);
      disposables.push(mat);

      if (i === folioTints.length - 1) {
        const faceGeo = new THREE.PlaneGeometry(sheetW - 0.04, sheetH - 0.04);
        const faceMat = new THREE.MeshStandardMaterial({
          map: topFaceTex,
          roughness: 0.8,
          metalness: 0.02,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        const face = new THREE.Mesh(faceGeo, faceMat);
        face.position.copy(mesh.position);
        face.rotation.copy(mesh.rotation);
        face.translateZ(0.029);
        face.receiveShadow = true;
        stackGroup.add(face);
        disposables.push(faceGeo, faceMat);
      }
    }

    // Terracotta & Brass Spine Band
    const spineGeo = new THREE.BoxGeometry(0.14, 0.85, 1.35);
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xb87954,
      roughness: 0.28,
      metalness: 0.78,
    });
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    spineMesh.position.set(-0.92, -0.08, 0.05);
    spineMesh.rotation.x = 0.19;
    spineMesh.castShadow = true;
    stackGroup.add(spineMesh);
    disposables.push(spineGeo, spineMat);

    // Subtle AI Intelligence Nodes orbiting & connected to the stack
    const nodeOrbitGroup = new THREE.Group();
    masterGroup.add(nodeOrbitGroup);

    const nodeGeo = new THREE.OctahedronGeometry(0.13, 0);
    const ringGeo = new THREE.TorusGeometry(0.21, 0.011, 10, 32);
    const lineMat = new THREE.MeshStandardMaterial({
      color: 0xb5c9a5,
      roughness: 0.4,
      metalness: 0.55,
      transparent: true,
      opacity: 0.75,
    });
    disposables.push(nodeGeo, ringGeo, lineMat);

    const nodeColors = [0xe8ceaa, 0x8ca98a, 0xb87954, 0x064d3b, 0xe8ceaa, 0xb5c9a5, 0x985a40, 0x8ca98a];
    const nodeEntries: Array<{
      group: THREE.Group;
      mat: THREE.MeshPhysicalMaterial;
      basePos: THREE.Vector3;
      phase: number;
    }> = [];

    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const radius = 1.95 + (i % 2) * 0.24;
      const y = (i % 2 === 0 ? 0.52 : -0.18) + Math.sin(angle * 2) * 0.16;
      const pos = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.72);

      const nGroup = new THREE.Group();
      nGroup.position.copy(pos);

      const mat = new THREE.MeshPhysicalMaterial({
        color: nodeColors[i],
        roughness: 0.22,
        metalness: 0.78,
        clearcoat: 0.85,
      });
      const gem = new THREE.Mesh(nodeGeo, mat);
      gem.castShadow = true;
      nGroup.add(gem);

      const halo = new THREE.Mesh(ringGeo, lineMat);
      halo.rotation.x = Math.PI * 0.4;
      nGroup.add(halo);

      // Connection filament from stack center to node
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.05, 0),
        new THREE.Vector3(pos.x * 0.5, pos.y * 0.65 + 0.15, pos.z * 0.5),
        pos.clone(),
      ]);
      const filamentGeo = new THREE.TubeGeometry(curve, 14, 0.009, 6, false);
      const filament = new THREE.Mesh(filamentGeo, lineMat);
      nodeOrbitGroup.add(filament);
      nodeOrbitGroup.add(nGroup);

      disposables.push(mat, filamentGeo);
      nodeEntries.push({
        group: nGroup,
        mat,
        basePos: pos.clone(),
        phase: i * 0.8,
      });
    }

    // Floating Particles
    const particleCount = isCompact ? 24 : 52;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 5.8;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pTex = createSoftMoteTexture();
    const pMat = new THREE.PointsMaterial({
      map: pTex,
      color: 0xe8ceaa,
      size: 0.11,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(pGeo, pMat);
    masterGroup.add(particles);
    disposables.push(pGeo, pMat, pTex);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (isCompact || e.pointerType !== 'mouse') return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReducedMotion) {
        renderSingleFrame();
      }
    };
    window.addEventListener('resize', handleResize);

    let disposed = false;
    let frameId = 0;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    const clock = new THREE.Clock();

    function applySceneState(delta: number, elapsed: number) {
      const motionFactor = prefersReducedMotion ? 0 : 1;

      masterGroup.rotation.y = THREE.MathUtils.damp(
        masterGroup.rotation.y,
        pointerX * 0.22 * motionFactor,
        4.2,
        delta
      );
      masterGroup.rotation.x = THREE.MathUtils.damp(
        masterGroup.rotation.x,
        -pointerY * 0.12 * motionFactor,
        4.2,
        delta
      );

      // Gentle continuous rotation of central document stack + orbiting nodes
      stackGroup.rotation.y = elapsed * 0.22 * motionFactor;
      stackGroup.position.y = Math.sin(elapsed * 0.8) * 0.05 * motionFactor;

      nodeOrbitGroup.rotation.y = -elapsed * 0.14 * motionFactor;

      const selectedIdx = activeIndexRef.current;
      nodeEntries.forEach((entry, idx) => {
        const isHighlighted = selectedIdx === idx;
        const targetS = isHighlighted ? 1.55 : 1.0;
        _targetScale.setScalar(targetS);
        if (prefersReducedMotion) {
          entry.group.scale.copy(_targetScale);
        } else {
          entry.group.scale.lerp(_targetScale, 1 - Math.exp(-8 * delta));
        }
        entry.group.position.y =
          entry.basePos.y + Math.sin(elapsed * 1.15 + entry.phase) * 0.08 * motionFactor;
        entry.group.rotation.y = elapsed * 0.7 * motionFactor;
        entry.mat.emissive.setHex(isHighlighted ? 0xe8ceaa : 0x000000);
        entry.mat.emissiveIntensity = isHighlighted ? 0.45 : 0;
      });

      particles.rotation.y = elapsed * 0.04 * motionFactor;
    }

    function renderSingleFrame() {
      if (disposed) return;
      applySceneState(0.016, 0);
      renderer.render(scene, camera);
    }

    triggerRenderRef.current = () => {
      if (prefersReducedMotion) {
        renderSingleFrame();
      }
    };

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stopLoop() {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      frameId = 0;
    }

    function tick() {
      if (disposed || !isInViewport || !isTabVisible) {
        frameId = 0;
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      applySceneState(delta, elapsed);

      renderer.render(scene, camera);

      if (prefersReducedMotion) {
        frameId = 0;
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function startOrResumeLoop() {
      if (disposed || !isInViewport || !isTabVisible) return;
      if (prefersReducedMotion) {
        renderSingleFrame();
        return;
      }
      if (!frameId) {
        clock.getDelta();
        tick();
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isInViewport = visible;
        if (visible) {
          startOrResumeLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startOrResumeLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startOrResumeLoop();

    return () => {
      disposed = true;
      triggerRenderRef.current = null;
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);

      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center p-6 ${className}`}
        aria-label="Grounded 3D document stack illustration"
      >
        <svg viewBox="0 0 240 240" className="h-56 w-56" fill="none">
          <rect x="44" y="64" width="132" height="148" rx="14" transform="rotate(-8 44 64)" fill="#8CA98A" fillOpacity="0.45" />
          <rect x="52" y="52" width="132" height="148" rx="14" transform="rotate(-3 52 52)" fill="#E8CEAA" />
          <rect x="58" y="42" width="132" height="148" rx="14" fill="#FAF6ED" />
          <rect x="78" y="68" width="56" height="6" rx="3" fill="#064D3B" />
          <rect x="78" y="88" width="90" height="5" rx="2.5" fill="#242722" fillOpacity="0.22" />
          <rect x="78" y="102" width="76" height="5" rx="2.5" fill="#242722" fillOpacity="0.18" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`h-full w-full ${className}`}
      aria-label="Rotating 3D document stack connected to AI intelligence nodes"
    />
  );
}

export default WhyFolicCanvas;
