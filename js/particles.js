import * as THREE from 'three';
import { createTulipPetalGeometry } from './tulip.js';

/**
 * Lightweight InstancedMesh of 95 curved 3D tulip petals that float gently
 * around the bouquet (foreground, sideways, and background paths).
 */
export function createPetalParticles(scene, spawnOrigins = []) {
  const PETAL_COUNT = 95;

  // Lightweight curved 3D tulip petal geometry
  const petalGeo = createTulipPetalGeometry({
    width: 0.42,
    height: 0.72,
    cupDepth: 0.14,
    bellyBulge: 0.14,
    tipInward: 0.08,
    segU: 6,
    segV: 8,
  });
  petalGeo.translate(0, -0.35, 0);

  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.46,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const instancedMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
  instancedMesh.castShadow = false;
  instancedMesh.receiveShadow = false;
  instancedMesh.frustumCulled = false;

  // Bright, fresh tulip colors matching the bouquet
  const paletteColors = [
    new THREE.Color('#f77892'), // coral pink
    new THREE.Color('#ffd84d'), // sunny yellow
    new THREE.Color('#ffa085'), // soft peach
    new THREE.Color('#f04a66'), // tulip red
    new THREE.Color('#ffd6e2'), // cream blush
  ];

  const origins =
    spawnOrigins.length > 0
      ? spawnOrigins
      : [new THREE.Vector3(0, 2.0, 0)];

  const particles = [];
  const dummy = new THREE.Object3D();

  function initParticle(p, idx, staggerInitial = false) {
    const origin = origins[idx % origins.length];
    const rand = Math.random;

    // 0 = gentle spiral around bouquet, 1 = drift toward camera, 2 = drift sideways/back
    const roll = idx % 4;
    const type = roll === 0 ? 1 : roll === 1 ? 2 : 0;

    p.type = type;
    p.pos.set(
      origin.x + (rand() - 0.5) * 0.85,
      origin.y + (rand() - 0.5) * 0.55,
      origin.z + (rand() - 0.5) * 0.85
    );

    const angle = rand() * Math.PI * 2;
    p.orbitAngle = angle;
    p.orbitRadius = 0.85 + rand() * 1.25;
    p.orbitSpeed = (0.24 + rand() * 0.3) * (rand() < 0.75 ? 1 : -1);

    if (type === 1) {
      p.vel.set((rand() - 0.5) * 0.52, -0.07 + (rand() - 0.4) * 0.2, 0.58 + rand() * 0.52);
    } else if (type === 2) {
      const side = rand() < 0.5 ? -1 : 1;
      p.vel.set(side * (0.42 + rand() * 0.45), -0.08 + (rand() - 0.45) * 0.22, -0.42 - rand() * 0.46);
    } else {
      p.vel.set(
        Math.cos(angle) * (0.2 + rand() * 0.24),
        -0.12 + (rand() - 0.35) * 0.18,
        Math.sin(angle) * (0.2 + rand() * 0.24)
      );
    }

    p.rot.set(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2);
    p.rotVel.set((rand() - 0.5) * 1.15, (rand() - 0.5) * 1.25, (rand() - 0.5) * 1.0);

    p.baseScale = 0.45 + rand() * 0.52;
    p.flutterPhase = rand() * Math.PI * 2;
    p.flutterFreq = 1.0 + rand() * 1.0;
    p.flutterAmp = 0.2 + rand() * 0.26;

    p.maxAge = 6.0 + rand() * 4.5;
    p.age = staggerInitial ? -(idx / PETAL_COUNT) * 1.8 - rand() * 0.35 : 0;
  }

  for (let i = 0; i < PETAL_COUNT; i++) {
    const p = {
      type: 0,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(),
      rotVel: new THREE.Vector3(),
      baseScale: 1,
      orbitAngle: 0,
      orbitRadius: 1,
      orbitSpeed: 0.2,
      flutterPhase: 0,
      flutterFreq: 1,
      flutterAmp: 0.2,
      age: -1,
      maxAge: 10,
    };
    initParticle(p, i, true);
    particles.push(p);

    instancedMesh.setColorAt(i, paletteColors[i % paletteColors.length]);
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    instancedMesh.setMatrixAt(i, dummy.matrix);
  }
  instancedMesh.instanceColor.needsUpdate = true;
  instancedMesh.instanceMatrix.needsUpdate = true;
  scene.add(instancedMesh);

  let emissionStrength = 0;

  function setEmissionStrength(strength) {
    emissionStrength = Math.max(0, Math.min(1, strength));
  }

  function reset() {
    emissionStrength = 0;
    for (let i = 0; i < PETAL_COUNT; i++) {
      initParticle(particles[i], i, true);
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);
    }
    instancedMesh.instanceMatrix.needsUpdate = true;
  }

  function update(dt, elapsedTime) {
    if (emissionStrength <= 0.001) return;

    const safeDt = Math.min(dt, 0.05);

    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = particles[i];
      p.age += safeDt;

      if (p.age < 0) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      if (p.age >= p.maxAge) {
        initParticle(p, i, false);
        p.age = 0;
      }

      const lifeT = p.age / p.maxAge;
      const flutterX = Math.sin(elapsedTime * p.flutterFreq + p.flutterPhase) * p.flutterAmp;
      const flutterY = Math.cos(elapsedTime * p.flutterFreq * 0.7 + p.flutterPhase) * p.flutterAmp * 0.4;
      const flutterZ = Math.cos(elapsedTime * p.flutterFreq * 0.85 + p.flutterPhase) * p.flutterAmp;

      if (p.type === 0) {
        p.orbitAngle += p.orbitSpeed * safeDt;
        p.orbitRadius += 0.12 * safeDt;
        const swirlX = -Math.sin(p.orbitAngle) * p.orbitSpeed * p.orbitRadius;
        const swirlZ = Math.cos(p.orbitAngle) * p.orbitSpeed * p.orbitRadius;

        p.pos.x += (swirlX * 0.7 + p.vel.x * 0.45 + flutterX * 0.4) * safeDt;
        p.pos.y += (p.vel.y + flutterY * 0.35) * safeDt;
        p.pos.z += (swirlZ * 0.7 + p.vel.z * 0.45 + flutterZ * 0.4) * safeDt;
      } else {
        p.pos.x += (p.vel.x + flutterX * 0.5) * safeDt;
        p.pos.y += (p.vel.y + flutterY * 0.35) * safeDt;
        p.pos.z += (p.vel.z + flutterZ * 0.4) * safeDt;
      }

      p.rot.x += p.rotVel.x * safeDt;
      p.rot.y += p.rotVel.y * safeDt;
      p.rot.z += p.rotVel.z * safeDt;

      let envelope = 1.0;
      if (lifeT < 0.14) {
        envelope = lifeT / 0.14;
        envelope = envelope * envelope * (3 - 2 * envelope);
      } else if (lifeT > 0.76) {
        envelope = (1.0 - lifeT) / 0.24;
        envelope = envelope * envelope * (3 - 2 * envelope);
      }

      dummy.position.copy(p.pos);
      dummy.rotation.copy(p.rot);
      dummy.scale.setScalar(p.baseScale * envelope * emissionStrength);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);
    }

    instancedMesh.instanceMatrix.needsUpdate = true;
  }

  return {
    instancedMesh,
    setEmissionStrength,
    reset,
    update,
  };
}
