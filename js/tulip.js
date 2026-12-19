import * as THREE from 'three';

/**
 * Bright, fresh, luminous tulip color palettes (not dark or heavy).
 */
export const TULIP_PALETTES = {
  coralPink: {
    name: 'coralPink',
    base: '#f0b84a',
    lower: '#e85272',
    mid: '#f77892',
    tip: '#ffc2cf',
  },
  sunnyYellow: {
    name: 'sunnyYellow',
    base: '#e89b1c',
    lower: '#ffbf2b',
    mid: '#ffd84d',
    tip: '#fff4a8',
  },
  softPeach: {
    name: 'softPeach',
    base: '#f5b84c',
    lower: '#f27863',
    mid: '#ffa085',
    tip: '#ffe0cf',
  },
  tulipRed: {
    name: 'tulipRed',
    base: '#e3962b',
    lower: '#d42c49',
    mid: '#f04a66',
    tip: '#ff8da1',
  },
  creamBlush: {
    name: 'creamBlush',
    base: '#f0d884',
    lower: '#fff5e6',
    mid: '#fff8f2',
    tip: '#ffb8cb',
  },
};

const cache = {
  geometries: null,
  petalMaterials: new Map(),
  stemMaterial: null,
  leafMaterial: null,
  stamenMaterial: null,
  pistilMaterial: null,
};

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

/**
 * Generates a lightweight 128x128 gradient texture with subtle tulip petal striations.
 */
function createTulipPetalTexture(palette) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Authentic tulip base-to-tip luminous gradient (warm yellow/gold heart -> vibrant body -> bright tip)
  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0.0, palette.base);
  grad.addColorStop(0.18, palette.lower);
  grad.addColorStop(0.68, palette.mid);
  grad.addColorStop(1.0, palette.tip);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle longitudinal tulip sheen lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 14; i++) {
    const x = (i / 14) * size;
    ctx.beginPath();
    ctx.moveTo(size * 0.5 + (x - size * 0.5) * 0.25, size);
    ctx.quadraticCurveTo(x, size * 0.5, size * 0.5 + (x - size * 0.5) * 0.72, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getTulipPetalMaterial(paletteKey = 'coralPink') {
  const palette = TULIP_PALETTES[paletteKey] || TULIP_PALETTES.coralPink;
  if (cache.petalMaterials.has(palette.name)) {
    return cache.petalMaterials.get(palette.name);
  }

  const mat = new THREE.MeshStandardMaterial({
    map: createTulipPetalTexture(palette),
    roughness: 0.44,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  cache.petalMaterials.set(palette.name, mat);
  return mat;
}

function getBotanicalMaterials() {
  if (!cache.stemMaterial) {
    cache.stemMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#5a9c52'),
      roughness: 0.52,
      metalness: 0.0,
    });
  }
  if (!cache.leafMaterial) {
    cache.leafMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4d8f49'),
      roughness: 0.46,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
  }
  if (!cache.stamenMaterial) {
    cache.stamenMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f5c842'),
      roughness: 0.6,
    });
  }
  if (!cache.pistilMaterial) {
    cache.pistilMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b6d468'),
      roughness: 0.55,
    });
  }
  return {
    stem: cache.stemMaterial,
    leaf: cache.leafMaterial,
    stamen: cache.stamenMaterial,
    pistil: cache.pistilMaterial,
  };
}

/**
 * Builds a smooth, lightweight 3D tulip tepal (petal) geometry.
 * Pivot at base (0, 0, 0), growing upward along +Y.
 * Cupped inward toward -Z (flower center) with iconic rounded goblet curve.
 */
export function createTulipPetalGeometry({
  width = 0.68,
  height = 1.24,
  cupDepth = 0.24,
  bellyBulge = 0.26,
  tipInward = 0.14,
  segU = 10,
  segV = 12,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base, 1 = tip

    // Classic soft rounded-oval tulip tepal silhouette (smooth full apex, never overly sharp)
    const widthProfile = Math.pow(Math.sin(Math.pow(v, 0.68) * Math.PI), 0.72);

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1; // -1..1

      const x = u * (width * 0.5) * Math.max(0.06, widthProfile);
      // Slight gentle rounding at the upper corners for a natural soft tulip cup
      const y = v * height - 0.06 * height * Math.pow(v, 3.0) * (u * u);

      // Transverse cupping: edges (u = ±1) wrap inward (-Z) around flower center
      const cupZ = -cupDepth * Math.sin(v * Math.PI * 0.92) * (u * u);

      // Longitudinal goblet curve: bows smoothly outward (+Z) in lower/mid body, curves gently inward (-Z) near tip
      const bellyZ = bellyBulge * Math.sin(v * Math.PI * 0.88);
      const tipCurveZ = -tipInward * Math.pow(v, 2.5);

      const z = cupZ + bellyZ + tipCurveZ;

      positions.push(x, y, z);
      uvs.push(uNorm, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the signature long, graceful strap-like curving tulip leaf.
 */
export function createTulipLeafGeometry({
  width = 0.48,
  length = 2.65,
  archOut = 0.72,
  segU = 6,
  segV = 14,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    // Broad clasping base tapering gracefully to a soft pointed tip
    const w = width * Math.sin(Math.pow(v, 0.58) * Math.PI * 0.94 + 0.14) * (1 - 0.85 * Math.pow(v, 2.2));

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1;

      const x = u * w * 0.5;
      // Arches gently upward and curves gracefully outward
      const y = v * length - Math.pow(v, 2.5) * 0.28;
      // Channel trough cupping along the length + graceful outward bend
      const trough = -0.09 * Math.sin(v * Math.PI * 0.9) * (u * u);
      const bend = archOut * Math.pow(v, 1.85);
      const z = bend + trough;

      positions.push(x, y, z);
      uvs.push(uNorm, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function getSharedTulipGeometries() {
  if (cache.geometries) return cache.geometries;

  cache.geometries = {
    petalInner: createTulipPetalGeometry({
      width: 0.66,
      height: 1.24,
      cupDepth: 0.25,
      bellyBulge: 0.26,
      tipInward: 0.16,
    }),
    petalOuter: createTulipPetalGeometry({
      width: 0.72,
      height: 1.2,
      cupDepth: 0.23,
      bellyBulge: 0.28,
      tipInward: 0.1,
    }),
    leafLong: createTulipLeafGeometry({
      width: 0.5,
      length: 2.75,
      archOut: 0.78,
    }),
    leafMedium: createTulipLeafGeometry({
      width: 0.44,
      length: 2.15,
      archOut: 0.62,
    }),
    pistil: new THREE.CylinderGeometry(0.032, 0.045, 0.36, 7),
    stamen: new THREE.CylinderGeometry(0.012, 0.012, 0.28, 5),
    anther: new THREE.SphereGeometry(0.026, 6, 6),
  };

  return cache.geometries;
}

/**
 * Builds an animatable 6-petal tulip flower head (3 outer + 3 inner tepals + pistil & stamens).
 */
function createTulipHead(palette, rand) {
  const geos = getSharedTulipGeometries();
  const mats = getBotanicalMaterials();
  const petalMat = getTulipPetalMaterial(palette);

  const headGroup = new THREE.Group();

  // Center Pistil & 6 Golden Stamens
  const pistil = new THREE.Mesh(geos.pistil, mats.pistil);
  pistil.position.y = 0.22;
  headGroup.add(pistil);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sGroup = new THREE.Group();
    sGroup.rotation.y = a;

    const filament = new THREE.Mesh(geos.stamen, mats.stamen);
    filament.position.set(0, 0.18, 0.08);
    filament.rotation.x = 0.22;
    sGroup.add(filament);

    const anther = new THREE.Mesh(geos.anther, mats.stamen);
    anther.position.set(0, 0.33, 0.11);
    anther.scale.set(0.8, 1.5, 0.8);
    sGroup.add(anther);

    headGroup.add(sGroup);
  }

  // Six Tulip Tepals: 3 Inner + 3 Outer alternating every 60 degrees
  const petals = [];
  const baseRot = rand() * Math.PI * 2;

  for (let i = 0; i < 6; i++) {
    const isOuter = i % 2 === 1;
    const angle = baseRot + (i / 6) * Math.PI * 2 + (rand() - 0.5) * 0.05;

    const holder = new THREE.Group();
    holder.rotation.y = angle;
    holder.position.y = isOuter ? 0.0 : 0.025;

    const pivot = new THREE.Group();
    const mesh = new THREE.Mesh(isOuter ? geos.petalOuter : geos.petalInner, petalMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    pivot.add(mesh);
    holder.add(pivot);
    headGroup.add(holder);

    petals.push({
      pivot,
      mesh,
      closedRadius: isOuter ? 0.065 : 0.035,
      openRadius: isOuter ? 0.14 : 0.095,
      closedTilt: isOuter ? -0.11 : -0.18,
      openTilt: isOuter ? 0.52 + rand() * 0.08 : 0.31 + rand() * 0.06,
      startRatio: isOuter ? 0.04 : 0.28,
      endRatio: isOuter ? 0.72 : 1.0,
      scaleVar: 0.96 + rand() * 0.08,
    });
  }

  function applyBloom(progress) {
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const t = smoothstep(p.startRatio, p.endRatio, progress);
      p.pivot.position.z = THREE.MathUtils.lerp(p.closedRadius, p.openRadius, t);
      p.pivot.rotation.x = THREE.MathUtils.lerp(p.closedTilt, p.openTilt, t);
      const sx = p.scaleVar * (0.9 + 0.14 * t);
      const sy = p.scaleVar * (0.94 + 0.08 * t);
      p.mesh.scale.set(sx, sy, 1);
    }
  }

  applyBloom(0);

  return { headGroup, applyBloom };
}

/**
 * Creates a single lightweight 3D Tulip whose stem grows smoothly from the base,
 * followed by leaf unfurling, side-stem blossoms, bud swelling, and 6-petal blooming.
 */
export function createTulip({
  palette = 'coralPink',
  headScale = 1.0,
  stemCurve = null,
  stemRadius = 0.052,
  seed = 1,
  leafYaw = 0,
  sideFlowers = [],
} = {}) {
  const geos = getSharedTulipGeometries();
  const mats = getBotanicalMaterials();

  let rng = Math.floor(seed * 9301 + 49297) % 233280;
  const rand = () => {
    rng = (rng * 9301 + 49297) % 233280;
    return rng / 233280;
  };

  const root = new THREE.Group();

  // 1. Curved Tulip Stem with zero-allocation progressive growth via drawRange
  const curve =
    stemCurve ||
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -3.2, 0),
      new THREE.Vector3(0.06, -1.2, 0.04),
      new THREE.Vector3(0, 1.4, 0),
    ]);

  const tubularSegments = 24;
  const radialSegments = 7;
  const stemGeo = new THREE.TubeGeometry(curve, tubularSegments, stemRadius, radialSegments, false);
  stemGeo.setDrawRange(0, 0);

  const stemMesh = new THREE.Mesh(stemGeo, mats.stem);
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  root.add(stemMesh);

  // 2. Signature Long Strap Tulip Leaves attached near lower-mid stem
  const leaves = [];
  const leafConfigs = [
    { t: 0.15, geo: geos.leafLong, yaw: leafYaw, basePitch: 0.16, openPitch: 0.36, scale: 0.92 + rand() * 0.14 },
    { t: 0.27, geo: geos.leafMedium, yaw: leafYaw + Math.PI * 0.85 + (rand() - 0.5) * 0.4, basePitch: 0.14, openPitch: 0.42, scale: 0.85 + rand() * 0.14 },
  ];

  leafConfigs.forEach((cfg) => {
    const pos = curve.getPoint(cfg.t);
    const holder = new THREE.Group();
    holder.position.copy(pos);
    holder.rotation.y = cfg.yaw;

    const leafMesh = new THREE.Mesh(cfg.geo, mats.leaf);
    leafMesh.castShadow = true;
    leafMesh.receiveShadow = true;
    holder.add(leafMesh);
    holder.scale.setScalar(0.0001);
    root.add(holder);

    leaves.push({
      holder,
      startT: cfg.t,
      basePitch: cfg.basePitch,
      openPitch: cfg.openPitch,
      targetScale: cfg.scale,
    });
  });

  // 3. Main Tulip Flower Head at the top of the stem
  const topPoint = curve.getPoint(1);
  const topTangent = curve.getTangent(1).normalize();
  const upVec = new THREE.Vector3(0, 1, 0);

  const mainHead = createTulipHead(palette, rand);
  const headGroup = mainHead.headGroup;
  headGroup.position.copy(topPoint);
  headGroup.quaternion.setFromUnitVectors(upVec, topTangent);
  headGroup.scale.setScalar(0.0001);
  root.add(headGroup);

  // 4. Side-Stem Blooming Tulips sprouting directly along the mid/upper stem
  const sideNodes = [];
  sideFlowers.forEach((sf) => {
    const attachPos = curve.getPoint(sf.t);
    const dirX = Math.sin(sf.yaw);
    const dirZ = Math.cos(sf.yaw);
    const len = sf.length ?? 0.72;
    const out = sf.outward ?? 0.42;

    const shootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(dirX * out * 0.55, len * 0.48, dirZ * out * 0.55),
      new THREE.Vector3(dirX * out, len, dirZ * out),
    ]);

    const shootTubular = 10;
    const shootRadial = 6;
    const shootGeo = new THREE.TubeGeometry(shootCurve, shootTubular, stemRadius * 0.68, shootRadial, false);
    shootGeo.setDrawRange(0, 0);

    const branchGroup = new THREE.Group();
    branchGroup.position.copy(attachPos);

    const shootMesh = new THREE.Mesh(shootGeo, mats.stem);
    shootMesh.castShadow = true;
    branchGroup.add(shootMesh);

    const sideHead = createTulipHead(sf.palette || palette, rand);
    const sTip = shootCurve.getPoint(1);
    const sTan = shootCurve.getTangent(1).normalize();
    sideHead.headGroup.position.copy(sTip);
    sideHead.headGroup.quaternion.setFromUnitVectors(upVec, sTan);
    sideHead.headGroup.scale.setScalar(0.0001);
    branchGroup.add(sideHead.headGroup);

    root.add(branchGroup);

    sideNodes.push({
      startT: sf.t,
      shootGeo,
      shootMesh,
      shootTubular,
      shootRadial,
      headGroup: sideHead.headGroup,
      applyBloom: sideHead.applyBloom,
      targetScale: sf.scale ?? 0.68,
      bloomDelay: sf.bloomDelay ?? 0.12,
    });
  });

  let stemGrowth = 0;
  let budGrowth = 0;
  let bloomProgress = 0;

  /**
   * Controls progressive growth of the stem (0..1), leaves, and side shoots along the stem.
   */
  function setStemGrowth(progress) {
    stemGrowth = clamp01(progress);

    const visibleSegments = Math.round(stemGrowth * tubularSegments);
    const indexCount = visibleSegments * radialSegments * 6;
    stemGeo.setDrawRange(0, indexCount);
    stemMesh.visible = visibleSegments > 0;

    // Unfurl strap leaves as stem grows past their attachment height
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i];
      const lt = smoothstep(l.startT, Math.min(1.0, l.startT + 0.55), stemGrowth);
      if (lt <= 0.001) {
        l.holder.visible = false;
      } else {
        l.holder.visible = true;
        const sx = l.targetScale * (0.35 + 0.65 * lt);
        const sy = l.targetScale * lt;
        l.holder.scale.set(sx, sy, sx);
        l.holder.rotation.x = THREE.MathUtils.lerp(l.basePitch, l.openPitch, lt);
      }
    }

    // Grow side shoots & swell their buds as main stem passes their attachment point
    for (let i = 0; i < sideNodes.length; i++) {
      const sn = sideNodes[i];
      const st = smoothstep(sn.startT, Math.min(1.0, sn.startT + 0.28), stemGrowth);
      const segs = Math.round(st * sn.shootTubular);
      sn.shootGeo.setDrawRange(0, segs * sn.shootRadial * 6);
      sn.shootMesh.visible = segs > 0;

      const sb = smoothstep(sn.startT + 0.18, Math.min(1.0, sn.startT + 0.42), stemGrowth);
      if (sb <= 0.001) {
        sn.headGroup.visible = false;
        sn.headGroup.scale.setScalar(0.0001);
      } else {
        sn.headGroup.visible = true;
        const s = sn.targetScale * sb;
        sn.headGroup.scale.set(s * (0.75 + 0.25 * sb), s, s * (0.75 + 0.25 * sb));
      }
    }
  }

  /**
   * Controls emergence & swelling of the main closed tulip bud at the tip of the stem (0..1).
   */
  function setBudGrowth(progress) {
    budGrowth = clamp01(progress);
    if (budGrowth <= 0.001) {
      headGroup.visible = false;
      headGroup.scale.setScalar(0.0001);
    } else {
      headGroup.visible = true;
      const s = headScale * smoothstep(0, 1, budGrowth);
      headGroup.scale.set(s * (0.72 + 0.28 * budGrowth), s, s * (0.72 + 0.28 * budGrowth));
    }
  }

  /**
   * Controls opening of both the main tulip and its side-stem tulips (0..1).
   */
  function setBloom(progress) {
    bloomProgress = clamp01(progress);
    mainHead.applyBloom(bloomProgress);

    for (let i = 0; i < sideNodes.length; i++) {
      const sn = sideNodes[i];
      const subP = smoothstep(sn.bloomDelay, 1.0, bloomProgress);
      sn.applyBloom(subP);
    }
  }

  setStemGrowth(0);
  setBudGrowth(0);
  setBloom(0);

  return {
    group: root,
    headGroup,
    palette,
    setStemGrowth,
    setBudGrowth,
    setBloom,
    getBloom: () => bloomProgress,
    getWorldHeadPosition: (target = new THREE.Vector3()) => headGroup.getWorldPosition(target),
    baseHeadQuaternion: headGroup.quaternion.clone(),
  };
}
