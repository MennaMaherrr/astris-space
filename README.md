# ASTRIS — Interactive 3D Deep Space Observatory

A continuous, scroll-choreographed 3D WebGL & custom GLSL space voyage built with **React 19**, **TypeScript (strict)**, **Three.js**, **Tailwind CSS v4**, and **Vitest**.

## Highlights
- **Custom GLSL Shaders (`src/shaders/cosmicShaders.ts`):**
  - **SOLARIS-IX:** 3D multi-octave FBM boiling plasma photosphere + dual Fresnel corona halo + orbiting ember field.
  - **AURELIA:** Procedural pelagic super-Earth with ocean sun-glint, animated atmospheric clouds, polar caps, Rayleigh Fresnel sky rim, and multi-band crystalline rings with Cassini gaps.
  - **GARGANTUA-04:** Pitch-black event horizon, razor-sharp photon ring, Keplerian differential-rotation relativistic accretion disk, and gravitationally lensed upper/lower light arches.
  - **Spectral Starfield:** 6,500 twinkling multi-temperature stars + volumetric nebula dust sprites.
- **Continuous Catmull-Rom Spline Camera Flight:** Inertia-smoothed scroll choreography + cursor parallax + hands-free **Auto-Pilot** flight + **Pure Cinema Mode**.
- **Real Physics Lab (`src/utils/astrophysics.ts`):** Surface gravity weight simulator and Schwarzschild black hole gravitational time dilation calculator (`t' = t / √(1 - Rs/r)`), fully unit-tested with **Vitest**.
