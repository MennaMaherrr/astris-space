import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  ACCRETION_DISK_FRAGMENT,
  ACCRETION_DISK_VERTEX,
  EXOPLANET_FRAGMENT,
  EXOPLANET_VERTEX,
  FRESNEL_HALO_FRAGMENT,
  FRESNEL_HALO_VERTEX,
  PLANET_RING_FRAGMENT,
  PLANET_RING_VERTEX,
  PLASMA_STAR_FRAGMENT,
  PLASMA_STAR_VERTEX,
  STARFIELD_FRAGMENT,
  STARFIELD_VERTEX,
  VOLCANIC_PLANET_FRAGMENT,
  VOLCANIC_PLANET_VERTEX,
  WORMHOLE_PORTAL_FRAGMENT,
  WORMHOLE_PORTAL_VERTEX,
} from '../shaders/cosmicShaders';
import { spaceAudio } from '../utils/spaceAudio';
import type { WaypointId } from '../types/cosmos';

interface SpaceUniverseCanvasProps {
  scrollProgress: number;
  bootComplete: boolean;
  timeScale: number;
  meteorBurstId: number;
  orbitTargetId: WaypointId | null;
}

function createNebulaCloudTexture(hexCenter: string, hexMid: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, hexCenter);
    grad.addColorStop(0.45, hexMid);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface MeteorItem {
  origin: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
}

export function SpaceUniverseCanvas({
  scrollProgress,
  bootComplete,
  timeScale,
  meteorBurstId,
  orbitTargetId,
}: SpaceUniverseCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<number>(scrollProgress);
  const bootCompleteRef = useRef<boolean>(bootComplete);
  const timeScaleRef = useRef<number>(timeScale);
  const orbitTargetRef = useRef<WaypointId | null>(orbitTargetId);
  const pendingMeteorBurstRef = useRef<number>(0);

  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    bootCompleteRef.current = bootComplete;
  }, [bootComplete]);

  useEffect(() => {
    timeScaleRef.current = timeScale;
  }, [timeScale]);

  useEffect(() => {
    orbitTargetRef.current = orbitTargetId;
  }, [orbitTargetId]);

  useEffect(() => {
    if (meteorBurstId > 0) {
      pendingMeteorBurstRef.current = meteorBurstId;
    }
  }, [meteorBurstId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    const initW = window.innerWidth;
    const initH = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH);
    renderer.setClearColor('#020409', 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#03060E', 0.0036);

    const computeFov = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      if (aspect < 0.7) return 68;
      if (aspect < 1.05) return 56;
      return 44;
    };

    const camera = new THREE.PerspectiveCamera(computeFov(initW, initH), initW / initH, 0.1, 520);

    // Cinematic Post-Processing Pipeline (Selective HDR Bloom — keeps dark crusts & black hole crisp!)
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.32, 0.42, 0.82);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // --- 1. Spectral Starfield (6,500 twinkling stars across z = [95 .. -210]) ---
    const starCount = 6500;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starScales = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);

    const palette = [
      new THREE.Color('#B8DCFF'),
      new THREE.Color('#F4F7FF'),
      new THREE.Color('#FFE7C2'),
      new THREE.Color('#FFB97A'),
    ];

    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 230;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 150;
      starPositions[i * 3 + 2] = 95 - Math.random() * 310;

      const c = palette[i % palette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;

      starScales[i] = 0.6 + Math.pow(Math.random(), 2.2) * 3.3;
      starPhases[i] = Math.random() * Math.PI * 2;
    }

    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
    starGeo.setAttribute('aScale', new THREE.BufferAttribute(starScales, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

    const starMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: STARFIELD_VERTEX,
        fragmentShader: STARFIELD_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: dpr },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const starfield = new THREE.Points(starGeo, starMat);
    scene.add(starfield);

    // --- 2. Volumetric Nebula Dust Clouds ---
    const blueNebulaTex = trackTex(
      createNebulaCloudTexture('rgba(64, 152, 255, 0.22)', 'rgba(28, 72, 168, 0.07)'),
    );
    const goldNebulaTex = trackTex(
      createNebulaCloudTexture('rgba(255, 160, 74, 0.20)', 'rgba(148, 52, 18, 0.06)'),
    );
    const crimsonNebulaTex = trackTex(
      createNebulaCloudTexture('rgba(255, 86, 60, 0.20)', 'rgba(128, 24, 24, 0.06)'),
    );

    const nebulaSpecs = [
      { pos: [-22, 10, -4], scale: 58, tex: goldNebulaTex },
      { pos: [24, -8, -36], scale: 64, tex: blueNebulaTex },
      { pos: [-20, 9, -74], scale: 64, tex: crimsonNebulaTex },
      { pos: [22, -9, -124], scale: 76, tex: goldNebulaTex },
      { pos: [-16, 12, -138], scale: 72, tex: blueNebulaTex },
    ];

    for (const spec of nebulaSpecs) {
      const mat = trackMat(
        new THREE.SpriteMaterial({
          map: spec.tex,
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      sprite.scale.set(spec.scale, spec.scale * 0.72, 1);
      scene.add(sprite);
    }

    // --- 3. Hyperspace Warp Streaks (Velocity-Reactive Star Lines Around Camera) ---
    const warpCount = 160;
    const warpBaseOffsets = new Float32Array(warpCount * 3);
    const warpPositions = new Float32Array(warpCount * 6);
    for (let i = 0; i < warpCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = 3.2 + Math.random() * 14.5;
      warpBaseOffsets[i * 3] = Math.cos(angle) * rad;
      warpBaseOffsets[i * 3 + 1] = Math.sin(angle) * rad;
      warpBaseOffsets[i * 3 + 2] = -Math.random() * 34;
    }
    const warpGeo = trackGeo(new THREE.BufferGeometry());
    warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPositions, 3));
    const warpMat = trackMat(
      new THREE.LineBasicMaterial({
        color: '#BCE6FF',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const warpLines = new THREE.LineSegments(warpGeo, warpMat);
    scene.add(warpLines);

    // --- 4. Interactive Meteor Shower System (28 blazing streaks on demand!) ---
    const meteorCount = 28;
    const meteorPositions = new Float32Array(meteorCount * 6);
    const meteorGeo = trackGeo(new THREE.BufferGeometry());
    meteorGeo.setAttribute('position', new THREE.BufferAttribute(meteorPositions, 3));
    const meteorMat = trackMat(
      new THREE.LineBasicMaterial({
        color: '#FFE5AD',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const meteorLines = new THREE.LineSegments(meteorGeo, meteorMat);
    scene.add(meteorLines);

    const activeMeteors: MeteorItem[] = [];
    let lastMeteorBurstHandled = 0;

    const spawnMeteorShower = (camPosition: THREE.Vector3, camDirection: THREE.Vector3) => {
      activeMeteors.length = 0;
      const right = new THREE.Vector3().crossVectors(camDirection, new THREE.Vector3(0, 1, 0)).normalize();
      const up = new THREE.Vector3().crossVectors(right, camDirection).normalize();

      for (let i = 0; i < meteorCount; i++) {
        const forwardDist = 14 + Math.random() * 24;
        const startOffsetRight = (Math.random() - 0.15) * 26;
        const startOffsetUp = 7 + Math.random() * 14;

        const origin = camPosition
          .clone()
          .addScaledVector(camDirection, forwardDist)
          .addScaledVector(right, startOffsetRight)
          .addScaledVector(up, startOffsetUp);

        const speed = 22 + Math.random() * 18;
        const velocity = right
          .clone()
          .multiplyScalar(-speed * 0.9)
          .addScaledVector(up, -speed * 0.65)
          .addScaledVector(camDirection, (Math.random() - 0.5) * 5);

        activeMeteors.push({
          origin,
          velocity,
          life: -Math.random() * 0.55, // staggered launch!
          maxLife: 1.05 + Math.random() * 0.65,
        });
      }
      spaceAudio.playMeteorPulse();
    };

    // --- 5. Glowing Wormhole Portal Gates along the Flight Corridor ---
    const portalGeo = trackGeo(new THREE.PlaneGeometry(14, 14));
    const portalUniformsList: { uTime: { value: number } }[] = [];
    const portalSpecs = [
      { pos: [0.0, 6.2, 56], color: '#8ED8FF' },  // Entry dive portal!
      { pos: [0.2, 1.4, -5], color: '#6FD4FF' },  // Solaris -> Aurelia portal
      { pos: [-0.2, 0.8, -46], color: '#FF7D5A' }, // Aurelia -> Nyx-07 portal
      { pos: [0.0, 1.2, -88], color: '#FFB86A' }, // Nyx-07 -> Gargantua-04 portal
    ];

    for (const pSpec of portalSpecs) {
      const uniforms = {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(pSpec.color) },
      };
      portalUniformsList.push(uniforms);
      const pMat = trackMat(
        new THREE.ShaderMaterial({
          vertexShader: WORMHOLE_PORTAL_VERTEX,
          fragmentShader: WORMHOLE_PORTAL_FRAGMENT,
          uniforms,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      const portalMesh = new THREE.Mesh(portalGeo, pMat);
      portalMesh.position.set(pSpec.pos[0], pSpec.pos[1], pSpec.pos[2]);
      scene.add(portalMesh);
    }

    // --- 5.5 HERO CENTERPIECE: Sculpted 3D Celestial Armillary Astrolabe (Sector 00 Focal Object) ---
    // Suspended right in the upper-right focal zone at Arrival; camera flies straight through its rings on scroll!
    const astrolabeGroup = new THREE.Group();
    astrolabeGroup.position.set(2.3, 4.9, 32.5);
    scene.add(astrolabeGroup);

    const brassRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E5B97C',
        metalness: 0.92,
        roughness: 0.22,
        emissive: '#593A14',
        emissiveIntensity: 0.35,
      }),
    );
    const silverRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#BBD6EE',
        metalness: 0.94,
        roughness: 0.16,
        emissive: '#1D466E',
        emissiveIntensity: 0.4,
      }),
    );
    const crystalCoreMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#9BE0FF',
        metalness: 0.12,
        roughness: 0.06,
        clearcoat: 1.0,
        iridescence: 1.0,
        emissive: '#3D9BE8',
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.88,
      }),
    );

    const outerArmillary = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.4, 0.032, 16, 128)),
      brassRingMat,
    );
    outerArmillary.rotation.x = 0.45;
    astrolabeGroup.add(outerArmillary);

    const midArmillary = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.65, 0.026, 16, 112)),
      silverRingMat,
    );
    midArmillary.rotation.y = 0.62;
    astrolabeGroup.add(midArmillary);

    const innerArmillary = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.9, 0.022, 16, 96)),
      brassRingMat,
    );
    innerArmillary.rotation.x = -0.58;
    innerArmillary.rotation.z = 0.38;
    astrolabeGroup.add(innerArmillary);

    const crystalCore = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.76, 0)),
      crystalCoreMat,
    );
    astrolabeGroup.add(crystalCore);

    // Subtle glowing wireframe shell around the crystal prism
    const crystalCage = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(1.06, 0)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: '#8ED8FF',
          wireframe: true,
          transparent: true,
          opacity: 0.35,
        }),
      ),
    );
    astrolabeGroup.add(crystalCage);

    // --- 6. WORLD 01: SOLARIS-IX (Living Plasma Star + Corona + Embers) ---
    const solarisPos = new THREE.Vector3(3.4, 0.3, 14);
    const solarisGroup = new THREE.Group();
    solarisGroup.position.copy(solarisPos);
    scene.add(solarisGroup);

    const plasmaMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: PLASMA_STAR_VERTEX,
        fragmentShader: PLASMA_STAR_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
      }),
    );
    const solarisMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(4.2, 64, 64)), plasmaMat);
    solarisGroup.add(solarisMesh);

    solarisGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(4.75, 48, 48)),
        trackMat(
          new THREE.ShaderMaterial({
            vertexShader: FRESNEL_HALO_VERTEX,
            fragmentShader: FRESNEL_HALO_FRAGMENT,
            uniforms: {
              uColor: { value: new THREE.Color('#FF9F38') },
              uPower: { value: 2.6 },
              uIntensity: { value: 1.5 },
            },
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.BackSide,
          }),
        ),
      ),
    );

    solarisGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(6.15, 48, 48)),
        trackMat(
          new THREE.ShaderMaterial({
            vertexShader: FRESNEL_HALO_VERTEX,
            fragmentShader: FRESNEL_HALO_FRAGMENT,
            uniforms: {
              uColor: { value: new THREE.Color('#FF6A1A') },
              uPower: { value: 4.1 },
              uIntensity: { value: 0.9 },
            },
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.BackSide,
          }),
        ),
      ),
    );

    const emberCount = 260;
    const emberPos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      const a = (i / emberCount) * Math.PI * 2;
      const rad = 5.4 + Math.random() * 2.8;
      emberPos[i * 3] = Math.cos(a) * rad;
      emberPos[i * 3 + 1] = (Math.random() - 0.5) * 1.4;
      emberPos[i * 3 + 2] = Math.sin(a) * rad;
    }
    const emberGeo = trackGeo(new THREE.BufferGeometry());
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const solarEmbers = new THREE.Points(
      emberGeo,
      trackMat(
        new THREE.PointsMaterial({
          color: '#FFBF6B',
          size: 0.085,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    solarEmbers.rotation.z = 0.28;
    solarisGroup.add(solarEmbers);

    // --- 7. WORLD 02: AURELIA (Ringed Pelagic Super-Earth + Moon) ---
    const aureliaPos = new THREE.Vector3(-4.8, -0.6, -26);
    const aureliaGroup = new THREE.Group();
    aureliaGroup.position.copy(aureliaPos);
    scene.add(aureliaGroup);

    const aureliaMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: EXOPLANET_VERTEX,
        fragmentShader: EXOPLANET_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uSunDir: { value: new THREE.Vector3(0.55, 0.28, 0.78).normalize() },
        },
      }),
    );
    const aureliaMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(3.45, 64, 64)), aureliaMat);
    aureliaMesh.rotation.z = 0.32;
    aureliaGroup.add(aureliaMesh);

    aureliaGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(3.84, 48, 48)),
        trackMat(
          new THREE.ShaderMaterial({
            vertexShader: FRESNEL_HALO_VERTEX,
            fragmentShader: FRESNEL_HALO_FRAGMENT,
            uniforms: {
              uColor: { value: new THREE.Color('#5EC8FF') },
              uPower: { value: 3.1 },
              uIntensity: { value: 1.5 },
            },
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.BackSide,
          }),
        ),
      ),
    );

    const ringInner = 4.45;
    const ringOuter = 8.15;
    const ringMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: PLANET_RING_VERTEX,
        fragmentShader: PLANET_RING_FRAGMENT,
        uniforms: {
          uInnerRadius: { value: ringInner },
          uOuterRadius: { value: ringOuter },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const ringMesh = new THREE.Mesh(trackGeo(new THREE.RingGeometry(ringInner, ringOuter, 128, 2)), ringMat);
    ringMesh.rotation.x = Math.PI * 0.41;
    ringMesh.rotation.y = -0.24;
    aureliaGroup.add(ringMesh);

    const moonPivot = new THREE.Group();
    moonPivot.rotation.z = 0.25;
    aureliaGroup.add(moonPivot);
    const moonMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.42, 32, 32)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#BFD4E8', roughness: 0.78, metalness: 0.12 })),
    );
    moonMesh.position.set(9.2, 0.4, 0);
    moonPivot.add(moonMesh);

    // --- 8. WORLD 03: NYX-07 (Fractured Volcanic Magma World + 280 Instanced Asteroids!) ---
    const nyxPos = new THREE.Vector3(3.8, 0.2, -68);
    const nyxGroup = new THREE.Group();
    nyxGroup.position.copy(nyxPos);
    scene.add(nyxGroup);

    const nyxMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: VOLCANIC_PLANET_VERTEX,
        fragmentShader: VOLCANIC_PLANET_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uSunDir: { value: new THREE.Vector3(-0.45, 0.35, 0.82).normalize() },
        },
      }),
    );
    const nyxMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(3.65, 64, 64)), nyxMat);
    nyxGroup.add(nyxMesh);

    nyxGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(4.1, 48, 48)),
        trackMat(
          new THREE.ShaderMaterial({
            vertexShader: FRESNEL_HALO_VERTEX,
            fragmentShader: FRESNEL_HALO_FRAGMENT,
            uniforms: {
              uColor: { value: new THREE.Color('#FF5232') },
              uPower: { value: 3.4 },
              uIntensity: { value: 1.35 },
            },
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.BackSide,
          }),
        ),
      ),
    );

    // 280 instanced rocky metallic asteroids orbiting NYX-07
    const asteroidCount = 280;
    const asteroidGeo = trackGeo(new THREE.DodecahedronGeometry(0.16, 0));
    const asteroidMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#6E5A58',
        roughness: 0.72,
        metalness: 0.38,
        emissive: '#3B120C',
        emissiveIntensity: 0.35,
      }),
    );
    const asteroidBelt = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < asteroidCount; i++) {
      const a = (i / asteroidCount) * Math.PI * 2 + Math.random() * 0.25;
      const rad = 5.1 + Math.random() * 3.1;
      dummy.position.set(Math.cos(a) * rad, (Math.random() - 0.5) * 1.15, Math.sin(a) * rad);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const s = 0.45 + Math.random() * 1.35;
      dummy.scale.set(s, s * (0.65 + Math.random() * 0.5), s);
      dummy.updateMatrix();
      asteroidBelt.setMatrixAt(i, dummy.matrix);
    }
    asteroidBelt.instanceMatrix.needsUpdate = true;
    asteroidBelt.rotation.x = 0.26;
    asteroidBelt.rotation.z = -0.22;
    nyxGroup.add(asteroidBelt);

    // --- 9. WORLD 04: GARGANTUA-04 (Relativistic Spinning Black Hole + Lensed Arches) ---
    const gargantuaPos = new THREE.Vector3(-6.8, 0.5, -118);
    const gargantuaGroup = new THREE.Group();
    gargantuaGroup.position.copy(gargantuaPos);
    scene.add(gargantuaGroup);

    const horizonMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(2.78, 64, 64)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#000000', depthWrite: true })),
    );
    horizonMesh.renderOrder = 3;
    gargantuaGroup.add(horizonMesh);

    gargantuaGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(3.02, 64, 64)),
        trackMat(
          new THREE.ShaderMaterial({
            vertexShader: FRESNEL_HALO_VERTEX,
            fragmentShader: FRESNEL_HALO_FRAGMENT,
            uniforms: {
              uColor: { value: new THREE.Color('#FFD28A') },
              uPower: { value: 5.2 },
              uIntensity: { value: 1.55 },
            },
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.BackSide,
          }),
        ),
      ),
    );

    const diskInner = 3.05;
    const diskOuter = 10.6;
    const accretionMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: ACCRETION_DISK_VERTEX,
        fragmentShader: ACCRETION_DISK_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uInnerRadius: { value: diskInner },
          uOuterRadius: { value: diskOuter },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const mainDisk = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(diskInner, diskOuter, 144, 4)),
      accretionMat,
    );
    mainDisk.rotation.x = Math.PI * 0.44;
    mainDisk.rotation.y = -0.16;
    gargantuaGroup.add(mainDisk);

    const lensedInner = 2.95;
    const lensedOuter = 6.7;
    const lensedMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: ACCRETION_DISK_VERTEX,
        fragmentShader: ACCRETION_DISK_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uInnerRadius: { value: lensedInner },
          uOuterRadius: { value: lensedOuter },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const lensedArch = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(lensedInner, lensedOuter, 128, 2)),
      lensedMat,
    );
    gargantuaGroup.add(lensedArch);

    // Scene lighting for moon & rocky asteroids
    const sunDirLight = new THREE.DirectionalLight('#FFE4B8', 2.4);
    sunDirLight.position.set(16, 8, 24);
    scene.add(sunDirLight);
    scene.add(new THREE.AmbientLight('#4D6C94', 0.55));

    // Subtle Orbital Astrolabe Sightline connecting all 4 worlds
    const guideCurve = new THREE.CatmullRomCurve3([solarisPos, aureliaPos, nyxPos, gargantuaPos]);
    scene.add(
      new THREE.Line(
        trackGeo(new THREE.BufferGeometry().setFromPoints(guideCurve.getPoints(160))),
        trackMat(new THREE.LineBasicMaterial({ color: '#6BB8FF', transparent: true, opacity: 0.14 })),
      ),
    );

    // --- 10. Exact 6-Waypoint Camera & LookAt Keyframes (0.0, 0.2, 0.4, 0.6, 0.8, 1.0) ---
    const cameraKeyframes = [
      new THREE.Vector3(-0.6, 5.4, 43.5),     // 0.00 Arrival (3D Armillary Astrolabe gleaming upper-right, Solaris on horizon)
      new THREE.Vector3(0.2, 0.6, 30.0),      // 0.20 SOLARIS-IX (star right, editorial plate left)
      new THREE.Vector3(-0.2, 2.2, -5.5),     // 0.40 AURELIA (ringed planet left, card right)
      new THREE.Vector3(0.2, 1.4, -49.5),     // 0.60 NYX-07 (magma planet + asteroids right, card left)
      new THREE.Vector3(-1.6, 2.4, -94.5),    // 0.80 GARGANTUA-04 (black hole + disk left, card right)
      new THREE.Vector3(18.0, 14.5, -148.0),  // 1.00 OBSERVATORY CORE wide cosmic panorama
    ];

    const lookAtKeyframes = [
      new THREE.Vector3(0.5, 4.4, 14.0),      // 0.00 Arrival
      new THREE.Vector3(0.4, 0.3, 14.0),      // 0.20 Solaris-IX
      new THREE.Vector3(-1.6, -0.6, -26.0),   // 0.40 Aurelia
      new THREE.Vector3(0.8, 0.2, -68.0),     // 0.60 Nyx-07
      new THREE.Vector3(-3.8, 0.5, -118.0),   // 0.80 Gargantua-04
      new THREE.Vector3(-1.8, 0.2, -92.0),    // 1.00 Observatory panorama
    ];

    const worldCenters: Record<string, { pos: THREE.Vector3; defaultDist: number }> = {
      solaris: { pos: solarisPos, defaultDist: 14.5 },
      aurelia: { pos: aureliaPos, defaultDist: 16.5 },
      nyx: { pos: nyxPos, defaultDist: 15.0 },
      gargantua: { pos: gargantuaPos, defaultDist: 20.5 },
    };

    const sampleKeyframes = (keys: THREE.Vector3[], progress: number, out: THREE.Vector3) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const segments = keys.length - 1;
      const scaled = clamped * segments;
      const idx = Math.min(segments - 1, Math.floor(scaled));
      const localT = scaled - idx;
      const eased = localT * localT * (3 - 2 * localT);
      out.lerpVectors(keys[idx], keys[idx + 1], eased);
    };

    // Interactive pointer parallax + 360° Free-Inspect spherical orbit controls
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothedProgress = scrollRef.current;
    let prevSmoothedProgress = scrollRef.current;

    let isOrbitDragging = false;
    let dragLastX = 0;
    let dragLastY = 0;
    let orbitTheta = 0.28;
    let orbitPhi = 1.38;
    let orbitRadius = 16.5;
    let lastOrbitTarget: WaypointId | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (!orbitTargetRef.current) return;
      isOrbitDragging = true;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (isOrbitDragging && orbitTargetRef.current) {
        const dx = e.clientX - dragLastX;
        const dy = e.clientY - dragLastY;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        orbitTheta -= dx * 0.008;
        orbitPhi = Math.max(0.38, Math.min(Math.PI - 0.38, orbitPhi - dy * 0.006));
      }
    };

    const onPointerUp = () => {
      isOrbitDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (!orbitTargetRef.current) return;
      e.preventDefault();
      orbitRadius = Math.max(8.5, Math.min(34, orbitRadius + e.deltaY * 0.014));
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.fov = computeFov(w, h);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    const camPos = new THREE.Vector3();
    const lookPos = new THREE.Vector3();
    const camDir = new THREE.Vector3();

    let simTime = 0;
    let diveProgress = reducedMotion ? 1 : 0;
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const speedMult = reducedMotion ? 0.12 : timeScaleRef.current;
      simTime += dt * speedMult;

      // Update GLSL shader uniforms
      starMat.uniforms.uTime.value = simTime;
      plasmaMat.uniforms.uTime.value = simTime;
      aureliaMat.uniforms.uTime.value = simTime;
      ringMat.uniforms.uTime.value = simTime;
      nyxMat.uniforms.uTime.value = simTime;
      accretionMat.uniforms.uTime.value = simTime;
      lensedMat.uniforms.uTime.value = simTime * 0.72;
      for (const pu of portalUniformsList) {
        pu.uTime.value = simTime;
      }

      // Celestial rotations
      if (!reducedMotion) {
        outerArmillary.rotation.z += dt * 0.14 * speedMult;
        outerArmillary.rotation.y += dt * 0.09 * speedMult;
        midArmillary.rotation.x -= dt * 0.19 * speedMult;
        midArmillary.rotation.z += dt * 0.08 * speedMult;
        innerArmillary.rotation.y += dt * 0.28 * speedMult;
        crystalCore.rotation.y -= dt * 0.42 * speedMult;
        crystalCore.rotation.x += dt * 0.22 * speedMult;
        crystalCage.rotation.y += dt * 0.25 * speedMult;

        solarisMesh.rotation.y += dt * 0.06 * speedMult;
        solarEmbers.rotation.y -= dt * 0.11 * speedMult;
        aureliaMesh.rotation.y += dt * 0.09 * speedMult;
        ringMesh.rotation.z += dt * 0.025 * speedMult;
        moonPivot.rotation.y += dt * 0.22 * speedMult;
        nyxMesh.rotation.y += dt * 0.075 * speedMult;
        asteroidBelt.rotation.y -= dt * 0.14 * speedMult;
        starfield.rotation.y += dt * 0.003 * speedMult;
      }

      // Cinematic Camera Dive-In when Boot Sequence completes!
      if (bootCompleteRef.current && diveProgress < 1) {
        diveProgress = Math.min(1, diveProgress + dt / 2.0);
      }
      const diveEase = 1 - Math.pow(1 - diveProgress, 4);
      const diveOffsetZ = (1 - diveEase) * 32; // dives straight through the z=56 entry wormhole!

      // Detect entering/changing 360° Free-Inspect Orbit target
      const activeOrbit = orbitTargetRef.current;
      if (activeOrbit !== lastOrbitTarget) {
        lastOrbitTarget = activeOrbit;
        if (activeOrbit && worldCenters[activeOrbit]) {
          orbitRadius = worldCenters[activeOrbit].defaultDist;
          orbitTheta = 0.22;
          orbitPhi = 1.4;
        }
      }

      let warpIntensity = 0;

      if (activeOrbit && worldCenters[activeOrbit]) {
        // 360° Spherical Free-Inspect Orbit Mode
        const targetCenter = worldCenters[activeOrbit].pos;
        if (!isOrbitDragging && !reducedMotion) {
          orbitTheta += dt * 0.12 * Math.max(0.2, speedMult);
        }
        const desiredX = targetCenter.x + orbitRadius * Math.sin(orbitPhi) * Math.sin(orbitTheta);
        const desiredY = targetCenter.y + orbitRadius * Math.cos(orbitPhi);
        const desiredZ = targetCenter.z + orbitRadius * Math.sin(orbitPhi) * Math.cos(orbitTheta);
        camera.position.lerp(camPos.set(desiredX, desiredY, desiredZ), 0.085);
        camera.lookAt(targetCenter);
      } else {
        // Continuous Scroll-Driven Corridor Flight
        const targetP = Math.max(0, Math.min(1, scrollRef.current));
        prevSmoothedProgress = smoothedProgress;
        smoothedProgress += (targetP - smoothedProgress) * 0.068;

        const scrollVelocity = Math.abs(smoothedProgress - prevSmoothedProgress) / Math.max(dt, 0.008);
        const diveVelocity = diveProgress < 0.95 && bootCompleteRef.current ? (1 - diveProgress) * 1.3 : 0;
        warpIntensity = Math.min(1, scrollVelocity * 5.2 + diveVelocity);

        mouseX += (targetMouseX - mouseX) * 0.045;
        mouseY += (targetMouseY - mouseY) * 0.045;

        sampleKeyframes(cameraKeyframes, smoothedProgress, camPos);
        sampleKeyframes(lookAtKeyframes, smoothedProgress, lookPos);

        const parallaxAmp = reducedMotion ? 0 : 1.25;
        camera.position.set(
          camPos.x + mouseX * parallaxAmp,
          camPos.y - mouseY * parallaxAmp * 0.65,
          camPos.z + diveOffsetZ,
        );
        camera.lookAt(lookPos);
      }

      // Sync reactive Web Audio filter cutoff with cosmic velocity & Gargantua proximity
      spaceAudio.updateTelemetry(smoothedProgress, warpIntensity);

      // Update Hyperspace Warp Streaks around camera
      warpMat.opacity = reducedMotion ? 0 : warpIntensity * 0.62;
      if (warpMat.opacity > 0.01) {
        const streakLen = 0.6 + warpIntensity * 5.2;
        const posAttr = warpGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < warpCount; i++) {
          const ox = warpBaseOffsets[i * 3];
          const oy = warpBaseOffsets[i * 3 + 1];
          let oz = warpBaseOffsets[i * 3 + 2] + dt * (18 + warpIntensity * 55);
          if (oz > 4) oz = -30;
          warpBaseOffsets[i * 3 + 2] = oz;

          const px = camera.position.x + ox;
          const py = camera.position.y + oy;
          const pz = camera.position.z + oz;

          posAttr.setXYZ(i * 2, px, py, pz);
          posAttr.setXYZ(i * 2 + 1, px, py, pz - streakLen);
        }
        posAttr.needsUpdate = true;
      }

      // Trigger & animate Meteor Shower bursts!
      if (pendingMeteorBurstRef.current !== lastMeteorBurstHandled) {
        lastMeteorBurstHandled = pendingMeteorBurstRef.current;
        camera.getWorldDirection(camDir);
        spawnMeteorShower(camera.position, camDir);
      }

      if (activeMeteors.length > 0) {
        let aliveCount = 0;
        const mAttr = meteorGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < activeMeteors.length; i++) {
          const m = activeMeteors[i];
          m.life += dt;
          if (m.life < 0 || m.life > m.maxLife) {
            mAttr.setXYZ(i * 2, 0, 0, 999);
            mAttr.setXYZ(i * 2 + 1, 0, 0, 999);
            continue;
          }
          aliveCount++;
          const headX = m.origin.x + m.velocity.x * m.life;
          const headY = m.origin.y + m.velocity.y * m.life;
          const headZ = m.origin.z + m.velocity.z * m.life;
          const tailScale = 0.14;
          mAttr.setXYZ(i * 2, headX, headY, headZ);
          mAttr.setXYZ(
            i * 2 + 1,
            headX - m.velocity.x * tailScale,
            headY - m.velocity.y * tailScale,
            headZ - m.velocity.z * tailScale,
          );
        }
        mAttr.needsUpdate = true;
        meteorMat.opacity = aliveCount > 0 ? 0.92 : 0;
        if (aliveCount === 0 && activeMeteors.every((m) => m.life > m.maxLife)) {
          activeMeteors.length = 0;
          meteorMat.opacity = 0;
        }
      }

      // Keep gravitational lensing arch oriented to camera
      lensedArch.lookAt(camera.position);

      composer.render();
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);

      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const tex of textures) tex.dispose();
      composer.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        className="fixed inset-0 z-0 flex items-center justify-center bg-[#020409] p-6 text-center"
        role="img"
        aria-label="ASTRIS Deep Space Observatory fallback backdrop"
      >
        <p className="max-w-sm text-sm text-[#8E9CB0]">
          WebGL 3D shaders require hardware graphics acceleration. All astrophysics telemetry and
          calculators remain fully interactive.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`fixed inset-0 z-0 h-screen w-screen overflow-hidden ${
        orbitTargetId ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    />
  );
}
