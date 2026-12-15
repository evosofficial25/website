"use client";
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import Keyboard from '../models/Keyboard';
import Mouse from '@/models/Mouse';
import PCCabinet from '@/models/PCCabinet';
import TableClock from '@/models/TableClock';

function createFabricTexture(baseHex = '#a8aab0', speckHex = '#8d9096') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const n = ((x * 73856093) ^ (y * 19349663)) & 255;
      ctx.fillStyle = n > 140 ? speckHex : n < 70 ? '#bfc1c7' : baseHex;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);
  ctx.fillStyle = '#d8bc94';
  ctx.fillRect(0, 0, 256, 256);

  const planks = 8;
  const pw = 256 / planks;
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d5b68c' : '#dec29b';
    ctx.fillRect(i * pw, 0, pw - 1, 256);
    ctx.fillStyle = 'rgba(130, 96, 56, 0.14)';
    for (let s = 0; s < 12; s++) {
      const sx = i * pw + ((s * 17) % (pw - 4));
      ctx.fillRect(sx, 0, 1.5, 256);
    }
    ctx.fillStyle = '#b9986d';
    ctx.fillRect((i + 1) * pw - 1, 0, 1, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const IDENTITY_MATRIX_3D = 'matrix3d(1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1)';

function computeQuadMatrix3d(
  w: number,
  h: number,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number }
) {
  const src = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const dst = [p0, p1, p2, p3];

  const A: number[][] = [];
  const rhs: number[] = [];

  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const { x: u, y: v } = dst[i];

    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    rhs.push(u);

    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    rhs.push(v);
  }

  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(A[col][col]);
    for (let row = col + 1; row < n; row++) {
      const val = Math.abs(A[row][col]);
      if (val > maxVal) {
        maxVal = val;
        pivotRow = row;
      }
    }

    if (maxVal < 1e-12) return IDENTITY_MATRIX_3D;

    if (pivotRow !== col) {
      [A[col], A[pivotRow]] = [A[pivotRow], A[col]];
      [rhs[col], rhs[pivotRow]] = [rhs[pivotRow], rhs[col]];
    }

    const pivot = A[col][col];
    for (let k = col; k < n; k++) A[col][k] /= pivot;
    rhs[col] /= pivot;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      if (factor === 0) continue;
      for (let k = col; k < n; k++) A[row][k] -= factor * A[col][k];
      rhs[row] -= factor * rhs[col];
    }
  }

  const [a, b, c, d, e, f, g, hCoeff] = rhs;
  const m = [a, d, 0, g, b, e, 0, hCoeff, 0, 0, 1, 0, c, f, 0, 1];

  return `matrix3d(${m
    .map((val) => (Object.is(val, -0) || !Number.isFinite(val) ? 0 : Number(val.toFixed(9))))
    .join(',')})`;
}

interface OfficeScrollSceneProps {
  MonitorScreenComponent?: React.ComponentType<any> | React.ReactElement;
  monitorScreenProps?: Record<string, any>;
  screenLogicalWidth?: number;
  screenLogicalHeight?: number;
  scrollHeightVh?: number;
  smoothness?: number;
  className?: string;
  fullScreenRedirectPath?: string;
  lockFullScreenOnEnd?: boolean;
  fullScreenMorphMs?: number;
}

export default function OfficeScrollScene({
  MonitorScreenComponent,
  monitorScreenProps = {},
  screenLogicalWidth = 1920,
  screenLogicalHeight = 800,
  scrollHeightVh = 320,
  smoothness = 0.14,
  className = '',
  fullScreenRedirectPath,
  lockFullScreenOnEnd = false,
  fullScreenMorphMs = 700,
}: OfficeScrollSceneProps) {
  const router = useRouter();
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const screenOverlayRef = useRef<HTMLDivElement | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const isFullScreenRef = useRef(false);
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    const trackEl = scrollTrackRef.current;
    const hostEl = canvasHostRef.current;
    const overlayEl = screenOverlayRef.current;
    if (!trackEl || !hostEl || !overlayEl) return;

    let width = hostEl.clientWidth || window.innerWidth;
    let height = hostEl.clientHeight || window.innerHeight;
    let trackTop = 0;
    let scrollableDist = 1;
    let lockedScrollY = 0;

    function measureScrollBounds() {
      const rect = trackEl!.getBoundingClientRect();
      trackTop = rect.top + window.scrollY;
      scrollableDist = Math.max(1, rect.height - window.innerHeight);
    }

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    hostEl.innerHTML = '';
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dfd6ec');

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 50);

    scene.add(new THREE.HemisphereLight('#f8f4ff', '#cbbde0', 0.9));

    const keyLight = new THREE.DirectionalLight('#fffdf9', 1.8);
    keyLight.position.set(4.2, 6.2, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const shadowExtent = 4.5;
    keyLight.shadow.camera.left = -shadowExtent;
    keyLight.shadow.camera.right = shadowExtent;
    keyLight.shadow.camera.top = shadowExtent;
    keyLight.shadow.camera.bottom = -shadowExtent;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#e8e0f7', 0.65);
    fillLight.position.set(-5.0, 3.5, 2.5);
    scene.add(fillLight);

    const fabricTex = createFabricTexture('#a5a8b0', '#898c94');
    const rugTex = createFabricTexture('#cfc5b4', '#b5aa97');
    const woodTex = createWoodTexture();

    const matteWhiteMat = new THREE.MeshStandardMaterial({ color: '#f3f4f6', roughness: 0.72, metalness: 0.04 });
    const lightGrayMat = new THREE.MeshStandardMaterial({ color: '#c8ccd2', roughness: 0.58, metalness: 0.1 });
    const darkGrayMat = new THREE.MeshStandardMaterial({ color: '#434957', roughness: 0.45, metalness: 0.15 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#2b2f38', roughness: 0.4, metalness: 0.75 });
    const aluMat = new THREE.MeshStandardMaterial({ color: '#cfd4dc', roughness: 0.28, metalness: 0.88 });
    const fabricMat = new THREE.MeshStandardMaterial({ map: fabricTex, roughness: 0.92, metalness: 0.02 });
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65, metalness: 0.05 });

    const workspace = new THREE.Group();
    scene.add(workspace);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.06, 3.6), woodMat);
    plinth.position.set(0.15, -0.03, 0.15);
    plinth.receiveShadow = true;
    workspace.add(plinth);

    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.02, 1.75),
      new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 })
    );
    rug.position.set(0.1, 0.01, 0.55);
    rug.receiveShadow = true;
    workspace.add(rug);

    const deskTopY = 0.76;
    const deskThick = 0.045;

    const mainDesk = new THREE.Mesh(new THREE.BoxGeometry(2.7, deskThick, 0.78), matteWhiteMat);
    mainDesk.position.set(-0.2, deskTopY - deskThick / 2, -0.45);
    mainDesk.castShadow = true;
    mainDesk.receiveShadow = true;
    workspace.add(mainDesk);

    const wingDesk = new THREE.Mesh(new THREE.BoxGeometry(0.78, deskThick, 1.35), matteWhiteMat);
    wingDesk.position.set(0.76, deskTopY - deskThick / 2, 0.14);
    wingDesk.castShadow = true;
    wingDesk.receiveShadow = true;
    workspace.add(wingDesk);

    function createPedestal(x: number, z: number) {
      const group = new THREE.Group();
      const h = deskTopY - deskThick;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, h, 0.68), lightGrayMat);
      body.position.y = h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      let curY = h - 0.02;
      [0.16, 0.18, 0.3].forEach((dh) => {
        curY -= dh / 2;
        const front = new THREE.Mesh(new THREE.BoxGeometry(0.49, dh - 0.012, 0.02), lightGrayMat);
        front.position.set(0, curY, 0.345);
        group.add(front);

        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.025), aluMat);
        pull.position.set(0, curY + dh * 0.25, 0.355);
        group.add(pull);
        curY -= dh / 2;
      });

      group.position.set(x, 0, z);
      return group;
    }

    workspace.add(createPedestal(-1.15, -0.45));
    workspace.add(createPedestal(0.76, 0.42));

    const wallGroup = new THREE.Group();
    const panelW = 1.32;
    const panelH = 1.28;
    const panelT = 0.06;

    for (let i = 0; i < 2; i++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(panelT, panelH, panelW), fabricMat);
      panel.position.set(-1.56, panelH / 2, -0.66 + i * panelW);
      panel.castShadow = true;
      panel.receiveShadow = true;
      wallGroup.add(panel);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(panelT + 0.015, 0.03, panelW), lightGrayMat);
      trim.position.set(-1.56, panelH, -0.66 + i * panelW);
      wallGroup.add(trim);
    }

    const cardMat = new THREE.MeshStandardMaterial({ color: '#faf8f5', roughness: 0.85 });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const card = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.16, 0.12), cardMat);
        card.position.set(-1.52, 1.28 - r * 0.2, -1.05 + c * 0.16);
        card.rotation.z = (r + c) % 2 === 0 ? 0.04 : -0.04;
        wallGroup.add(card);
      }
    }
    workspace.add(wallGroup);

    const monitorGroup = new THREE.Group();
    const screenW = 1.08;
    const screenH = 0.45;
    const bezelT = 0.025;

    const monitorBody = new THREE.Mesh(new THREE.BoxGeometry(screenW + 0.03, screenH + 0.03, bezelT), darkMetalMat);
    monitorBody.castShadow = true;
    monitorGroup.add(monitorBody);

    const screenPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW, screenH),
      new THREE.MeshBasicMaterial({ color: '#eef1f8' })
    );
    screenPlane.position.z = bezelT / 2 + 0.001;
    monitorGroup.add(screenPlane);

    const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.02, 20), darkMetalMat);
    armBase.position.set(-0.22, deskTopY + 0.01, -0.68);
    workspace.add(armBase);

    const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.34, 14), darkMetalMat);
    armPost.position.set(-0.22, deskTopY + 0.18, -0.68);
    workspace.add(armPost);

    monitorGroup.position.set(-0.22, deskTopY + 0.36, -0.56);
    monitorGroup.rotation.y = 0.14;
    workspace.add(monitorGroup);

    const pc = PCCabinet({
      position: [0.7, deskTopY + 0.48 / 2, -0.54],
    });
    pc.traverse((obj: THREE.Object3D) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    workspace.add(pc);

    workspace.add(Keyboard({ position: [-0.2, deskTopY + 0.011, -0.24], darkMetalMat }));
    workspace.add(Mouse({ position: [0.12, deskTopY + 0.01, -0.24] }));

    const chairGroup = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.48), lightGrayMat);
    seat.position.set(0, 0.47, 0);
    seat.castShadow = true;
    chairGroup.add(seat);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.035), darkGrayMat);
    backrest.position.set(0, 0.78, 0.22);
    backrest.rotation.x = -0.1;
    backrest.castShadow = true;
    chairGroup.add(backrest);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.34, 14), aluMat);
    stem.position.y = 0.28;
    chairGroup.add(stem);

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.32), aluMat);
      leg.position.set(Math.sin(angle) * 0.15, 0.1, Math.cos(angle) * 0.15);
      leg.rotation.y = angle;
      chairGroup.add(leg);

      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 14), darkMetalMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.rotation.y = angle;
      wheel.position.set(Math.sin(angle) * 0.3, 0.032, Math.cos(angle) * 0.3);
      chairGroup.add(wheel);
    }

    chairGroup.position.set(-0.08, 0, 0.38);
    chairGroup.rotation.y = 0.28;
    workspace.add(chairGroup);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.015, 16), matteWhiteMat);
    lampBase.position.set(-0.95, deskTopY + 0.008, -0.25);
    workspace.add(lampBase);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 12), matteWhiteMat);
    lampStem.position.set(-0.95, deskTopY + 0.19, -0.25);
    workspace.add(lampStem);

    const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.05), matteWhiteMat);
    lampHead.position.set(-0.82, deskTopY + 0.37, -0.25);
    workspace.add(lampHead);

    workspace.add(TableClock({ position: [-0.62, deskTopY + 0.038, -0.32] }));

    const potMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });
    const plantMat = new THREE.MeshStandardMaterial({ color: '#5f8d68', roughness: 0.75 });
    [
      [-0.78, -0.45],
      [-0.64, -0.46],
      [0.18, -0.48],
    ].forEach(([px, pz], idx) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.065, 14), potMat);
      pot.position.set(px, deskTopY + 0.033, pz);
      workspace.add(pot);

      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036 + (idx % 2) * 0.006, 0), plantMat);
      foliage.position.set(px, deskTopY + 0.075, pz);
      workspace.add(foliage);
    });

    const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.16), cardMat);
    notebook.position.set(0.68, deskTopY + 0.009, 0.05);
    notebook.rotation.y = 0.12;
    workspace.add(notebook);

    const startCamPos = new THREE.Vector3(2.45, 1.58, 2.35);
    const startTarget = new THREE.Vector3(-0.15, 0.85, -0.32);

    const endCamPos = new THREE.Vector3();
    const endTarget = new THREE.Vector3();

    const scratchPos = new THREE.Vector3();
    const scratchQuat = new THREE.Quaternion();
    const scratchNormal = new THREE.Vector3();
    const scratchCamToScreen = new THREE.Vector3();
    const scratchCorner = new THREE.Vector3();
    const curTarget = new THREE.Vector3();

    const projectedQuad = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    const viewportQuad = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    const morphFromQuad = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    const morphQuad = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];

    type Phase = 'camera' | 'expanding' | 'full' | 'collapsing';
    let phase: Phase = 'camera';
    let morphStartTime = 0;

    function recomputeEndCamera() {
      monitorGroup.updateWorldMatrix(true, false);
      screenPlane.getWorldPosition(scratchPos);
      screenPlane.getWorldQuaternion(scratchQuat);
      scratchNormal.set(0, 0, 1).applyQuaternion(scratchQuat).normalize();

      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      const distV = (screenH * 0.5) / Math.tan(vFov / 2);
      const distH = (screenW * 0.5) / Math.tan(hFov / 2);
      const endDistance = Math.max(distV, distH);

      endCamPos.copy(scratchPos).addScaledVector(scratchNormal, endDistance);
      endTarget.copy(scratchPos);
    }

    const halfW = screenW / 2;
    const halfH = screenH / 2;
    const localCorners = [
      new THREE.Vector3(-halfW, halfH, 0),
      new THREE.Vector3(halfW, halfH, 0),
      new THREE.Vector3(halfW, -halfH, 0),
      new THREE.Vector3(-halfW, -halfH, 0),
    ];

    overlayEl.style.width = `${screenLogicalWidth}px`;
    overlayEl.style.height = `${screenLogicalHeight}px`;
    overlayEl.style.transformOrigin = '0 0';
    overlayEl.style.willChange = 'transform';

    let prevTransform = '';
    let prevPointerEvents = '';
    let prevOpacity = '';

    function syncViewportQuad() {
      viewportQuad[0].x = 0;
      viewportQuad[0].y = 0;
      viewportQuad[1].x = width;
      viewportQuad[1].y = 0;
      viewportQuad[2].x = width;
      viewportQuad[2].y = height;
      viewportQuad[3].x = 0;
      viewportQuad[3].y = height;
    }

    function applyQuadWithSize(quad: { x: number; y: number }[], logicalW: number, logicalH: number) {
      if (!overlayEl) return;
      const nextTransform = computeQuadMatrix3d(logicalW, logicalH, quad[0], quad[1], quad[2], quad[3]);
      if (nextTransform !== prevTransform) {
        overlayEl.style.transform = nextTransform;
        prevTransform = nextTransform;
      }
    }

    /** Project the 4 corners of the 3D screen plane into viewport pixels using the current camera. */
    function computeProjectedQuad(): boolean {
      screenPlane.updateWorldMatrix(true, false);
      camera.updateMatrixWorld();
      screenPlane.getWorldPosition(scratchPos);
      screenPlane.getWorldQuaternion(scratchQuat);
      scratchNormal.set(0, 0, 1).applyQuaternion(scratchQuat).normalize();
      scratchCamToScreen.subVectors(scratchPos, camera.position);
      if (scratchCamToScreen.dot(scratchNormal) > 0) return false;

      for (let i = 0; i < 4; i++) {
        scratchCorner.copy(localCorners[i]).applyMatrix4(screenPlane.matrixWorld).project(camera);
        projectedQuad[i].x = (scratchCorner.x * 0.5 + 0.5) * width;
        projectedQuad[i].y = (-scratchCorner.y * 0.5 + 0.5) * height;
      }
      return true;
    }

    function updateScreenOverlay(easedProgress: number) {
      if (!overlayEl) return;

      if (!computeProjectedQuad()) {
        if (prevOpacity !== '0') {
          overlayEl.style.opacity = '0';
          prevOpacity = '0';
        }
        if (prevPointerEvents !== 'none') {
          overlayEl.style.pointerEvents = 'none';
          prevPointerEvents = 'none';
        }
        return;
      }

      if (prevOpacity !== '1') {
        overlayEl.style.opacity = '1';
        prevOpacity = '1';
      }

      const nextPointer = easedProgress > 0.92 ? 'auto' : 'none';
      if (nextPointer !== prevPointerEvents) {
        overlayEl.style.pointerEvents = nextPointer;
        prevPointerEvents = nextPointer;
      }

      applyQuadWithSize(projectedQuad, screenLogicalWidth, screenLogicalHeight);
    }

    /** Interpolate logical size + 4-corner quad from (fromQuad, fromW, fromH) to (toQuad, toW, toH). */
    function stepMorph(
      now: number,
      fromQuad: { x: number; y: number }[],
      toQuad: { x: number; y: number }[],
      fromW: number,
      fromH: number,
      toW: number,
      toH: number
    ): boolean {
      if (!overlayEl) return true;
      syncViewportQuad();

      const raw = THREE.MathUtils.clamp(
        (now - morphStartTime) / Math.max(1, fullScreenMorphMs),
        0,
        1
      );
      const e = easeInOutCubic(raw);

      const logicalW = THREE.MathUtils.lerp(fromW, toW, e);
      const logicalH = THREE.MathUtils.lerp(fromH, toH, e);
      overlayEl.style.width = `${logicalW}px`;
      overlayEl.style.height = `${logicalH}px`;

      for (let i = 0; i < 4; i++) {
        morphQuad[i].x = fromQuad[i].x + (toQuad[i].x - fromQuad[i].x) * e;
        morphQuad[i].y = fromQuad[i].y + (toQuad[i].y - fromQuad[i].y) * e;
      }

      applyQuadWithSize(morphQuad, logicalW, logicalH);
      return raw >= 1;
    }

    function beginMorph(now: number) {
      if (phase !== 'camera' || !overlayEl) return;
      phase = 'expanding';
      morphStartTime = now;

      syncViewportQuad();
      for (let i = 0; i < 4; i++) {
        morphFromQuad[i].x = projectedQuad[i].x;
        morphFromQuad[i].y = projectedQuad[i].y;
        morphQuad[i].x = projectedQuad[i].x;
        morphQuad[i].y = projectedQuad[i].y;
      }

      isFullScreenRef.current = true;
      lockedScrollY = trackTop + scrollableDist;

      overlayEl.style.opacity = '1';
      overlayEl.style.pointerEvents = 'none';
      prevOpacity = '1';
      prevPointerEvents = 'none';
    }

    function finishMorph() {
      if (phase !== 'expanding') return;
      phase = 'full';

      if (overlayEl) {
        overlayEl.style.width = `${width}px`;
        overlayEl.style.height = `${height}px`;
      }
      applyQuadWithSize(viewportQuad, width, height);

      setIsFullScreen(true);
      isFullScreenRef.current = true;

      if (overlayEl) {
        overlayEl.style.opacity = '1';
        overlayEl.style.pointerEvents = 'auto';
        overlayEl.style.willChange = 'auto';
        prevOpacity = '1';
        prevPointerEvents = 'auto';
      }

      if (fullScreenRedirectPath && !lockFullScreenOnEnd && !hasNavigatedRef.current) {
        hasNavigatedRef.current = true;
        router.push(fullScreenRedirectPath);
      }
    }

    /** Snapshot the projected quad (camera is at endCamPos), then shrink from viewport back onto it. */
    function beginReverseMorph(now: number) {
      if (phase !== 'full' || !overlayEl) return;
      phase = 'collapsing';
      morphStartTime = now;

      computeProjectedQuad();
      syncViewportQuad();

      for (let i = 0; i < 4; i++) {
        morphFromQuad[i].x = projectedQuad[i].x;
        morphFromQuad[i].y = projectedQuad[i].y;
        morphQuad[i].x = viewportQuad[i].x;
        morphQuad[i].y = viewportQuad[i].y;
      }

      isFullScreenRef.current = false;
      setIsFullScreen(false);

      overlayEl.style.willChange = 'transform';
      overlayEl.style.opacity = '1';
      overlayEl.style.pointerEvents = 'none';
      prevOpacity = '1';
      prevPointerEvents = 'none';
    }

    function finishReverseMorph() {
      if (phase !== 'collapsing') return;
      phase = 'camera';

      if (overlayEl) {
        overlayEl.style.width = `${screenLogicalWidth}px`;
        overlayEl.style.height = `${screenLogicalHeight}px`;
      }
      applyQuadWithSize(morphFromQuad, screenLogicalWidth, screenLogicalHeight);
    }

    let targetProgress = 0;
    let currentProgress = 0;

    function syncTargetFromScroll() {
      if (isFullScreenRef.current && lockFullScreenOnEnd) {
        if (window.scrollY < lockedScrollY - 4) {
          window.scrollTo({ top: lockedScrollY, behavior: 'instant' as ScrollBehavior });
          if (fullScreenRedirectPath && !hasNavigatedRef.current) {
            hasNavigatedRef.current = true;
            router.push(fullScreenRedirectPath);
          }
        }
        targetProgress = 1;
        return;
      }

      const scrolled = THREE.MathUtils.clamp(window.scrollY - trackTop, 0, scrollableDist);
      targetProgress = scrolled / scrollableDist;

      if (phase === 'full' && !lockFullScreenOnEnd && targetProgress < 0.985) {
        beginReverseMorph(performance.now());
      }
    }

    function onScroll() {
      syncTargetFromScroll();
    }

    function onResize() {
      width = hostEl!.clientWidth || window.innerWidth;
      height = hostEl!.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      recomputeEndCamera();
      measureScrollBounds();
      syncTargetFromScroll();
      syncViewportQuad();

      if (phase === 'full' && overlayEl) {
        overlayEl.style.width = `${width}px`;
        overlayEl.style.height = `${height}px`;
        applyQuadWithSize(viewportQuad, width, height);
      }
    }

    measureScrollBounds();
    recomputeEndCamera();
    syncViewportQuad();
    syncTargetFromScroll();
    currentProgress = targetProgress;

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    let rafId = 0;
    function renderLoop() {
      rafId = requestAnimationFrame(renderLoop);
      const now = performance.now();

      // Fully settled (full screen). Only react to a scroll-up to begin reverse morph.
      if (phase === 'full') {
        if (!lockFullScreenOnEnd && targetProgress < 0.985) {
          beginReverseMorph(now);
        }
        return;
      }

      // Forward morph: grow the screen from projected quad → viewport rect.
      if (phase === 'expanding') {
        if (
          stepMorph(
            now,
            morphFromQuad,
            viewportQuad,
            screenLogicalWidth,
            screenLogicalHeight,
            width,
            height
          )
        ) {
          finishMorph();
        }
        return;
      }

      // Reverse morph: shrink the viewport rect → projected quad on the monitor.
      if (phase === 'collapsing') {
        // Camera is frozen at endCamPos; keep the 3D view visible under the shrinking overlay.
        renderer.render(scene, camera);
        if (
          stepMorph(
            now,
            viewportQuad,
            morphFromQuad,
            width,
            height,
            screenLogicalWidth,
            screenLogicalHeight
          )
        ) {
          finishReverseMorph();
        }
        return;
      }

      // Camera phase: normal scroll-driven camera animation.
      const delta = targetProgress - currentProgress;
      if (Math.abs(delta) > 0.0001) {
        currentProgress += delta * THREE.MathUtils.clamp(smoothness, 0.04, 1);
      } else {
        currentProgress = targetProgress;
      }

      const eased = easeInOutCubic(currentProgress);
      camera.position.lerpVectors(startCamPos, endCamPos, eased);
      curTarget.lerpVectors(startTarget, endTarget, eased);
      camera.lookAt(curTarget);

      renderer.render(scene, camera);
      updateScreenOverlay(eased);

      if (currentProgress >= 0.995 && targetProgress >= 0.995) {
        beginMorph(now);
      }
    }

    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      pmremGenerator.dispose();
      fabricTex.dispose();
      rugTex.dispose();
      woodTex.dispose();
      renderer.dispose();
    };
  }, [
    screenLogicalWidth,
    screenLogicalHeight,
    smoothness,
    fullScreenRedirectPath,
    lockFullScreenOnEnd,
    fullScreenMorphMs,
    router,
  ]);

  const renderedMonitorContent = React.isValidElement(MonitorScreenComponent)
    ? MonitorScreenComponent
    : MonitorScreenComponent
      ? <MonitorScreenComponent {...monitorScreenProps} />
      : null;

  return (
    <div
      ref={scrollTrackRef}
      className={className}
      style={{ height: `${scrollHeightVh}vh`, position: 'relative' }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          width: '100%',
          height: '100vh',
          overflow: 'hidden',
          background: '#dfd6ec',
        }}
      >
        <div
          ref={canvasHostRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            visibility: isFullScreen ? 'hidden' : 'visible',
          }}
        />

        <div
          ref={screenOverlayRef}
          style={{
            position: isFullScreen ? 'fixed' : 'absolute',
            inset: isFullScreen ? 0 : undefined,
            top: 0,
            left: 0,
            zIndex: isFullScreen ? 50 : undefined,
            overflow: 'hidden',
            willChange: isFullScreen ? 'auto' : 'transform',
          }}
        >
          <div style={{ width: '100%', height: '100%' }}>{renderedMonitorContent}</div>
        </div>
      </div>
    </div>
  );
}