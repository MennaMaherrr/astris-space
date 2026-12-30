/**
 * Custom GLSL Shaders for ASTRIS 3D Deep Space Observatory:
 * - Animated 3D FBM Plasma Star (SOLARIS-IX)
 * - Fresnel Solar Corona & Atmospheric Scattering Halo
 * - Procedural Pelagic Exoplanet Surface & Clouds (AURELIA)
 * - Multi-Band Crystalline Planetary Rings
 * - Relativistic Black Hole Accretion Disk & Photon Lensing (GARGANTUA-04)
 * - Multi-Temperature Twinkling Spectral Starfield
 */

const GLSL_NOISE_3D = /* glsl */ `
float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3D(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(
      mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
      mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
      f.y
    ),
    mix(
      mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
      mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
      f.y
    ),
    f.z
  );
}

float fbm(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise3D(p);
    p = p * 2.07 + vec3(13.1, 7.7, 5.3);
    amplitude *= 0.5;
  }
  return value;
}
`;

export const PLASMA_STAR_VERTEX = /* glsl */ `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vPosition = position;
  vNormal = normalize(normalMatrix * normal);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const PLASMA_STAR_FRAGMENT = /* glsl */ `
uniform float uTime;
varying vec3 vPosition;
varying vec3 vWorldNormal;
varying vec3 vViewDir;
${GLSL_NOISE_3D}

void main() {
  vec3 p = normalize(vPosition) * 3.1;
  float warp = fbm(p + vec3(uTime * 0.14, -uTime * 0.09, uTime * 0.11));
  float plasma = fbm(p * 1.45 + vec3(warp * 2.2) - vec3(uTime * 0.18, uTime * 0.06, 0.0));
  float spots = smoothstep(0.24, 0.42, fbm(p * 2.1 - vec3(0.0, uTime * 0.08, 0.0)));

  vec3 deepCrimson = vec3(0.45, 0.07, 0.02);
  vec3 moltenOrange = vec3(0.98, 0.36, 0.06);
  vec3 solarGold = vec3(1.0, 0.76, 0.28);
  vec3 whiteCore = vec3(1.0, 0.98, 0.88);

  vec3 col = mix(deepCrimson, moltenOrange, smoothstep(0.22, 0.55, plasma));
  col = mix(col, solarGold, smoothstep(0.48, 0.74, plasma));
  col = mix(col, whiteCore, smoothstep(0.72, 0.92, plasma));
  col *= mix(0.55, 1.08, spots);

  // Bright solar limb glow
  float fresnel = pow(1.0 - max(dot(normalize(vWorldNormal), normalize(vViewDir)), 0.0), 2.4);
  col += vec3(1.0, 0.62, 0.2) * fresnel * 1.15;

  gl_FragColor = vec4(col, 1.0);
}
`;

export const FRESNEL_HALO_VERTEX = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const FRESNEL_HALO_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uPower;
uniform float uIntensity;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  float ndv = abs(dot(normalize(vWorldNormal), normalize(vViewDir)));
  float glow = pow(1.0 - clamp(ndv, 0.0, 1.0), uPower) * uIntensity;
  gl_FragColor = vec4(uColor * glow, clamp(glow, 0.0, 1.0));
}
`;

export const EXOPLANET_VERTEX = /* glsl */ `
varying vec3 vLocalPos;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vLocalPos = normalize(position);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const EXOPLANET_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
varying vec3 vLocalPos;
varying vec3 vWorldNormal;
varying vec3 vViewDir;
${GLSL_NOISE_3D}

void main() {
  vec3 n = normalize(vWorldNormal);
  vec3 v = normalize(vViewDir);
  vec3 sun = normalize(uSunDir);

  // Latitude bands + procedural continents & deep oceans
  vec3 coord = vLocalPos * 2.6;
  float continent = fbm(coord + vec3(1.8, 0.4, 2.3));
  float detail = fbm(coord * 2.8 + vec3(4.2, -1.5, 0.9));

  // Animated swirling atmospheric cloud bands
  vec3 cloudCoord = vec3(vLocalPos.x * 3.2 + uTime * 0.035, vLocalPos.y * 5.6, vLocalPos.z * 3.2);
  float clouds = smoothstep(0.47, 0.75, fbm(cloudCoord + vec3(detail * 0.65)));

  // Polar ice caps
  float pole = smoothstep(0.72, 0.93, abs(vLocalPos.y) + (detail - 0.5) * 0.16);

  vec3 deepOcean = vec3(0.03, 0.14, 0.34);
  vec3 shallowSea = vec3(0.08, 0.38, 0.58);
  vec3 highland = vec3(0.24, 0.36, 0.44);
  vec3 iceColor = vec3(0.84, 0.93, 0.99);

  float landMask = smoothstep(0.51, 0.60, continent);
  vec3 surface = mix(deepOcean, shallowSea, smoothstep(0.32, 0.52, continent));
  surface = mix(surface, highland, landMask);
  surface = mix(surface, iceColor, pole);

  // Specular sun glint on pelagic oceans
  vec3 halfVec = normalize(sun + v);
  float oceanSpec = pow(max(dot(n, halfVec), 0.0), 42.0) * (1.0 - landMask) * (1.0 - clouds) * 0.75;

  // Blend crisp atmospheric clouds over surface
  vec3 baseCol = mix(surface, vec3(0.92, 0.97, 1.0), clouds * 0.82);

  // Diffuse day/night terminator + subtle ambient nightglow
  float ndl = dot(n, sun);
  float diffuse = smoothstep(-0.18, 0.85, ndl);
  vec3 twilightTint = vec3(0.18, 0.42, 0.78) * smoothstep(-0.25, 0.08, ndl) * (1.0 - smoothstep(0.08, 0.35, ndl)) * 0.45;

  // Rayleigh Fresnel atmospheric rim
  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.2);
  vec3 atmoRim = vec3(0.38, 0.80, 1.0) * fresnel * (0.35 + 0.85 * max(ndl + 0.25, 0.0));

  vec3 finalCol = baseCol * (0.06 + diffuse * 1.05) + vec3(0.75, 0.92, 1.0) * oceanSpec * diffuse + twilightTint + atmoRim;
  gl_FragColor = vec4(finalCol, 1.0);
}
`;

export const PLANET_RING_VERTEX = /* glsl */ `
varying vec3 vLocalPos;

void main() {
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const PLANET_RING_FRAGMENT = /* glsl */ `
uniform float uInnerRadius;
uniform float uOuterRadius;
uniform float uTime;
varying vec3 vLocalPos;

void main() {
  float r = length(vLocalPos.xy);
  float t = clamp((r - uInnerRadius) / (uOuterRadius - uInnerRadius), 0.0, 1.0);

  // Multi-frequency crystalline ice ring bands + Cassini-style divisions
  float fineBands = 0.5 + 0.5 * sin(t * 78.0);
  float medBands = 0.5 + 0.5 * sin(t * 24.0 + 1.2);
  float cassiniGap = 1.0 - smoothstep(0.54, 0.58, t) * (1.0 - smoothstep(0.62, 0.66, t)) * 0.88;
  float innerFade = smoothstep(0.0, 0.12, t);
  float outerFade = 1.0 - smoothstep(0.84, 1.0, t);

  float angle = atan(vLocalPos.y, vLocalPos.x);
  float shimmer = 0.86 + 0.14 * sin(angle * 6.0 - uTime * 0.35);

  vec3 iceCyan = vec3(0.55, 0.84, 1.0);
  vec3 warmDust = vec3(0.86, 0.82, 0.74);
  vec3 col = mix(iceCyan, warmDust, medBands * 0.45) * shimmer;

  float alpha = (0.28 + 0.44 * fineBands * medBands) * cassiniGap * innerFade * outerFade;
  if (alpha < 0.01) discard;

  gl_FragColor = vec4(col, alpha * 0.85);
}
`;

export const ACCRETION_DISK_VERTEX = /* glsl */ `
varying vec3 vLocalPos;

void main() {
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const ACCRETION_DISK_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uInnerRadius;
uniform float uOuterRadius;
varying vec3 vLocalPos;
${GLSL_NOISE_3D}

void main() {
  float r = length(vLocalPos.xy);
  float t = clamp((r - uInnerRadius) / (uOuterRadius - uInnerRadius), 0.0, 1.0);
  float angle = atan(vLocalPos.y, vLocalPos.x);

  // Keplerian differential swirl (inner plasma rotates dramatically faster)
  float swirlAngle = angle + (1.0 - t) * 5.2 - uTime * (1.45 - t * 0.85);
  vec3 sampleP = vec3(cos(swirlAngle) * (1.6 + t * 2.8), sin(swirlAngle) * (1.6 + t * 2.8), t * 3.5 - uTime * 0.22);
  float streaks = fbm(sampleP);
  float fineFilaments = fbm(sampleP * 2.4 + vec3(streaks * 1.4));

  // Doppler beaming (one side appears slightly brighter as plasma approaches camera)
  float doppler = 0.8 + 0.35 * cos(angle - 0.55);

  vec3 whiteHot = vec3(1.0, 0.97, 0.88);
  vec3 brightGold = vec3(1.0, 0.72, 0.30);
  vec3 emberOrange = vec3(0.92, 0.30, 0.08);
  vec3 deepCrimson = vec3(0.32, 0.05, 0.04);

  vec3 col = mix(whiteHot, brightGold, smoothstep(0.0, 0.26, t));
  col = mix(col, emberOrange, smoothstep(0.24, 0.62, t));
  col = mix(col, deepCrimson, smoothstep(0.58, 0.98, t));

  float intensity = (0.42 + 0.88 * streaks * fineFilaments) * doppler;
  float innerPhotonBoost = exp(-t * 16.0) * 1.15;

  float innerEdge = smoothstep(0.0, 0.05, t);
  float outerEdge = 1.0 - smoothstep(0.65, 1.0, t);
  float alpha = clamp((intensity * 0.85 + innerPhotonBoost) * innerEdge * outerEdge, 0.0, 1.0);

  if (alpha < 0.01) discard;
  gl_FragColor = vec4((col * intensity + whiteHot * innerPhotonBoost), alpha);
}
`;

export const STARFIELD_VERTEX = /* glsl */ `
attribute float aScale;
attribute vec3 aColor;
attribute float aPhase;
uniform float uTime;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vColor = aColor;
  float twinkle = 0.68 + 0.32 * sin(uTime * 1.8 + aPhase);
  vAlpha = twinkle;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aScale * uPixelRatio * (260.0 / max(-mvPosition.z, 1.0));
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const STARFIELD_FRAGMENT = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);
  if (dist > 0.5) discard;
  float core = exp(-dist * dist * 16.0);
  gl_FragColor = vec4(vColor, core * vAlpha);
}
`;

export const VOLCANIC_PLANET_VERTEX = /* glsl */ `
varying vec3 vLocalPos;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vLocalPos = normalize(position);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const VOLCANIC_PLANET_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
varying vec3 vLocalPos;
varying vec3 vWorldNormal;
varying vec3 vViewDir;
${GLSL_NOISE_3D}

void main() {
  vec3 n = normalize(vWorldNormal);
  vec3 v = normalize(vViewDir);
  vec3 sun = normalize(uSunDir);

  vec3 p = vLocalPos * 2.8;
  float warp = fbm(p + vec3(0.0, uTime * 0.025, 0.0));
  // Sharp tectonic lava fissures cutting through dark obsidian basalt crust
  float primaryField = fbm(p * 1.55 + vec3(warp * 1.4));
  float secondaryField = fbm(p * 3.3 - vec3(warp * 0.85, uTime * 0.02, 0.0));
  float mainCrack = 1.0 - smoothstep(0.0, 0.052, abs(primaryField - 0.5));
  float microCrack = (1.0 - smoothstep(0.0, 0.028, abs(secondaryField - 0.51))) * 0.65;
  float fissure = clamp(mainCrack + microCrack, 0.0, 1.0);

  float lavaPulse = 0.88 + 0.12 * sin(uTime * 2.2 + warp * 9.0);
  float rockTex = fbm(p * 4.8);

  vec3 basaltDark = vec3(0.035, 0.032, 0.042);
  vec3 basaltLit = vec3(0.16, 0.13, 0.14);
  vec3 crust = mix(basaltDark, basaltLit, rockTex);

  float ndl = max(dot(n, sun), 0.0);
  vec3 litCrust = crust * (0.28 + ndl * 1.15);

  // Incandescent molten lava veins (selectively triggers Bloom without washing out crust)
  vec3 deepMagma = vec3(0.85, 0.14, 0.03);
  vec3 brightLava = vec3(1.0, 0.52, 0.10);
  vec3 coreLava = vec3(1.0, 0.86, 0.45);

  vec3 magmaCol = mix(deepMagma, brightLava, smoothstep(0.2, 0.65, fissure));
  magmaCol = mix(magmaCol, coreLava, smoothstep(0.75, 0.98, fissure));

  // Subtle crimson volcanic haze rim
  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.4);
  vec3 ashRim = vec3(0.78, 0.22, 0.09) * fresnel * 0.65;

  vec3 finalCol = litCrust * (1.0 - fissure * 0.75) + magmaCol * fissure * 1.28 * lavaPulse + ashRim;
  gl_FragColor = vec4(finalCol, 1.0);
}
`;

export const WORMHOLE_PORTAL_VERTEX = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const WORMHOLE_PORTAL_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
varying vec2 vUv;

void main() {
  vec2 centered = vUv - vec2(0.5);
  float r = length(centered) * 2.0;
  float angle = atan(centered.y, centered.x);

  // Crisp glowing concentric energy ring that camera dives right through
  float ring = exp(-pow((r - 0.78) * 10.5, 2.0));
  float outerHalo = exp(-pow((r - 0.82) * 4.2, 2.0)) * 0.45;
  float spiral = 0.68 + 0.32 * sin(angle * 8.0 - uTime * 2.6 + r * 10.0);

  float edgeFade = 1.0 - smoothstep(0.82, 0.98, r);
  float alpha = (ring + outerHalo) * spiral * edgeFade;
  if (alpha < 0.015) discard;

  vec3 col = mix(uColor, vec3(0.95, 0.97, 1.0), ring * 0.35);
  gl_FragColor = vec4(col * 0.95, clamp(alpha * 0.52, 0.0, 1.0));
}
`;
