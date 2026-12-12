import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SceneFocusMode = 'overview' | 'documents' | 'botanical';

interface BotanicalPaperCanvasProps {
  focusMode: SceneFocusMode;
  className?: string;
}

const _targetCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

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

function createDocumentTexture(
  title: string,
  sectionLabel: string,
  pageNumber: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm cream paper base
    ctx.fillStyle = '#FAF6ED';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle paper edge inner frame
    ctx.strokeStyle = 'rgba(36, 39, 34, 0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    // Header rule & folio label
    ctx.fillStyle = accentColor;
    ctx.fillRect(48, 58, 56, 4);

    ctx.fillStyle = '#985A40';
    ctx.font = '600 15px sans-serif';
    ctx.fillText(sectionLabel, 48, 92);

    ctx.fillStyle = '#242722';
    ctx.font = '600 28px Georgia, serif';
    const words = title.split(' ');
    let line = '';
    let y = 136;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 390) {
        ctx.fillText(line, 48, y);
        line = word;
        y += 34;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, 48, y);
      y += 38;
    }

    // Divider
    ctx.fillStyle = 'rgba(6, 77, 59, 0.18)';
    ctx.fillRect(48, y, 416, 1.5);
    y += 28;

    // Editorial body line blocks + highlighted citation block
    const lineWidths = [392, 410, 365, 398, 280, 0, 405, 388, 340, 412, 305];
    lineWidths.forEach((w, idx) => {
      if (w === 0) {
        y += 22;
        return;
      }
      if (idx === 6 || idx === 7) {
        ctx.fillStyle = 'rgba(181, 201, 165, 0.35)';
        ctx.fillRect(44, y - 10, w + 8, 16);
      }
      ctx.fillStyle = idx === 6 || idx === 7 ? 'rgba(6, 77, 59, 0.65)' : 'rgba(36, 39, 34, 0.24)';
      ctx.fillRect(48, y - 5, w, 7);
      y += 22;
    });

    // Subtle geometric diagram box at bottom
    const boxY = 470;
    ctx.strokeStyle = 'rgba(6, 77, 59, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, boxY, 416, 118);

    ctx.beginPath();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.5;
    ctx.moveTo(76, boxY + 84);
    ctx.bezierCurveTo(155, boxY + 30, 260, boxY + 95, 430, boxY + 34);
    ctx.stroke();

    // Footer page number
    ctx.fillStyle = 'rgba(36, 39, 34, 0.5)';
    ctx.font = '500 14px monospace';
    ctx.fillText(`FOLIC · ${pageNumber}`, 48, 628);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function buildDocumentSheetGroup(
  width: number,
  height: number,
  texture: THREE.CanvasTexture,
  clipColor: number
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const radius = 0.08;
  const hw = width / 2;
  const hh = height / 2;

  const sheetShape = new THREE.Shape();
  sheetShape.moveTo(-hw + radius, -hh);
  sheetShape.lineTo(hw - radius, -hh);
  sheetShape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  sheetShape.lineTo(hw, hh - radius);
  sheetShape.quadraticCurveTo(hw, hh, hw - radius, hh);
  sheetShape.lineTo(-hw + radius, hh);
  sheetShape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  sheetShape.lineTo(-hw, -hh + radius);
  sheetShape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);

  const bodyGeo = new THREE.ExtrudeGeometry(sheetShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  bodyGeo.center();

  const paperEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xe8ceaa,
    roughness: 0.88,
    metalness: 0.02,
  });

  const bodyMesh = new THREE.Mesh(bodyGeo, paperEdgeMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // Front printed face
  const faceGeo = new THREE.PlaneGeometry(width - 0.04, height - 0.04);
  const faceMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.82,
    metalness: 0.01,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.z = 0.021;
  faceMesh.receiveShadow = true;
  group.add(faceMesh);

  // Metallic bookmark clip accent (varied roughness/metalness >= 0.25 delta)
  const clipGeo = new THREE.BoxGeometry(0.28, 0.09, 0.055);
  const clipMat = new THREE.MeshStandardMaterial({
    color: clipColor,
    roughness: 0.26,
    metalness: 0.78,
  });
  const clipMesh = new THREE.Mesh(clipGeo, clipMat);
  clipMesh.position.set(hw - 0.34, hh - 0.02, 0.01);
  clipMesh.castShadow = true;
  group.add(clipMesh);

  disposables.push(bodyGeo, paperEdgeMat, faceGeo, faceMat, clipGeo, clipMat, texture);
  return { group, disposables };
}

function buildBotanicalLeafGroup(
  scale: number,
  leafColor: number,
  stemColor: number
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.42, 0.28, 0.48, 0.92, 0, 1.45);
  leafShape.bezierCurveTo(-0.48, 0.92, -0.42, 0.28, 0, 0);

  const bladeGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 14,
  });

  // Gentle organic curvature along the blade
  const posAttr = bladeGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const bend = Math.sin((y / 1.45) * Math.PI) * 0.14 - Math.abs(x) * 0.18;
    posAttr.setZ(i, z + bend);
  }
  bladeGeo.computeVertexNormals();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: leafColor,
    roughness: 0.48,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
  bladeMesh.castShadow = true;
  bladeMesh.receiveShadow = true;
  group.add(bladeMesh);

  // Central stem & midrib via TubeGeometry
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.26, -0.02),
    new THREE.Vector3(0, 0.25, 0.06),
    new THREE.Vector3(0, 0.8, 0.14),
    new THREE.Vector3(0, 1.38, 0.03),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 16, 0.018, 6, false);
  const stemMat = new THREE.MeshStandardMaterial({
    color: stemColor,
    roughness: 0.72,
    metalness: 0.04,
  });
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  stemMesh.castShadow = true;
  group.add(stemMesh);

  group.scale.setScalar(scale);
  disposables.push(bladeGeo, bladeMat, stemGeo, stemMat);
  return { group, disposables };
}

export function BotanicalPaperCanvas({ focusMode, className = '' }: BotanicalPaperCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const focusModeRef = useRef<SceneFocusMode>(focusMode);

  useEffect(() => {
    focusModeRef.current = focusMode;
  }, [focusMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07382E');
    scene.fog = new THREE.FogExp2('#07382E', 0.065);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 45);
    camera.position.set(0.2, 0.3, 7.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Studio warm/cool 3-point botanical lighting
    const hemiLight = new THREE.HemisphereLight(0xb5c9a5, 0x07382e, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.85);
    keyLight.position.set(4.5, 6.2, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb87954, 0.9);
    rimLight.position.set(-5.0, -1.5, -3.5);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [envTexture];
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Master stage group for subtle pointer parallax
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // 3 Layered floating PDF documents
    const docConfigs = [
      {
        title: 'Synthesis of Botanical Systems',
        label: 'CHAPTER 04 · SUMMARY',
        page: 'PAGE 14 / 42',
        accent: '#064D3B',
        clip: 0xb87954,
        pos: new THREE.Vector3(0.05, 0.05, 0.35),
        rot: new THREE.Euler(-0.08, -0.22, 0.05),
        size: [2.05, 2.72] as const,
        phase: 0,
      },
      {
        title: 'Comparative Citation Index',
        label: 'SOURCE CITATIONS',
        page: 'PAGE 08 / 19',
        accent: '#985A40',
        clip: 0xe8ceaa,
        pos: new THREE.Vector3(-1.35, 0.45, -0.75),
        rot: new THREE.Euler(0.1, 0.28, -0.14),
        size: [1.7, 2.26] as const,
        phase: 1.7,
      },
      {
        title: 'Core Concept Flashcards',
        label: 'STUDY DECK · 18 CARDS',
        page: 'PAGE 03 / 12',
        accent: '#064D3B',
        clip: 0x8ca98a,
        pos: new THREE.Vector3(1.42, -0.38, -0.65),
        rot: new THREE.Euler(-0.14, -0.34, 0.16),
        size: [1.62, 2.15] as const,
        phase: 3.1,
      },
    ];

    const sheetNodes: Array<{
      group: THREE.Group;
      basePos: THREE.Vector3;
      baseRot: THREE.Euler;
      phase: number;
    }> = [];

    for (const cfg of docConfigs) {
      const tex = createDocumentTexture(
        cfg.title,
        cfg.label,
        cfg.page,
        cfg.accent,
        maxAnisotropy
      );
      const built = buildDocumentSheetGroup(cfg.size[0], cfg.size[1], tex, cfg.clip);
      built.group.position.copy(cfg.pos);
      built.group.rotation.copy(cfg.rot);
      stageGroup.add(built.group);
      disposables.push(...built.disposables);
      sheetNodes.push({
        group: built.group,
        basePos: cfg.pos.clone(),
        baseRot: cfg.rot.clone(),
        phase: cfg.phase,
      });
    }

    // 4 Procedural botanical leaves
    const leafConfigs = [
      {
        scale: 0.92,
        color: 0x8ca98a,
        stem: 0x985a40,
        pos: new THREE.Vector3(-1.92, -1.05, 0.45),
        rot: new THREE.Euler(0.32, 0.45, -0.58),
        phase: 0.6,
      },
      {
        scale: 0.78,
        color: 0xb5c9a5,
        stem: 0x064d3b,
        pos: new THREE.Vector3(1.85, 0.92, 0.25),
        rot: new THREE.Euler(-0.22, -0.48, 0.68),
        phase: 2.2,
      },
      {
        scale: 0.64,
        color: 0x985a40,
        stem: 0xe8ceaa,
        pos: new THREE.Vector3(0.95, 1.48, -0.35),
        rot: new THREE.Euler(0.4, 0.15, 0.95),
        phase: 4.1,
      },
      {
        scale: 0.72,
        color: 0x064d3b,
        stem: 0xb5c9a5,
        pos: new THREE.Vector3(-0.98, -1.52, -0.25),
        rot: new THREE.Euler(-0.35, 0.25, -1.05),
        phase: 5.0,
      },
    ];

    const leafNodes: Array<{
      group: THREE.Group;
      basePos: THREE.Vector3;
      baseRot: THREE.Euler;
      phase: number;
    }> = [];

    for (const lCfg of leafConfigs) {
      const builtLeaf = buildBotanicalLeafGroup(lCfg.scale, lCfg.color, lCfg.stem);
      builtLeaf.group.position.copy(lCfg.pos);
      builtLeaf.group.rotation.copy(lCfg.rot);
      stageGroup.add(builtLeaf.group);
      disposables.push(...builtLeaf.disposables);
      leafNodes.push({
        group: builtLeaf.group,
        basePos: lCfg.pos.clone(),
        baseRot: lCfg.rot.clone(),
        phase: lCfg.phase,
      });
    }

    // Subtle atmospheric parchment dust motes
    const moteCount = 48;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 8.5;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.0 - 0.5;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xe8ceaa,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    stageGroup.add(motes);
    disposables.push(moteGeo, moteMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();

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

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      const motionFactor = prefersReducedMotion ? 0 : 1;

      // Camera target based on focus mode
      const mode = focusModeRef.current;
      if (mode === 'documents') {
        _targetCamPos.set(0.15, 0.12, 6.2);
        _lookTarget.set(0.05, 0.05, 0.1);
      } else if (mode === 'botanical') {
        _targetCamPos.set(-0.55, -0.2, 6.8);
        _lookTarget.set(-0.15, -0.05, 0);
      } else {
        _targetCamPos.set(0.2, 0.25, 7.6);
        _lookTarget.set(0, 0, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.5, delta);
      camera.lookAt(_lookTarget);

      // Mouse-responsive stage parallax
      stageGroup.rotation.y = THREE.MathUtils.damp(
        stageGroup.rotation.y,
        pointerX * 0.16 * motionFactor,
        4.0,
        delta
      );
      stageGroup.rotation.x = THREE.MathUtils.damp(
        stageGroup.rotation.x,
        -pointerY * 0.1 * motionFactor,
        4.0,
        delta
      );

      // Gentle floating sheet motion
      for (const node of sheetNodes) {
        const t = elapsed * 0.65 + node.phase;
        node.group.position.y = node.basePos.y + Math.sin(t) * 0.08 * motionFactor;
        node.group.rotation.z = node.baseRot.z + Math.cos(t * 0.8) * 0.025 * motionFactor;
        node.group.rotation.y = node.baseRot.y + Math.sin(t * 0.6) * 0.04 * motionFactor;
      }

      // Gentle organic leaf sway
      for (const leaf of leafNodes) {
        const t = elapsed * 0.85 + leaf.phase;
        leaf.group.position.y = leaf.basePos.y + Math.sin(t) * 0.1 * motionFactor;
        leaf.group.rotation.x = leaf.baseRot.x + Math.sin(t * 0.7) * 0.06 * motionFactor;
        leaf.group.rotation.z = leaf.baseRot.z + Math.cos(t * 0.5) * 0.05 * motionFactor;
      }

      motes.rotation.y = elapsed * 0.025 * motionFactor;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      container.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`h-full w-full ${className}`}
      aria-label="Interactive 3D floating documents and botanical leaves"
    />
  );
}
