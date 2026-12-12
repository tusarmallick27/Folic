import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SceneFocusMode = 'overview' | 'documents' | 'insights' | 'botanical';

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

function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(245, 240, 230, 1)');
    grad.addColorStop(0.4, 'rgba(232, 206, 170, 0.55)');
    grad.addColorStop(1, 'rgba(232, 206, 170, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDocumentTexture(
  title: string,
  sectionLabel: string,
  pageNumber: string,
  accentColor: string,
  maxAnisotropy: number,
  variant: 'sheet' | 'cover' = 'sheet',
  isCompact = false
): THREE.CanvasTexture {
  const scale = isCompact ? 0.75 : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(512 * scale);
  canvas.height = Math.round(680 * scale);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(scale, scale);
    ctx.fillStyle = variant === 'cover' ? '#F5EFE2' : '#FAF6ED';
    ctx.fillRect(0, 0, 512, 680);

    // Subtle paper margin border
    ctx.strokeStyle = 'rgba(36, 39, 34, 0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 512 - 48, 680 - 48);

    // Top rule bar
    ctx.fillStyle = accentColor;
    ctx.fillRect(48, 56, 62, 4.5);

    ctx.fillStyle = '#985A40';
    ctx.font = '600 14px sans-serif';
    ctx.fillText(sectionLabel, 48, 88);

    // Editorial title
    ctx.fillStyle = '#242722';
    ctx.font = '600 28px Georgia, serif';
    const words = title.split(' ');
    let line = '';
    let y = 134;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 395) {
        ctx.fillText(line, 48, y);
        line = word;
        y += 35;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, 48, y);
      y += 38;
    }

    ctx.fillStyle = 'rgba(6, 77, 59, 0.2)';
    ctx.fillRect(48, y, 416, 1.5);
    y += 28;

    // Text blocks with highlighted AI citation lines
    const lineWidths = [392, 410, 365, 398, 280, 0, 405, 388, 340, 412, 305];
    lineWidths.forEach((w, idx) => {
      if (w === 0) {
        y += 22;
        return;
      }
      if (idx === 6 || idx === 7) {
        ctx.fillStyle = 'rgba(181, 201, 165, 0.42)';
        ctx.fillRect(44, y - 10, w + 8, 17);
      }
      ctx.fillStyle =
        idx === 6 || idx === 7 ? 'rgba(6, 77, 59, 0.72)' : 'rgba(36, 39, 34, 0.25)';
      ctx.fillRect(48, y - 5, w, 7);
      y += 22;
    });

    // Analytical curve figure inside document
    const boxY = 468;
    ctx.strokeStyle = 'rgba(6, 77, 59, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, boxY, 416, 118);

    ctx.beginPath();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.6;
    ctx.moveTo(76, boxY + 86);
    ctx.bezierCurveTo(155, boxY + 26, 265, boxY + 94, 430, boxY + 32);
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = 'rgba(152, 90, 64, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.moveTo(76, boxY + 60);
    ctx.bezierCurveTo(185, boxY + 95, 290, boxY + 28, 430, boxY + 72);
    ctx.stroke();

    ctx.fillStyle = 'rgba(36, 39, 34, 0.55)';
    ctx.font = '500 13px monospace';
    ctx.fillText(`FOLIC · ${pageNumber}`, 48, 628);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createSummaryCardTexture(
  kicker: string,
  headline: string,
  meta: string,
  bgHex: string,
  fgHex: string,
  accentHex: string,
  maxAnisotropy: number,
  isCompact = false
): THREE.CanvasTexture {
  const scale = isCompact ? 0.75 : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(420 * scale);
  canvas.height = Math.round(260 * scale);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(scale, scale);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 420, 260);

    ctx.strokeStyle = 'rgba(181, 201, 165, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, 420 - 24, 260 - 24);

    ctx.fillStyle = accentHex;
    ctx.fillRect(32, 34, 42, 4);

    ctx.fillStyle = accentHex;
    ctx.font = '600 15px sans-serif';
    ctx.fillText(kicker, 32, 66);

    ctx.fillStyle = fgHex;
    ctx.font = '600 24px Georgia, serif';
    const words = headline.split(' ');
    let line = '';
    let y = 108;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 348) {
        ctx.fillText(line, 32, y);
        line = word;
        y += 30;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, 32, y);
    }

    // Abstract summary bars
    ctx.fillStyle = fgHex;
    ctx.globalAlpha = 0.24;
    ctx.fillRect(32, 178, 320, 6);
    ctx.fillRect(32, 194, 245, 6);
    ctx.globalAlpha = 1;

    ctx.fillStyle = accentHex;
    ctx.font = '500 13px monospace';
    ctx.fillText(meta, 32, 226);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createRoundedSheetShape(width: number, height: number, radius = 0.08): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);
  return shape;
}

function buildDocumentSheetGroup(
  width: number,
  height: number,
  texture: THREE.CanvasTexture,
  clipColor: number
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const bodyGeo = new THREE.ExtrudeGeometry(createRoundedSheetShape(width, height, 0.075), {
    depth: 0.022,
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
  faceMesh.position.z = 0.02;
  faceMesh.receiveShadow = true;
  group.add(faceMesh);

  // Back sheet subtle cream face
  const backMat = new THREE.MeshStandardMaterial({
    color: 0xf5f0e6,
    roughness: 0.86,
    metalness: 0.01,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const backMesh = new THREE.Mesh(faceGeo, backMat);
  backMesh.position.z = -0.02;
  backMesh.rotation.y = Math.PI;
  group.add(backMesh);

  // Metallic folio clip
  const clipGeo = new THREE.BoxGeometry(0.28, 0.085, 0.055);
  const clipMat = new THREE.MeshStandardMaterial({
    color: clipColor,
    roughness: 0.25,
    metalness: 0.82,
  });
  const clipMesh = new THREE.Mesh(clipGeo, clipMat);
  clipMesh.position.set(width / 2 - 0.34, height / 2 - 0.02, 0.01);
  clipMesh.castShadow = true;
  group.add(clipMesh);

  disposables.push(bodyGeo, paperEdgeMat, faceGeo, faceMat, backMat, clipGeo, clipMat, texture);
  return { group, disposables };
}

function buildDimensionalDocumentStack(
  coverTexture: THREE.CanvasTexture
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const width = 1.95;
  const height = 2.52;
  const sheetCount = 6;
  const shape = createRoundedSheetShape(width, height, 0.06);

  const layerGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  layerGeo.center();
  disposables.push(layerGeo);

  const paperColors = [0xd8c3a3, 0xe8ceaa, 0xf0e4cf, 0xf5f0e6, 0xefe3ce, 0xfaf6ed];

  for (let i = 0; i < sheetCount; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: paperColors[i],
      roughness: 0.86,
      metalness: 0.02,
    });
    const sheet = new THREE.Mesh(layerGeo, mat);
    sheet.position.set(
      (i % 2 === 0 ? -1 : 1) * 0.015 * (sheetCount - i),
      i * 0.048,
      -i * 0.012
    );
    sheet.rotation.x = -Math.PI * 0.36;
    sheet.rotation.z = (i - 2.5) * 0.026;
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    group.add(sheet);
    disposables.push(mat);

    if (i === sheetCount - 1) {
      const topFaceGeo = new THREE.PlaneGeometry(width - 0.05, height - 0.05);
      const topFaceMat = new THREE.MeshStandardMaterial({
        map: coverTexture,
        roughness: 0.8,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const topFace = new THREE.Mesh(topFaceGeo, topFaceMat);
      topFace.position.copy(sheet.position);
      topFace.rotation.copy(sheet.rotation);
      topFace.translateZ(0.022);
      topFace.receiveShadow = true;
      group.add(topFace);
      disposables.push(topFaceGeo, topFaceMat, coverTexture);
    }
  }

  // Terracotta folio binder spine accent
  const bandGeo = new THREE.BoxGeometry(0.16, 0.24, 1.55);
  const bandMat = new THREE.MeshStandardMaterial({
    color: 0xb87954,
    roughness: 0.32,
    metalness: 0.68,
  });
  const bandMesh = new THREE.Mesh(bandGeo, bandMat);
  bandMesh.position.set(-0.92, 0.14, 0.02);
  bandMesh.rotation.x = 0.44;
  bandMesh.castShadow = true;
  group.add(bandMesh);
  disposables.push(bandGeo, bandMat);

  return { group, disposables };
}

function buildSummaryCardGroup(
  texture: THREE.CanvasTexture,
  edgeColor: number
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const w = 1.24;
  const h = 0.76;
  const geo = new THREE.ExtrudeGeometry(createRoundedSheetShape(w, h, 0.055), {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.center();

  const edgeMat = new THREE.MeshStandardMaterial({
    color: edgeColor,
    roughness: 0.65,
    metalness: 0.08,
  });
  const body = new THREE.Mesh(geo, edgeMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const faceGeo = new THREE.PlaneGeometry(w - 0.03, h - 0.03);
  const faceMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.72,
    metalness: 0.03,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.z = 0.017;
  group.add(face);

  disposables.push(geo, edgeMat, faceGeo, faceMat, texture);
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

function buildAbstractAiEmblem(): {
  group: THREE.Group;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
  core: THREE.Mesh;
  disposables: Array<{ dispose: () => void }>;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const coreGeo = new THREE.OctahedronGeometry(0.24, 0);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8ceaa,
    roughness: 0.18,
    metalness: 0.88,
    clearcoat: 0.8,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.castShadow = true;
  group.add(core);

  const ringAGeo = new THREE.TorusGeometry(0.42, 0.014, 12, 48);
  const ringAMat = new THREE.MeshStandardMaterial({
    color: 0xb5c9a5,
    roughness: 0.28,
    metalness: 0.75,
  });
  const ringA = new THREE.Mesh(ringAGeo, ringAMat);
  ringA.rotation.x = Math.PI * 0.36;
  group.add(ringA);

  const ringBGeo = new THREE.TorusGeometry(0.54, 0.011, 12, 48);
  const ringBMat = new THREE.MeshStandardMaterial({
    color: 0xb87954,
    roughness: 0.3,
    metalness: 0.76,
  });
  const ringB = new THREE.Mesh(ringBGeo, ringBMat);
  ringB.rotation.y = Math.PI * 0.34;
  group.add(ringB);

  disposables.push(coreGeo, coreMat, ringAGeo, ringAMat, ringBGeo, ringBMat);
  return { group, ringA, ringB, core, disposables };
}

function buildKnowledgeTriad(): {
  group: THREE.Group;
  disposables: Array<{ dispose: () => void }>;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const points = [
    new THREE.Vector3(-0.32, 0.14, 0),
    new THREE.Vector3(0.24, 0.32, 0.12),
    new THREE.Vector3(0.08, -0.26, -0.08),
  ];

  const nodeGeo = new THREE.SphereGeometry(0.068, 16, 16);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xe8ceaa,
    roughness: 0.24,
    metalness: 0.82,
  });
  disposables.push(nodeGeo, nodeMat);

  for (const pt of points) {
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    node.position.copy(pt);
    node.castShadow = true;
    group.add(node);
  }

  const linkMat = new THREE.MeshStandardMaterial({
    color: 0x8ca98a,
    roughness: 0.45,
    metalness: 0.35,
  });
  disposables.push(linkMat);

  const pairs: Array<[THREE.Vector3, THREE.Vector3]> = [
    [points[0], points[1]],
    [points[1], points[2]],
    [points[2], points[0]],
  ];

  for (const [a, b] of pairs) {
    const curve = new THREE.LineCurve3(a, b);
    const tubeGeo = new THREE.TubeGeometry(curve, 4, 0.012, 6, false);
    const tube = new THREE.Mesh(tubeGeo, linkMat);
    group.add(tube);
    disposables.push(tubeGeo);
  }

  return { group, disposables };
}

export function BotanicalPaperCanvas({ focusMode, className = '' }: BotanicalPaperCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const focusModeRef = useRef<SceneFocusMode>(focusMode);
  const triggerRenderRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = React.useState(false);

  useEffect(() => {
    focusModeRef.current = focusMode;
    triggerRenderRef.current?.();
  }, [focusMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCompactViewport = window.innerWidth < 768;
    const isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 540;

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

    const camera = new THREE.PerspectiveCamera(
      isCompactViewport ? 43 : 37,
      width / height,
      0.1,
      45
    );
    camera.position.set(0.25, 0.35, isCompactViewport ? 8.8 : 7.8);

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isCompactViewport ? 1.5 : 2)
    );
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

    // Natural warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0xb5c9a5, 0x07382e, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2dc, 1.9);
    keyLight.position.set(4.5, 6.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = isCompactViewport ? 512 : 1024;
    keyLight.shadow.mapSize.height = isCompactViewport ? 512 : 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb87954, 0.95);
    rimLight.position.set(-5.0, -1.5, -3.2);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [envTexture];
    const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Grounding soft shadow catcher beneath the document stack
    const shadowPlaneGeo = new THREE.PlaneGeometry(7.5, 7.5);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.28 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.75, 0);
    shadowPlane.receiveShadow = true;
    stageGroup.add(shadowPlane);
    disposables.push(shadowPlaneGeo, shadowPlaneMat);

    // 1. Dimensional Document Stack (grounded focal anchor)
    const stackCoverTex = createDocumentTexture(
      'Botanical Knowledge Monograph',
      'FOLIO ARCHIVE · 42 PAGES',
      'INDEX 01',
      '#064D3B',
      maxAnisotropy,
      'cover',
      isCompactViewport
    );
    const stackBuilt = buildDimensionalDocumentStack(stackCoverTex);
    stackBuilt.group.position.set(-0.35, -1.18, -0.35);
    stackBuilt.group.rotation.y = 0.28;
    stageGroup.add(stackBuilt.group);
    disposables.push(...stackBuilt.disposables);

    // 2. Floating PDF Sheets & Layered Paper Documents
    const sheetConfigs: Array<{
      title: string;
      label: string;
      page: string;
      accent: string;
      clip: number;
      pos: THREE.Vector3;
      rot: THREE.Euler;
      size: [number, number];
      phase: number;
    }> = [
      {
        title: 'Synthesis of Complex Systems',
        label: 'CHAPTER 04 · EXECUTIVE BRIEF',
        page: 'PAGE 14 / 42',
        accent: '#064D3B',
        clip: 0xb87954,
        pos: new THREE.Vector3(0.18, 0.42, 0.55),
        rot: new THREE.Euler(-0.08, -0.24, 0.05),
        size: [1.96, 2.58],
        phase: 0,
      },
      {
        title: 'Comparative Citation Index',
        label: 'SOURCE CITATIONS',
        page: 'PAGE 08 / 19',
        accent: '#985A40',
        clip: 0xe8ceaa,
        pos: new THREE.Vector3(-1.45, 0.72, -0.58),
        rot: new THREE.Euler(0.1, 0.3, -0.14),
        size: [1.58, 2.08],
        phase: 1.7,
      },
    ];

    if (!isCompactViewport) {
      sheetConfigs.push({
        title: 'Layered Structural Notes',
        label: 'CONCEPT EXTRACTION',
        page: 'PAGE 22 / 42',
        accent: '#064D3B',
        clip: 0x8ca98a,
        pos: new THREE.Vector3(1.52, -0.15, -0.78),
        rot: new THREE.Euler(-0.14, -0.36, 0.14),
        size: [1.46, 1.94],
        phase: 3.1,
      });
    }

    const floatingNodes: Array<{
      group: THREE.Object3D;
      basePos: THREE.Vector3;
      baseRot: THREE.Euler;
      phase: number;
      ampY: number;
      ampRot: number;
    }> = [];

    for (const cfg of sheetConfigs) {
      const tex = createDocumentTexture(
        cfg.title,
        cfg.label,
        cfg.page,
        cfg.accent,
        maxAnisotropy,
        'sheet',
        isCompactViewport
      );
      const built = buildDocumentSheetGroup(cfg.size[0], cfg.size[1], tex, cfg.clip);
      built.group.position.copy(cfg.pos);
      built.group.rotation.copy(cfg.rot);
      stageGroup.add(built.group);
      disposables.push(...built.disposables);
      floatingNodes.push({
        group: built.group,
        basePos: cfg.pos.clone(),
        baseRot: cfg.rot.clone(),
        phase: cfg.phase,
        ampY: 0.085,
        ampRot: 0.032,
      });
    }

    // 3. Small Floating Summary Cards
    const summaryCardConfigs = [
      {
        kicker: 'INSTANT SUMMARY',
        headline: '3 Core Findings Extracted',
        meta: '94% CONFIDENCE · P. 14',
        bg: '#064D3B',
        fg: '#F5F0E6',
        accent: '#E8CEAA',
        edge: 0x8ca98a,
        pos: new THREE.Vector3(1.48, 0.92, 0.42),
        rot: new THREE.Euler(0.08, -0.32, -0.06),
        phase: 1.1,
      },
      {
        kicker: 'CITATION VERIFIED',
        headline: 'Primary Method Section 2.4',
        meta: 'SOURCE LINKED · P. 08',
        bg: '#FAF6ED',
        fg: '#242722',
        accent: '#985A40',
        edge: 0xe8ceaa,
        pos: new THREE.Vector3(-1.35, -0.58, 0.65),
        rot: new THREE.Euler(-0.08, 0.28, 0.07),
        phase: 2.6,
      },
    ];

    if (!isCompactViewport) {
      summaryCardConfigs.push({
        kicker: 'STUDY FLASHCARD',
        headline: 'Active Recall Ready',
        meta: 'DECK · 18 CARDS',
        bg: '#E8CEAA',
        fg: '#242722',
        accent: '#064D3B',
        edge: 0xb87954,
        pos: new THREE.Vector3(1.18, -1.08, 0.72),
        rot: new THREE.Euler(-0.12, -0.22, 0.04),
        phase: 3.9,
      });
    }

    for (const sc of summaryCardConfigs) {
      const tex = createSummaryCardTexture(
        sc.kicker,
        sc.headline,
        sc.meta,
        sc.bg,
        sc.fg,
        sc.accent,
        maxAnisotropy,
        isCompactViewport
      );
      const card = buildSummaryCardGroup(tex, sc.edge);
      card.group.position.copy(sc.pos);
      card.group.rotation.copy(sc.rot);
      stageGroup.add(card.group);
      disposables.push(...card.disposables);
      floatingNodes.push({
        group: card.group,
        basePos: sc.pos.clone(),
        baseRot: sc.rot.clone(),
        phase: sc.phase,
        ampY: 0.095,
        ampRot: 0.04,
      });
    }

    // 4. Floating Botanical Leaves
    const leafConfigs = [
      {
        scale: 0.92,
        color: 0x8ca98a,
        stem: 0x985a40,
        pos: new THREE.Vector3(-2.02, -0.98, 0.35),
        rot: new THREE.Euler(0.32, 0.45, -0.58),
        phase: 0.6,
      },
      {
        scale: 0.78,
        color: 0xb5c9a5,
        stem: 0x064d3b,
        pos: new THREE.Vector3(1.98, 1.25, -0.1),
        rot: new THREE.Euler(-0.22, -0.48, 0.68),
        phase: 2.2,
      },
      {
        scale: 0.68,
        color: 0x985a40,
        stem: 0xe8ceaa,
        pos: new THREE.Vector3(-0.75, 1.58, -0.25),
        rot: new THREE.Euler(0.4, 0.15, 0.95),
        phase: 4.1,
      },
    ];

    if (!isCompactViewport) {
      leafConfigs.push(
        {
          scale: 0.72,
          color: 0x064d3b,
          stem: 0xb5c9a5,
          pos: new THREE.Vector3(0.45, -1.55, 0.32),
          rot: new THREE.Euler(-0.35, 0.25, -1.05),
          phase: 5.0,
        },
        {
          scale: 0.56,
          color: 0xb87954,
          stem: 0xe8ceaa,
          pos: new THREE.Vector3(-2.1, 0.95, -0.45),
          rot: new THREE.Euler(0.28, -0.35, -0.75),
          phase: 3.4,
        }
      );
    }

    for (const lCfg of leafConfigs) {
      const builtLeaf = buildBotanicalLeafGroup(lCfg.scale, lCfg.color, lCfg.stem);
      builtLeaf.group.position.copy(lCfg.pos);
      builtLeaf.group.rotation.copy(lCfg.rot);
      stageGroup.add(builtLeaf.group);
      disposables.push(...builtLeaf.disposables);
      floatingNodes.push({
        group: builtLeaf.group,
        basePos: lCfg.pos.clone(),
        baseRot: lCfg.rot.clone(),
        phase: lCfg.phase,
        ampY: 0.1,
        ampRot: 0.055,
      });
    }

    // 5. Abstract AI Symbols
    const aiEmblem = buildAbstractAiEmblem();
    aiEmblem.group.position.set(1.02, 1.56, 0.22);
    stageGroup.add(aiEmblem.group);
    disposables.push(...aiEmblem.disposables);
    floatingNodes.push({
      group: aiEmblem.group,
      basePos: aiEmblem.group.position.clone(),
      baseRot: aiEmblem.group.rotation.clone(),
      phase: 1.4,
      ampY: 0.08,
      ampRot: 0.02,
    });

    let triadGroup: THREE.Group | null = null;
    if (!isCompactViewport) {
      const triad = buildKnowledgeTriad();
      triad.group.position.set(-1.72, 0.15, 0.72);
      stageGroup.add(triad.group);
      disposables.push(...triad.disposables);
      triadGroup = triad.group;
      floatingNodes.push({
        group: triad.group,
        basePos: triad.group.position.clone(),
        baseRot: triad.group.rotation.clone(),
        phase: 2.9,
        ampY: 0.07,
        ampRot: 0.03,
      });
    }

    // 6. Subtle Knowledge Particles
    const moteCount = isCompactViewport ? 24 : 56;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 7.8;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.6;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 3.8 - 0.3;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteTexture = createSoftParticleTexture();
    const moteMat = new THREE.PointsMaterial({
      map: moteTexture,
      color: 0xe8ceaa,
      size: 0.13,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    stageGroup.add(motes);
    disposables.push(moteGeo, moteMat, moteTexture);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (isCompactViewport || e.pointerType !== 'mouse') return;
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

    function applyCameraFocus(delta: number, snap = false) {
      const mode = focusModeRef.current;
      const baseZ = isCompactViewport ? 8.8 : 7.8;

      if (mode === 'documents') {
        _targetCamPos.set(-0.1, 0.25, baseZ - 1.25);
        _lookTarget.set(-0.05, 0.05, 0.1);
      } else if (mode === 'insights') {
        _targetCamPos.set(0.85, 0.4, baseZ - 1.1);
        _lookTarget.set(0.35, 0.1, 0.25);
      } else if (mode === 'botanical') {
        _targetCamPos.set(-0.65, -0.25, baseZ - 0.75);
        _lookTarget.set(-0.2, -0.05, 0);
      } else {
        _targetCamPos.set(0.25, 0.35, baseZ);
        _lookTarget.set(0, 0, 0);
      }

      if (snap) {
        camera.position.copy(_targetCamPos);
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.5, delta);
      }
      camera.lookAt(_lookTarget);
    }

    function renderSingleFrame() {
      if (disposed) return;
      applyCameraFocus(0.016, true);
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
      const motionFactor = prefersReducedMotion ? 0 : 1;

      applyCameraFocus(delta, prefersReducedMotion);

      // Mouse-responsive parallax
      stageGroup.rotation.y = THREE.MathUtils.damp(
        stageGroup.rotation.y,
        pointerX * 0.18 * motionFactor,
        4.0,
        delta
      );
      stageGroup.rotation.x = THREE.MathUtils.damp(
        stageGroup.rotation.x,
        -pointerY * 0.11 * motionFactor,
        4.0,
        delta
      );

      for (const node of floatingNodes) {
        const t = elapsed * 0.68 + node.phase;
        node.group.position.y = node.basePos.y + Math.sin(t) * node.ampY * motionFactor;
        node.group.rotation.z = node.baseRot.z + Math.cos(t * 0.8) * node.ampRot * motionFactor;
        node.group.rotation.y = node.baseRot.y + Math.sin(t * 0.6) * node.ampRot * motionFactor;
      }

      // Abstract AI emblem orbital motion
      aiEmblem.core.rotation.y = elapsed * 0.45 * motionFactor;
      aiEmblem.ringA.rotation.z = elapsed * 0.38 * motionFactor;
      aiEmblem.ringB.rotation.x = elapsed * 0.3 * motionFactor;

      if (triadGroup) {
        triadGroup.rotation.y = elapsed * 0.25 * motionFactor;
      }

      motes.rotation.y = elapsed * 0.03 * motionFactor;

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

      for (const item of disposables) {
        item.dispose();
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
        aria-label="Botanical PDF document composition"
      >
        <svg viewBox="0 0 280 280" className="h-64 w-64 drop-shadow-[0_24px_38px_rgba(4,24,18,0.45)]" fill="none">
          <rect x="44" y="42" width="144" height="190" rx="16" transform="rotate(-10 44 42)" fill="#8CA98A" />
          <rect x="64" y="34" width="144" height="190" rx="16" transform="rotate(-3 64 34)" fill="#E8CEAA" />
          <rect x="78" y="28" width="144" height="190" rx="16" fill="#FAF6ED" />
          <rect x="100" y="58" width="54" height="6" rx="3" fill="#064D3B" />
          <rect x="100" y="78" width="96" height="5" rx="2.5" fill="#242722" fillOpacity="0.22" />
          <rect x="100" y="92" width="82" height="5" rx="2.5" fill="#242722" fillOpacity="0.18" />
          <path d="M100 176C100 144 122 122 156 120C152 152 130 172 100 176Z" fill="#8CA98A" fillOpacity="0.35" stroke="#064D3B" strokeWidth="1.6" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`h-full w-full ${className}`}
      aria-label="Interactive 3D composition of floating PDF documents, dimensional stack, summary cards, botanical leaves, and AI symbols"
    />
  );
}

export default BotanicalPaperCanvas;
