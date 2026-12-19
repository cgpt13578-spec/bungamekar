import * as THREE from 'three';
import { createTulip } from './tulip.js';

/**
 * Composes a natural, fresh hand-tied spiral bouquet of 15 tulips.
 * Only tulip flowers, smooth growing stems, and curving strap-like tulip leaves.
 */
export function createBouquet() {
  const bouquetGroup = new THREE.Group();
  const tulips = [];

  // 1 central hero tulip + 5 inner ring + 9 outer ring = 15 lush tulips
  const specs = [
    // Center hero tulip (tallest)
    { ring: 0, angle: 0.1, radius: 0.06, height: 2.45, tiltOut: 0.04, scale: 1.08, palette: 'coralPink', order: 0 },

    // Inner ring (5 tulips)
    { ring: 1, angle: 0.25, radius: 0.78, height: 2.2, tiltOut: 0.2, scale: 1.02, palette: 'sunnyYellow', order: 1 },
    { ring: 1, angle: 1.5, radius: 0.82, height: 2.12, tiltOut: 0.22, scale: 1.0, palette: 'creamBlush', order: 2 },
    { ring: 1, angle: 2.75, radius: 0.76, height: 2.26, tiltOut: 0.19, scale: 1.04, palette: 'softPeach', order: 3 },
    { ring: 1, angle: 4.0, radius: 0.84, height: 2.1, tiltOut: 0.23, scale: 0.98, palette: 'tulipRed', order: 4 },
    { ring: 1, angle: 5.25, radius: 0.78, height: 2.22, tiltOut: 0.21, scale: 1.02, palette: 'coralPink', order: 5 },

    // Outer ring (9 tulips) - varied heights & graceful outward bend
    { ring: 2, angle: 0.0, radius: 1.52, height: 1.62, tiltOut: 0.44, scale: 0.96, palette: 'tulipRed', order: 6 },
    { ring: 2, angle: 0.7, radius: 1.46, height: 1.78, tiltOut: 0.38, scale: 0.94, palette: 'softPeach', order: 7 },
    { ring: 2, angle: 1.4, radius: 1.56, height: 1.54, tiltOut: 0.46, scale: 0.97, palette: 'sunnyYellow', order: 8 },
    { ring: 2, angle: 2.1, radius: 1.48, height: 1.74, tiltOut: 0.4, scale: 0.95, palette: 'coralPink', order: 9 },
    { ring: 2, angle: 2.8, radius: 1.54, height: 1.58, tiltOut: 0.45, scale: 0.96, palette: 'creamBlush', order: 10 },
    { ring: 2, angle: 3.5, radius: 1.45, height: 1.76, tiltOut: 0.39, scale: 0.93, palette: 'sunnyYellow', order: 11 },
    { ring: 2, angle: 4.2, radius: 1.55, height: 1.56, tiltOut: 0.46, scale: 0.96, palette: 'coralPink', order: 12 },
    { ring: 2, angle: 4.9, radius: 1.46, height: 1.72, tiltOut: 0.41, scale: 0.94, palette: 'softPeach', order: 13 },
    { ring: 2, angle: 5.6, radius: 1.52, height: 1.64, tiltOut: 0.43, scale: 0.95, palette: 'creamBlush', order: 14 },
  ];

  const waistY = -1.15;
  const bottomY = -3.35;

  specs.forEach((spec, idx) => {
    const cosA = Math.cos(spec.angle);
    const sinA = Math.sin(spec.angle);

    // Spiral convergence at bouquet waist
    const spiralTwist = 0.36;
    const waistRadius = spec.ring === 0 ? 0.04 : spec.ring === 1 ? 0.14 : 0.24;
    const waistAngle = spec.angle - spiralTwist;

    const bottomRadius = spec.ring === 0 ? 0.1 : spec.ring === 1 ? 0.3 : 0.56;
    const bottomAngle = spec.angle - spiralTwist * 2.0;
    const cutVar = ((idx * 29) % 8) * 0.035;

    const pBottom = new THREE.Vector3(
      Math.cos(bottomAngle) * bottomRadius,
      bottomY + cutVar,
      Math.sin(bottomAngle) * bottomRadius
    );

    const pWaist = new THREE.Vector3(
      Math.cos(waistAngle) * waistRadius,
      waistY + (spec.ring === 2 ? -0.05 : 0.05),
      Math.sin(waistAngle) * waistRadius
    );

    const headPos = new THREE.Vector3(
      cosA * spec.radius,
      spec.height,
      sinA * spec.radius
    );

    // Graceful tulip neck bend slightly outward
    const neckDist = Math.max(0, spec.radius - Math.sin(spec.tiltOut) * 0.58);
    const pNeck = new THREE.Vector3(
      cosA * neckDist,
      spec.height - Math.cos(spec.tiltOut) * 0.9,
      sinA * neckDist
    );

    const stemCurve = new THREE.CatmullRomCurve3([pBottom, pWaist, pNeck, headPos]);
    const outwardYaw = Math.atan2(cosA, sinA);

    // Side-stem tulip blossoms growing directly along the mid-to-upper stems
    const palettePool = ['coralPink', 'sunnyYellow', 'softPeach', 'tulipRed', 'creamBlush'];
    const sideFlowers = [];

    if (spec.ring === 2) {
      // Every outer stem grows a lower-mid blooming tulip facing gracefully outward
      sideFlowers.push({
        t: 0.52 + (idx % 3) * 0.04,
        yaw: outwardYaw + ((idx % 2 === 0 ? 1 : -1) * 0.28),
        length: 0.72 + (idx % 2) * 0.14,
        outward: 0.44 + (idx % 2) * 0.1,
        scale: 0.68 + (idx % 3) * 0.04,
        palette: palettePool[(idx + 2) % palettePool.length],
        bloomDelay: 0.1,
      });

      // Alternate outer stems get a second smaller blossom slightly higher along the stem
      if (idx % 2 === 0) {
        sideFlowers.push({
          t: 0.68,
          yaw: outwardYaw - 0.52,
          length: 0.58,
          outward: 0.36,
          scale: 0.58,
          palette: palettePool[(idx + 4) % palettePool.length],
          bloomDelay: 0.2,
        });
      }
    } else if (spec.ring === 1) {
      // Inner ring stems sprout a mid-height blossom to fill the heart of the bouquet
      sideFlowers.push({
        t: 0.62 + (idx % 2) * 0.05,
        yaw: outwardYaw + 0.35,
        length: 0.62,
        outward: 0.38,
        scale: 0.66,
        palette: palettePool[(idx + 1) % palettePool.length],
        bloomDelay: 0.14,
      });
    }

    const tulip = createTulip({
      palette: spec.palette,
      headScale: spec.scale,
      stemCurve,
      stemRadius: spec.ring === 0 ? 0.058 : spec.ring === 1 ? 0.052 : 0.048,
      seed: idx + 7,
      leafYaw: outwardYaw,
      sideFlowers,
    });

    tulip.order = spec.order;
    tulip.swayPhase = idx * 0.77;

    bouquetGroup.add(tulip.group);
    tulips.push(tulip);
  });

  const tulipsByOrder = [...tulips].sort((a, b) => a.order - b.order);

  bouquetGroup.position.y = 0.15;

  const tempEuler = new THREE.Euler();
  const tempQuat = new THREE.Quaternion();

  function update(elapsedTime, swayIntensity = 1.0) {
    bouquetGroup.rotation.z = Math.sin(elapsedTime * 0.55) * 0.016 * swayIntensity;
    bouquetGroup.rotation.x = Math.cos(elapsedTime * 0.42) * 0.01 * swayIntensity;

    for (let i = 0; i < tulips.length; i++) {
      const t = tulips[i];
      const phase = t.swayPhase;
      tempEuler.set(
        Math.sin(elapsedTime * 0.85 + phase) * 0.016 * swayIntensity,
        0,
        Math.cos(elapsedTime * 0.72 + phase * 1.2) * 0.016 * swayIntensity
      );
      tempQuat.setFromEuler(tempEuler);
      t.headGroup.quaternion.copy(t.baseHeadQuaternion).multiply(tempQuat);
    }
  }

  function resetAll() {
    for (let i = 0; i < tulips.length; i++) {
      tulips[i].setStemGrowth(0);
      tulips[i].setBudGrowth(0);
      tulips[i].setBloom(0);
    }
  }

  function getFlowerHeadPositions() {
    bouquetGroup.updateMatrixWorld(true);
    return tulips.map((t) => t.getWorldHeadPosition(new THREE.Vector3()));
  }

  return {
    group: bouquetGroup,
    tulips,
    tulipsByOrder,
    update,
    resetAll,
    getFlowerHeadPositions,
  };
}
