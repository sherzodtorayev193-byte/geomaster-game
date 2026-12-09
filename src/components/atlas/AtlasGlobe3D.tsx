import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { geoEquirectangular, geoPath } from 'd3-geo';
import {
  Globe2,
  SunMoon,
  Layers,
  MapPin,
  RotateCw,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Info,
  X,
} from 'lucide-react';
import { CONTINENTS, CONTINENT_MAP } from '../../data/continents';
import { COUNTRIES } from '../../data/countries';
import { MAJOR_CITIES } from '../../data/geoFacts/physicalFeatures';
import { CountryData } from '../../types/game';
import {
  detectCountryAtLonLat,
  getFeatureContinent,
  getWorldAtlasFeatures,
  normalizeNumericId,
} from '../../utils/geography';
import { AppLanguage, t } from '../../i18n/translations';
import { FlagGraphic } from '../FlagGraphic';

interface AtlasGlobe3DProps {
  lang: AppLanguage;
  initialFocusCountry?: CountryData | null;
  onOpenCountryProfile: (country: CountryData) => void;
}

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

function renderGlobeSurfaceCanvas(
  canvas: HTMLCanvasElement,
  surfaceMode: 'political' | 'satellite',
  showBorders: boolean
) {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d')!;

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  if (surfaceMode === 'satellite') {
    oceanGrad.addColorStop(0, '#0B2B4B');
    oceanGrad.addColorStop(0.2, '#073560');
    oceanGrad.addColorStop(0.5, '#084C7A');
    oceanGrad.addColorStop(0.8, '#073560');
    oceanGrad.addColorStop(1, '#0B2B4B');
  } else {
    oceanGrad.addColorStop(0, '#0C3559');
    oceanGrad.addColorStop(0.5, '#085E8E');
    oceanGrad.addColorStop(1, '#0C3559');
  }
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Graticules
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
    ctx.strokeStyle = lat === 0 ? 'rgba(251, 191, 36, 0.30)' : 'rgba(125, 211, 252, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);
  const path = geoPath(projection, ctx);
  const features = getWorldAtlasFeatures();

  // Coastal shelf halo
  ctx.save();
  ctx.strokeStyle =
    surfaceMode === 'satellite' ? 'rgba(56, 189, 248, 0.35)' : 'rgba(34, 211, 238, 0.42)';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  for (const feat of features) {
    ctx.beginPath();
    path(feat);
    ctx.stroke();
  }
  ctx.restore();

  // Satellite biome gradient across latitude
  const satLandGrad = ctx.createLinearGradient(0, 0, 0, height);
  satLandGrad.addColorStop(0.0, '#E2E8F0'); // Arctic ice
  satLandGrad.addColorStop(0.16, '#4D7C5D'); // Boreal forest
  satLandGrad.addColorStop(0.32, '#8B9B5E'); // Temperate / steppe
  satLandGrad.addColorStop(0.42, '#C2A86B'); // Subtropical arid belt
  satLandGrad.addColorStop(0.5, '#1F6E43'); // Equatorial rainforest
  satLandGrad.addColorStop(0.62, '#A9965C'); // Southern arid
  satLandGrad.addColorStop(0.75, '#4A7C59'); // Southern temperate
  satLandGrad.addColorStop(0.9, '#E2E8F0'); // Antarctic ice sheet

  for (const feat of features) {
    const continent = getFeatureContinent(feat);
    ctx.beginPath();
    path(feat);
    if (surfaceMode === 'satellite') {
      ctx.fillStyle = continent === 'Antarctica' ? '#EDF2F7' : satLandGrad;
    } else {
      ctx.fillStyle = continent ? CONTINENT_MAP[continent].color : '#10B981';
    }
    ctx.fill();

    if (showBorders) {
      ctx.strokeStyle =
        surfaceMode === 'satellite' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(8, 34, 63, 0.65)';
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
  }
}

function buildNightLightsCanvas(): HTMLCanvasElement {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);

  // Illuminate major cities + country capitals as subtle night lights
  const points: [number, number][] = [
    ...MAJOR_CITIES.map((c) => c.coords),
    ...COUNTRIES.map((c) => c.coords),
  ];

  for (const coords of points) {
    const xy = projection(coords);
    if (!xy) continue;
    const grad = ctx.createRadialGradient(xy[0], xy[1], 0.5, xy[0], xy[1], 6.5);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
    grad.addColorStop(0.45, 'rgba(245, 158, 11, 0.4)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(xy[0], xy[1], 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

function renderSelectedCountryCanvas(canvas: HTMLCanvasElement, country: CountryData | null) {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);
  if (!country) return;

  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);
  const path = geoPath(projection, ctx);
  const features = getWorldAtlasFeatures();

  for (const feat of features) {
    if (normalizeNumericId(feat.id) === country.numericId) {
      ctx.beginPath();
      path(feat);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
}

const FEATURED_CAPITALS: CountryData[] = [
  'uz', 'us', 'gb', 'fr', 'de', 'jp', 'cn', 'in', 'br', 'eg', 'au', 'ca', 'tr', 'za', 'kz', 'ar',
  'kr', 'sa', 'id', 'mx', 'it', 'es',
]
  .map((iso) => COUNTRIES.find((c) => c.iso2 === iso))
  .filter((c): c is CountryData => Boolean(c));

export const AtlasGlobe3D: React.FC<AtlasGlobe3DProps> = ({
  lang,
  initialFocusCountry = null,
  onOpenCountryProfile,
}) => {
  const tr = t(lang);
  const mountRef = useRef<HTMLDivElement>(null);
  const capitalOverlayRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const continentOverlayRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [surfaceMode, setSurfaceMode] = useState<'political' | 'satellite'>('satellite');
  const [dayNight, setDayNight] = useState(true);
  const [showBorders, setShowBorders] = useState(true);
  const [showCapitals, setShowCapitals] = useState(true);
  const [showContinents, setShowContinents] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(initialFocusCountry);
  const [cursorCoords, setCursorCoords] = useState<[number, number] | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({ autoRotate, showCapitals, showContinents });
  stateRef.current = { autoRotate, showCapitals, showContinents };

  const albedoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const albedoTexRef = useRef<THREE.CanvasTexture | null>(null);
  const selectCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const selectTexRef = useRef<THREE.CanvasTexture | null>(null);
  const selectMeshRef = useRef<THREE.Mesh | null>(null);
  const nightMeshRef = useRef<THREE.Mesh | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetCameraPosRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (initialFocusCountry) {
      setSelectedCountry(initialFocusCountry);
      const target = new THREE.Vector3();
      lonLatToVector3(initialFocusCountry.coords[0], initialFocusCountry.coords[1], 2.45, target);
      targetCameraPosRef.current = target;
    }
  }, [initialFocusCountry]);

  useEffect(() => {
    if (albedoCanvasRef.current && albedoTexRef.current) {
      renderGlobeSurfaceCanvas(albedoCanvasRef.current, surfaceMode, showBorders);
      albedoTexRef.current.needsUpdate = true;
    }
  }, [surfaceMode, showBorders]);

  useEffect(() => {
    if (selectCanvasRef.current && selectTexRef.current && selectMeshRef.current) {
      renderSelectedCountryCanvas(selectCanvasRef.current, selectedCountry);
      selectTexRef.current.needsUpdate = true;
      selectMeshRef.current.visible = Boolean(selectedCountry);
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (nightMeshRef.current) {
      nightMeshRef.current.visible = dayNight;
    }
    if (hemiLightRef.current && keyLightRef.current) {
      hemiLightRef.current.intensity = dayNight ? 0.25 : 1.05;
      keyLightRef.current.intensity = dayNight ? 2.6 : 1.85;
    }
  }, [dayNight]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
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
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(1.25, 1.15, 2.35);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.45;
    controls.maxDistance = 4.6;
    controls.rotateSpeed = 0.7;
    controls.addEventListener('start', () => {
      targetCameraPosRef.current = null;
    });

    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x061529, dayNight ? 0.25 : 1.05);
    hemiLightRef.current = hemiLight;
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, dayNight ? 2.6 : 1.85);
    keyLight.position.set(4.5, 2.0, 3.5);
    keyLightRef.current = keyLight;
    scene.add(keyLight);

    // Stars
    const starCount = 260;
    const starGeo = new THREE.OctahedronGeometry(0.028, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    let seed = 3191;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < starCount; i++) {
      const r = 13 + rand() * 18;
      const theta = Math.acos(2 * rand() - 1);
      const phi = rand() * Math.PI * 2;
      dummy.position.set(
        r * Math.sin(theta) * Math.cos(phi),
        r * Math.cos(theta),
        r * Math.sin(theta) * Math.sin(phi)
      );
      dummy.scale.setScalar(0.5 + rand());
      dummy.updateMatrix();
      starsMesh.setMatrixAt(i, dummy.matrix);
    }
    scene.add(starsMesh);

    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const albedoCanvas = document.createElement('canvas');
    albedoCanvas.width = 2048;
    albedoCanvas.height = 1024;
    renderGlobeSurfaceCanvas(albedoCanvas, surfaceMode, showBorders);
    albedoCanvasRef.current = albedoCanvas;

    const albedoTex = new THREE.CanvasTexture(albedoCanvas);
    albedoTex.colorSpace = THREE.SRGBColorSpace;
    albedoTex.anisotropy = maxAniso;
    albedoTexRef.current = albedoTex;

    const earthGeo = new THREE.SphereGeometry(1, 72, 48);
    const earthMat = new THREE.MeshStandardMaterial({
      map: albedoTex,
      roughness: 0.62,
      metalness: 0.08,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    // Night lights terminator overlay (only illuminates dark side)
    const nightCanvas = buildNightLightsCanvas();
    const nightTex = new THREE.CanvasTexture(nightCanvas);
    nightTex.colorSpace = THREE.SRGBColorSpace;
    const nightGeo = new THREE.SphereGeometry(1.003, 64, 42);
    const nightMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uNightTex: { value: nightTex },
        uSunDir: { value: new THREE.Vector3(4.5, 2.0, 3.5).normalize() },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uNightTex;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          float sunDot = dot(normalize(vWorldNormal), normalize(uSunDir));
          float nightMask = smoothstep(0.18, -0.22, sunDot);
          vec3 lights = texture2D(uNightTex, vUv).rgb;
          gl_FragColor = vec4(lights * nightMask * 1.15, nightMask * 0.9);
        }
      `,
    });
    const nightMesh = new THREE.Mesh(nightGeo, nightMat);
    nightMesh.visible = dayNight;
    nightMeshRef.current = nightMesh;
    earthGroup.add(nightMesh);

    // Selected country highlight shell
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 2048;
    sCanvas.height = 1024;
    selectCanvasRef.current = sCanvas;
    const sTex = new THREE.CanvasTexture(sCanvas);
    sTex.colorSpace = THREE.SRGBColorSpace;
    selectTexRef.current = sTex;

    const selectGeo = new THREE.SphereGeometry(1.006, 64, 42);
    const selectMat = new THREE.MeshBasicMaterial({
      map: sTex,
      transparent: true,
      depthWrite: false,
    });
    const selectMesh = new THREE.Mesh(selectGeo, selectMat);
    selectMesh.visible = false;
    selectMeshRef.current = selectMesh;
    earthGroup.add(selectMesh);

    // Atmosphere Fresnel halo
    const atmosGeo = new THREE.SphereGeometry(1.09, 48, 32);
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
          gl_FragColor = vec4(0.14, 0.78, 0.96, clamp(rim, 0.0, 0.8));
        }
      `,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    earthGroup.add(atmosMesh);

    // Precompute marker positions
    const capitalMarkers = FEATURED_CAPITALS.map((c) => {
      const pos = new THREE.Vector3();
      lonLatToVector3(c.coords[0], c.coords[1], 1.02, pos);
      return { country: c, pos };
    });
    const continentMarkers = CONTINENTS.map((cont) => {
      const pos = new THREE.Vector3();
      lonLatToVector3(cont.coords[0], cont.coords[1], 1.04, pos);
      return { cont, pos };
    });

    // Raycasting helpers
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
    let lastCoordTime = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastCoordTime < 45) return;
      lastCoordTime = now;
      updatePointer(e);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObject(earthMesh, false);
      if (hits.length > 0) {
        _localHit.copy(hits[0].point);
        earthGroup.worldToLocal(_localHit);
        const [lon, lat] = vector3ToLonLat(_localHit);
        setCursorCoords([lon, lat]);
      } else {
        setCursorCoords(null);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return;
      updatePointer(e);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObject(earthMesh, false);
      if (hits.length > 0) {
        _localHit.copy(hits[0].point);
        earthGroup.worldToLocal(_localHit);
        const [lon, lat] = vector3ToLonLat(_localHit);
        const hitCountry = detectCountryAtLonLat(lon, lat);
        if (hitCountry) {
          setSelectedCountry(hitCountry);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(_clock.getDelta(), 0.1);

      if (stateRef.current.autoRotate && !targetCameraPosRef.current) {
        earthGroup.rotation.y += dt * 0.08;
      }

      if (targetCameraPosRef.current) {
        const currentDist = camera.position.length();
        const targetDist = targetCameraPosRef.current.length();
        const nextDist = THREE.MathUtils.damp(currentDist, targetDist, 4.5, dt);

        _camDir.copy(camera.position).normalize();
        // Transform target vector by earthGroup's world rotation
        _projVec.copy(targetCameraPosRef.current).applyEuler(earthGroup.rotation).normalize();
        _quatTarget.setFromUnitVectors(_camDir, _projVec);
        const stepAlpha = 1 - Math.exp(-4.5 * dt);
        _slerpQuat.slerpQuaternions(_identQuat, _quatTarget, stepAlpha);
        _camDir.applyQuaternion(_slerpQuat);
        camera.position.copy(_camDir.multiplyScalar(nextDist));
        camera.lookAt(0, 0, 0);

        const distErr = camera.position
          .clone()
          .normalize()
          .distanceTo(_projVec);
        if (distErr < 0.025 && Math.abs(currentDist - targetDist) < 0.04) {
          targetCameraPosRef.current = null;
        }
      } else {
        controls.update();
      }

      renderer.render(scene, camera);

      const w = container.clientWidth;
      const h = container.clientHeight;
      _camDir.copy(camera.position).normalize();

      // Capital DOM projections
      capitalMarkers.forEach((m, idx) => {
        const el = capitalOverlayRefs.current[idx];
        if (!el) return;
        if (!stateRef.current.showCapitals) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        _worldPos.copy(m.pos).applyEuler(earthGroup.rotation);
        const facing = _projVec.copy(_worldPos).normalize().dot(_camDir);
        if (facing < 0.18) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        _projVec.copy(_worldPos).project(camera);
        const sx = ((_projVec.x + 1) / 2) * w;
        const sy = ((-_projVec.y + 1) / 2) * h;
        const alpha = THREE.MathUtils.clamp((facing - 0.18) / 0.35, 0, 1);
        el.style.opacity = alpha.toFixed(2);
        el.style.pointerEvents = alpha > 0.35 ? 'auto' : 'none';
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      });

      // Continent DOM projections
      continentMarkers.forEach((m, idx) => {
        const el = continentOverlayRefs.current[idx];
        if (!el) return;
        if (!stateRef.current.showContinents) {
          el.style.opacity = '0';
          return;
        }
        _worldPos.copy(m.pos).applyEuler(earthGroup.rotation);
        const facing = _projVec.copy(_worldPos).normalize().dot(_camDir);
        if (facing < 0.25) {
          el.style.opacity = '0';
          return;
        }
        _projVec.copy(_worldPos).project(camera);
        const sx = ((_projVec.x + 1) / 2) * w;
        const sy = ((-_projVec.y + 1) / 2) * h;
        el.style.opacity = THREE.MathUtils.clamp((facing - 0.25) / 0.3, 0, 0.92).toFixed(2);
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      });

      if (isSoftwareGl) {
        frameId = window.setTimeout(tick, 90);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      frameId = window.setTimeout(tick, 90);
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
      controls.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      albedoTex.dispose();
      nightGeo.dispose();
      nightMat.dispose();
      nightTex.dispose();
      selectGeo.dispose();
      selectMat.dispose();
      sTex.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    const len = cam.position.length();
    const next = THREE.MathUtils.clamp(len * factor, 1.45, 4.5);
    cam.position.setLength(next);
  };

  const handleReset = () => {
    const cam = cameraRef.current;
    if (!cam) return;
    targetCameraPosRef.current = null;
    cam.position.set(1.25, 1.15, 2.35);
    cam.lookAt(0, 0, 0);
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm">
        <div className="flex items-center gap-2">
          <Globe2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h2 className="font-display text-base sm:text-lg font-bold">{tr.globeTitle}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSurfaceMode((m) => (m === 'satellite' ? 'political' : 'satellite'))}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              surfaceMode === 'satellite'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-cyan-600 text-white border-cyan-500'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{surfaceMode === 'satellite' ? tr.globeSatellite : tr.globePolitical}</span>
          </button>

          <ToggleBtn
            active={dayNight}
            onClick={() => setDayNight((v) => !v)}
            icon={<SunMoon className="w-3.5 h-3.5" />}
            label={tr.globeDayNight}
          />
          <ToggleBtn
            active={showBorders}
            onClick={() => setShowBorders((v) => !v)}
            label={tr.globeBorders}
          />
          <ToggleBtn
            active={showCapitals}
            onClick={() => setShowCapitals((v) => !v)}
            icon={<MapPin className="w-3.5 h-3.5" />}
            label={tr.globeCapitals}
          />
          <ToggleBtn
            active={showContinents}
            onClick={() => setShowContinents((v) => !v)}
            label={tr.globeContinents}
          />
          <ToggleBtn
            active={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
            icon={<RotateCw className="w-3.5 h-3.5" />}
            label="Aylanish"
          />
        </div>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="relative w-full h-[500px] sm:h-[600px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#041327] via-[#061A36] to-[#041124] border border-cyan-400/25 shadow-2xl">
        {webglUnavailable ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-cyan-100 p-6 text-center">
            <Globe2 className="w-16 h-16 text-cyan-400 mb-3" />
            <p className="font-display text-lg font-bold">WebGL 3D rejimi ushbu qurilmada cheklangan</p>
            <p className="text-sm text-cyan-200/80 mt-1">
              Jahon Atlasi (2D xaritalar) bo‘limidan barcha davlatlarni ko‘rishingiz mumkin.
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full touch-none cursor-grab active:cursor-grabbing" />
        )}

        {/* Capital city floating pins */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {FEATURED_CAPITALS.map((c, idx) => (
            <button
              key={c.numericId}
              ref={(el) => {
                capitalOverlayRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => setSelectedCountry(c)}
              className="absolute top-0 left-0 flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#061B34]/90 border border-cyan-400/40 text-[11px] font-semibold text-white shadow-md hover:border-amber-400 transition-colors cursor-pointer"
              style={{ opacity: 0 }}
            >
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
              <span className="whitespace-nowrap">{c.capital}</span>
            </button>
          ))}
        </div>

        {/* Continent labels */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {CONTINENTS.map((cont, idx) => (
            <div
              key={cont.id}
              ref={(el) => {
                continentOverlayRefs.current[idx] = el;
              }}
              className="absolute top-0 left-0 px-2.5 py-0.5 rounded-full bg-slate-950/55 border border-white/20 text-[10px] sm:text-xs font-display font-bold tracking-wider uppercase text-cyan-100 whitespace-nowrap"
              style={{ opacity: 0 }}
            >
              {cont.name}
            </div>
          ))}
        </div>

        {/* Zoom Toolbar */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 bg-[#071D38]/90 border border-cyan-400/30 rounded-xl p-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => handleZoom(0.84)}
            aria-label="Yaqinlashtirish"
            className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.18)}
            aria-label="Uzoqlashtirish"
            className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Tiklash"
            className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Live Coordinates Readout */}
        <div className="pointer-events-none absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-[#071D38]/90 border border-cyan-400/30 text-xs font-mono text-cyan-100">
          {cursorCoords
            ? `${Math.abs(cursorCoords[1]).toFixed(2)}° ${cursorCoords[1] >= 0 ? 'N' : 'S'}, ${Math.abs(
                cursorCoords[0]
              ).toFixed(2)}° ${cursorCoords[0] >= 0 ? 'E' : 'W'}`
            : 'Davlatni tanlash uchun globus ustiga bosing'}
        </div>

        {/* Country Info Popup */}
        {selectedCountry && (
          <div className="absolute bottom-3 right-3 left-3 sm:left-auto sm:w-80 rounded-2xl bg-[#071D38]/95 border border-amber-400/45 p-4 text-slate-100 shadow-2xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <FlagGraphic iso2={selectedCountry.iso2} countryName={selectedCountry.name} size="sm" />
                <div className="min-w-0">
                  <div className="font-display font-bold text-base truncate">
                    {selectedCountry.name}
                  </div>
                  <div className="text-xs text-cyan-200/80">
                    Poytaxt: {selectedCountry.capital}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCountry(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-2.5 text-xs text-slate-300 line-clamp-2">{selectedCountry.fact}</p>
            <button
              type="button"
              onClick={() => onOpenCountryProfile(selectedCountry)}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>To‘liq 8 bo‘limli profilni ochish</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const ToggleBtn: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
}> = ({ active, onClick, label, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
      active
        ? 'bg-cyan-600/90 text-white border-cyan-500'
        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);
