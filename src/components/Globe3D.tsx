import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { geoEquirectangular, geoPath } from 'd3-geo';
import { CONTINENT_MAP } from '../data/continents';
import { COUNTRIES } from '../data/countries';
import { ContinentName, CountryData } from '../types/game';
import {
  detectContinentAtLonLat,
  getFeatureContinent,
  getWorldAtlasFeatures,
} from '../utils/geography';
import { FlagGraphic } from './FlagGraphic';

export interface Globe3DProps {
  mode: 'menu' | 'continent-challenge';
  autoRotate?: boolean;
  interactiveContinents?: boolean;
  highlightedContinent?: ContinentName | null;
  highlightStatus?: 'neutral' | 'correct' | 'incorrect';
  focusCoords?: [number, number] | null;
  focusDistance?: number;
  onSelectContinent?: (continent: ContinentName) => void;
  onSelectFloatingCountry?: (country: CountryData) => void;
  className?: string;
}

// Curated iconic flags around the globe for the 3D Main Menu orbit
const FLOATING_MENU_COUNTRIES: CountryData[] = [
  'us', 'br', 'gb', 'fr', 'uz', 'jp', 'au', 'eg', 'za', 'ca', 'in', 'ar', 'de', 'kr',
]
  .map((iso) => COUNTRIES.find((c) => c.iso2 === iso))
  .filter((c): c is CountryData => Boolean(c));

function lonLatToVector3(lon: number, lat: number, radius: number, out: THREE.Vector3): THREE.Vector3 {
  const phi = (lon * Math.PI) / 180 + Math.PI;
  const theta = ((90 - lat) * Math.PI) / 180;
  out.set(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

function vector3ToLonLat(point: THREE.Vector3): [number, number] {
  const len = point.length() || 1;
  const y = THREE.MathUtils.clamp(point.y / len, -1, 1);
  const lat = 90 - (Math.acos(y) * 180) / Math.PI;
  let phi = Math.atan2(point.z, -point.x);
  if (phi < 0) phi += Math.PI * 2;
  const lon = (phi / (Math.PI * 2)) * 360 - 180;
  return [lon, lat];
}

function buildEarthTextures(): {
  albedoCanvas: HTMLCanvasElement;
  roughnessCanvas: HTMLCanvasElement;
  bumpCanvas: HTMLCanvasElement;
} {
  const width = 2048;
  const height = 1024;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const ctx = albedoCanvas.getContext('2d')!;

  const roughnessCanvas = document.createElement('canvas');
  roughnessCanvas.width = width;
  roughnessCanvas.height = height;
  const rCtx = roughnessCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  // 1. Deep oceanic gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0C3559');
  oceanGrad.addColorStop(0.25, '#074373');
  oceanGrad.addColorStop(0.5, '#085E8E');
  oceanGrad.addColorStop(0.75, '#074373');
  oceanGrad.addColorStop(1, '#0C3559');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Ocean roughness (smooth/glossy ~0.26 -> grayscale 66)
  rCtx.fillStyle = 'rgb(66, 66, 66)';
  rCtx.fillRect(0, 0, width, height);

  // Ocean elevation (base 30)
  bCtx.fillStyle = 'rgb(30, 30, 30)';
  bCtx.fillRect(0, 0, width, height);

  // Subtle lat/lon graticule grid
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.14)';
  ctx.lineWidth = 1;
  for (let lon = -150; lon <= 180; lon += 30) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * height;
    ctx.strokeStyle = lat === 0 ? 'rgba(251, 191, 36, 0.28)' : 'rgba(125, 211, 252, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 2. Render Natural Earth polygons using exact equirectangular fit
  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);

  const path = geoPath(projection, ctx);
  const rPath = geoPath(projection, rCtx);
  const bPath = geoPath(projection, bCtx);

  const features = getWorldAtlasFeatures();

  // Coastal turquoise shallow water glow
  ctx.save();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.42)';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  for (const feat of features) {
    ctx.beginPath();
    path(feat);
    ctx.stroke();
  }
  ctx.restore();

  // Continent-colored lands
  for (const feat of features) {
    const continent = getFeatureContinent(feat);
    const baseColor = continent ? CONTINENT_MAP[continent].color : '#10B981';

    ctx.beginPath();
    path(feat);
    ctx.fillStyle = baseColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Land roughness (matte ~0.78 -> grayscale 200)
    rCtx.beginPath();
    rPath(feat);
    rCtx.fillStyle = 'rgb(200, 200, 200)';
    rCtx.fill();

    // Land bump elevation
    bCtx.beginPath();
    bPath(feat);
    bCtx.fillStyle = 'rgb(165, 165, 165)';
    bCtx.fill();
  }

  return { albedoCanvas, roughnessCanvas, bumpCanvas };
}

function buildContinentHighlightCanvas(
  canvas: HTMLCanvasElement,
  highlighted: ContinentName | null,
  status: 'neutral' | 'correct' | 'incorrect'
) {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);
  if (!highlighted) return;

  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);
  const path = geoPath(projection, ctx);
  const features = getWorldAtlasFeatures();

  const fillColor =
    status === 'correct'
      ? 'rgba(16, 185, 129, 0.72)'
      : status === 'incorrect'
        ? 'rgba(239, 68, 68, 0.72)'
        : 'rgba(250, 204, 21, 0.62)';

  const strokeColor =
    status === 'correct'
      ? '#6EE7B7'
      : status === 'incorrect'
        ? '#FCA5A5'
        : '#FEF08A';

  ctx.lineJoin = 'round';
  for (const feat of features) {
    if (getFeatureContinent(feat) === highlighted) {
      ctx.beginPath();
      path(feat);
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }
}

function buildCloudCanvas(): HTMLCanvasElement {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  // Deterministic pseudo-random cloud wisps
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 160; i++) {
    const cx = rand() * width;
    const cy = 60 + rand() * (height - 120);
    const rx = 24 + rand() * 75;
    const ry = 8 + rand() * 22;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    grad.addColorStop(0.55, 'rgba(240, 249, 255, 0.14)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return canvas;
}

export const Globe3D: React.FC<Globe3DProps> = ({
  mode,
  autoRotate = true,
  interactiveContinents = false,
  highlightedContinent = null,
  highlightStatus = 'neutral',
  focusCoords = null,
  focusDistance = 2.75,
  onSelectContinent,
  onSelectFloatingCountry,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const flagOverlayRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [hoveredContinent, setHoveredContinent] = useState<ContinentName | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Refs to keep Three.js loop stable across React prop changes
  const propsRef = useRef({
    mode,
    autoRotate,
    interactiveContinents,
    onSelectContinent,
    onSelectFloatingCountry,
  });
  propsRef.current = {
    mode,
    autoRotate,
    interactiveContinents,
    onSelectContinent,
    onSelectFloatingCountry,
  };

  const highlightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const highlightTexRef = useRef<THREE.CanvasTexture | null>(null);
  const highlightMeshRef = useRef<THREE.Mesh | null>(null);
  const targetCameraPosRef = useRef<THREE.Vector3 | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});

  // Update continent highlight texture whenever props change
  useEffect(() => {
    const canvas = highlightCanvasRef.current;
    const tex = highlightTexRef.current;
    const mesh = highlightMeshRef.current;
    if (!canvas || !tex || !mesh) return;

    const activeContinent = highlightedContinent || (interactiveContinents ? hoveredContinent : null);
    const activeStatus = highlightedContinent ? highlightStatus : 'neutral';

    buildContinentHighlightCanvas(canvas, activeContinent, activeStatus);
    tex.needsUpdate = true;
    mesh.visible = Boolean(activeContinent);
    requestRenderRef.current();
  }, [highlightedContinent, highlightStatus, hoveredContinent, interactiveContinents]);

  // Smooth camera focus when focusCoords changes
  useEffect(() => {
    if (!focusCoords) {
      targetCameraPosRef.current = null;
      return;
    }
    const target = new THREE.Vector3();
    lonLatToVector3(focusCoords[0], focusCoords[1], focusDistance, target);
    targetCameraPosRef.current = target;
    requestRenderRef.current();
  }, [focusCoords, focusDistance]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL check per Three.js skill
    const isSoftwareGl = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();

    // Studio environment reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0.3, 0.85, 2.75);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.75;
    controls.maxDistance = 4.6;
    controls.rotateSpeed = 0.72;

    controls.addEventListener('start', () => {
      // Cancel scripted camera fly-to when user grabs globe
      targetCameraPosRef.current = null;
    });

    // Three-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x0c4a6e, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.1);
    keyLight.position.set(4, 3, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.15);
    rimLight.position.set(-4, -1.5, -3);
    scene.add(rimLight);

    // Distant instanced starfield
    const starCount = 320;
    const starGeo = new THREE.OctahedronGeometry(0.032, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    const starColor = new THREE.Color();
    let sSeed = 9173;
    const sRand = () => {
      sSeed = (sSeed * 16807) % 2147483647;
      return (sSeed - 1) / 2147483646;
    };
    for (let i = 0; i < starCount; i++) {
      const r = 14 + sRand() * 20;
      const theta = Math.acos(2 * sRand() - 1);
      const phi = sRand() * Math.PI * 2;
      dummy.position.set(
        r * Math.sin(theta) * Math.cos(phi),
        r * Math.cos(theta),
        r * Math.sin(theta) * Math.sin(phi)
      );
      const scale = 0.5 + sRand() * 1.1;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      starsMesh.setMatrixAt(i, dummy.matrix);
      starColor.setHSL(0.55 + sRand() * 0.1, 0.5, 0.72 + sRand() * 0.28);
      starsMesh.setColorAt(i, starColor);
    }
    starsMesh.computeBoundingSphere();
    scene.add(starsMesh);

    // Composite 3D Earth Group (multi-part hierarchy)
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { albedoCanvas, roughnessCanvas, bumpCanvas } = buildEarthTextures();

    const albedoTex = new THREE.CanvasTexture(albedoCanvas);
    albedoTex.colorSpace = THREE.SRGBColorSpace;
    albedoTex.anisotropy = maxAniso;

    const roughTex = new THREE.CanvasTexture(roughnessCanvas);
    roughTex.anisotropy = maxAniso;

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.anisotropy = maxAniso;

    const earthGeo = new THREE.SphereGeometry(1, 72, 48);
    const earthMat = new THREE.MeshStandardMaterial({
      map: albedoTex,
      roughnessMap: roughTex,
      roughness: 1,
      metalness: 0.08,
      bumpMap: bumpTex,
      bumpScale: 0.015,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    // Continent highlight layer
    const hCanvas = document.createElement('canvas');
    hCanvas.width = 2048;
    hCanvas.height = 1024;
    highlightCanvasRef.current = hCanvas;

    const hTex = new THREE.CanvasTexture(hCanvas);
    hTex.colorSpace = THREE.SRGBColorSpace;
    hTex.anisotropy = maxAniso;
    highlightTexRef.current = hTex;

    const highlightGeo = new THREE.SphereGeometry(1.005, 64, 42);
    const highlightMat = new THREE.MeshBasicMaterial({
      map: hTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const highlightMesh = new THREE.Mesh(highlightGeo, highlightMat);
    highlightMesh.visible = false;
    highlightMeshRef.current = highlightMesh;
    earthGroup.add(highlightMesh);

    // Animated cloud sphere
    const cloudCanvas = buildCloudCanvas();
    const cloudTex = new THREE.CanvasTexture(cloudCanvas);
    cloudTex.colorSpace = THREE.SRGBColorSpace;
    const cloudGeo = new THREE.SphereGeometry(1.024, 48, 32);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      roughness: 0.9,
      metalness: 0.0,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthGroup.add(cloudMesh);

    // Atmospheric Fresnel glow shell
    const atmosGeo = new THREE.SphereGeometry(1.1, 48, 32);
    const atmosMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float rim = pow(0.68 - dot(vNormal, normalize(vViewPos)), 3.2);
          gl_FragColor = vec4(0.14, 0.78, 0.96, clamp(rim, 0.0, 0.85));
        }
      `,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    earthGroup.add(atmosMesh);

    // Golden equatorial & orbital compass rings
    const ringGeo = new THREE.TorusGeometry(1.26, 0.0045, 10, 128);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.88,
      roughness: 0.22,
      transparent: true,
      opacity: 0.42,
    });
    const orbitRing1 = new THREE.Mesh(ringGeo, ringMat);
    orbitRing1.rotation.x = Math.PI / 2 - 0.18;
    orbitRing1.rotation.y = 0.24;
    earthGroup.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.34, 0.003, 8, 128),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        metalness: 0.75,
        roughness: 0.25,
        transparent: true,
        opacity: 0.28,
      })
    );
    orbitRing2.rotation.x = Math.PI / 2 + 0.35;
    orbitRing2.rotation.z = -0.3;
    earthGroup.add(orbitRing2);

    // 3D Flag beacon pins on the Earth surface for Main Menu
    const pinPositions = FLOATING_MENU_COUNTRIES.map((c) => {
      const surfacePos = new THREE.Vector3();
      const floatPos = new THREE.Vector3();
      lonLatToVector3(c.coords[0], c.coords[1], 1.008, surfacePos);
      lonLatToVector3(c.coords[0], c.coords[1], 1.2, floatPos);
      return { country: c, surfacePos, floatPos };
    });

    const pinGroup = new THREE.Group();
    const dotGeo = new THREE.SphereGeometry(0.016, 10, 10);
    const dotMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.6,
    });
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.5,
    });

    pinPositions.forEach((p) => {
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.copy(p.surfacePos);
      pinGroup.add(dot);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([p.surfacePos, p.floatPos]);
      const line = new THREE.Line(lineGeo, lineMat);
      pinGroup.add(line);
    });
    earthGroup.add(pinGroup);

    // Pre-allocated math helpers (zero GC inside animation loop)
    const _raycaster = new THREE.Raycaster();
    const _pointer = new THREE.Vector2();
    const _localHit = new THREE.Vector3();
    const _worldPos = new THREE.Vector3();
    const _camDir = new THREE.Vector3();
    const _projVec = new THREE.Vector3();
    const _quatTarget = new THREE.Quaternion();
    const _identQuat = new THREE.Quaternion();
    const _slerpQuat = new THREE.Quaternion();
    const _clock = new THREE.Clock();

    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!propsRef.current.interactiveContinents) return;
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;

      updatePointer(e);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObject(earthMesh, false);
      if (hits.length > 0) {
        _localHit.copy(hits[0].point);
        earthGroup.worldToLocal(_localHit);
        const [lon, lat] = vector3ToLonLat(_localHit);
        const continent = detectContinentAtLonLat(lon, lat);
        setHoveredContinent(continent);
        renderer.domElement.style.cursor = continent ? 'pointer' : 'grab';
      } else {
        setHoveredContinent(null);
        renderer.domElement.style.cursor = 'default';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return; // Dragged, not clicked

      if (!propsRef.current.interactiveContinents) return;
      updatePointer(e);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObject(earthMesh, false);
      if (hits.length > 0) {
        _localHit.copy(hits[0].point);
        earthGroup.worldToLocal(_localHit);
        const [lon, lat] = vector3ToLonLat(_localHit);
        const continent = detectContinentAtLonLat(lon, lat);
        if (continent && propsRef.current.onSelectContinent) {
          propsRef.current.onSelectContinent(continent);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver for crisp layout across desktop, tablet, mobile
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(_clock.getDelta(), 0.1);
      const elapsed = _clock.elapsedTime;

      const isMenu = propsRef.current.mode === 'menu';
      pinGroup.visible = isMenu;

      // Rotate Earth gently in Main Menu, or keep steady in Continent Challenge unless autoRotate
      if (propsRef.current.autoRotate && !targetCameraPosRef.current) {
        earthGroup.rotation.y += dt * (isMenu ? 0.13 : 0.05);
      } else if (!isMenu) {
        // Smoothly reset earthGroup rotation so continent coords align with camera target
        earthGroup.rotation.y = THREE.MathUtils.damp(earthGroup.rotation.y, 0, 5, dt);
      }

      // Independent gentle cloud drift
      cloudMesh.rotation.y += dt * 0.025;
      orbitRing1.rotation.z += dt * 0.04;
      orbitRing2.rotation.z -= dt * 0.03;

      // Smooth camera fly-to target coordinates
      if (targetCameraPosRef.current) {
        const currentDist = camera.position.length();
        const targetDist = targetCameraPosRef.current.length();
        const nextDist = THREE.MathUtils.damp(currentDist, targetDist, 4.5, dt);

        _camDir.copy(camera.position).normalize();
        _quatTarget.setFromUnitVectors(
          _camDir,
          _projVec.copy(targetCameraPosRef.current).normalize()
        );
        const stepAlpha = 1 - Math.exp(-4.5 * dt);
        _slerpQuat.slerpQuaternions(_identQuat, _quatTarget, stepAlpha);
        _camDir.applyQuaternion(_slerpQuat);
        camera.position.copy(_camDir.multiplyScalar(nextDist));
        camera.lookAt(0, 0, 0);

        if (camera.position.distanceTo(targetCameraPosRef.current) < 0.03) {
          targetCameraPosRef.current = null;
        }
      } else {
        controls.update();
      }

      renderer.render(scene, camera);

      // Project floating menu flags smoothly to DOM overlays
      if (isMenu) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        _camDir.copy(camera.position).normalize();

        pinPositions.forEach((p, idx) => {
          const btn = flagOverlayRefs.current[idx];
          if (!btn) return;
          const bob = Math.sin(elapsed * 1.8 + idx * 0.7) * 0.028;
          _worldPos
            .copy(p.floatPos)
            .multiplyScalar(1 + bob)
            .applyEuler(earthGroup.rotation);

          // Check front-hemisphere visibility
          const facing = _projVec.copy(_worldPos).normalize().dot(_camDir);
          if (facing < 0.12) {
            btn.style.opacity = '0';
            btn.style.pointerEvents = 'none';
            return;
          }

          _projVec.copy(_worldPos).project(camera);
          const sx = ((_projVec.x + 1) / 2) * w;
          const sy = ((-_projVec.y + 1) / 2) * h;

          const alpha = THREE.MathUtils.clamp((facing - 0.12) / 0.35, 0, 1);
          btn.style.opacity = alpha.toFixed(2);
          btn.style.pointerEvents = alpha > 0.35 ? 'auto' : 'none';
          btn.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(${(0.86 + alpha * 0.14).toFixed(3)})`;
        });
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    requestRenderRef.current = () => {};
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      albedoTex.dispose();
      roughTex.dispose();
      bumpTex.dispose();
      highlightGeo.dispose();
      highlightMat.dispose();
      hTex.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      cloudTex.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      lineMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div className={`relative flex items-center justify-center bg-[#06182E] ${className}`}>
        <div className="w-72 h-72 rounded-full bg-gradient-to-br from-cyan-500/40 via-emerald-500/30 to-blue-900 border border-cyan-300/30 flex items-center justify-center shadow-2xl">
          <span className="font-display text-xl font-bold text-cyan-100">3D Yer globusi tayyor</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Floating orbital country flags (Main Menu only) */}
      {mode === 'menu' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {FLOATING_MENU_COUNTRIES.map((country, idx) => (
            <button
              key={country.numericId}
              ref={(el) => {
                flagOverlayRefs.current[idx] = el;
              }}
              onClick={() => onSelectFloatingCountry?.(country)}
              title={`${country.name} — Poytaxti: ${country.capital}`}
              className="group absolute top-0 left-0 flex items-center gap-2 rounded-lg bg-[#08223F]/90 border border-cyan-400/40 px-2.5 py-1.5 shadow-lg hover:border-amber-400 hover:bg-[#0C2F56] transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
              style={{ opacity: 0 }}
            >
              <FlagGraphic iso2={country.iso2} countryName={country.name} size="xs" />
              <span className="text-xs font-semibold text-slate-100 whitespace-nowrap group-hover:text-amber-300">
                {country.name}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Continent hover label during Continent Challenge */}
      {mode === 'continent-challenge' && interactiveContinents && hoveredContinent && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg bg-[#08223F]/95 border border-cyan-400/40 px-4 py-1.5 text-sm font-semibold text-cyan-100 shadow-lg whitespace-nowrap">
          Tanlash uchun bosing: <span className="text-amber-300">{hoveredContinent}</span>
        </div>
      )}
    </div>
  );
};
