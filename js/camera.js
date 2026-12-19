import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';

/**
 * Sets up the cinematic 3D perspective camera and smooth OrbitControls.
 * Framed slightly from front and above so the entire rose bouquet stays comfortably visible.
 */
export function createCameraController(renderer) {
  const aspect = window.innerWidth / window.innerHeight;
  const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 100);

  const defaultTarget = new THREE.Vector3(0, 0.25, 0);

  function computeResponsivePosition(width, height) {
    const ratio = width / height;
    // Ensure the full bouquet (from stem base to tallest tulip tip) fits with comfortable margin
    const distanceFactor = ratio < 0.75 ? 1.42 : ratio < 1.1 ? 1.18 : 1.0;
    return new THREE.Vector3(0, 2.35 * distanceFactor, 13.4 * distanceFactor);
  }

  const initialPos = computeResponsivePosition(window.innerWidth, window.innerHeight);
  camera.position.copy(initialPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(defaultTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.85;
  controls.minDistance = 5.5;
  controls.maxDistance = 22.0;
  controls.minPolarAngle = 0.32;
  controls.maxPolarAngle = Math.PI * 0.64;

  // Very slow, romantic automatic orbital drift around the bouquet
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.45;

  controls.update();

  function handleResize(width, height) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function zoomBy(factor) {
    const offset = camera.position.clone().sub(controls.target);
    const currentDist = offset.length();
    const targetDist = THREE.MathUtils.clamp(
      currentDist * factor,
      controls.minDistance,
      controls.maxDistance
    );
    offset.setLength(targetDist);
    const nextPos = controls.target.clone().add(offset);

    gsap.to(camera.position, {
      x: nextPos.x,
      y: nextPos.y,
      z: nextPos.z,
      duration: 0.65,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  function zoomIn() {
    zoomBy(0.82);
  }

  function zoomOut() {
    zoomBy(1.22);
  }

  function resetView() {
    const targetPos = computeResponsivePosition(window.innerWidth, window.innerHeight);
    gsap.to(camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 1.2,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
    gsap.to(controls.target, {
      x: defaultTarget.x,
      y: defaultTarget.y,
      z: defaultTarget.z,
      duration: 1.2,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
  }

  function setAutoOrbit(enabled) {
    controls.autoRotate = Boolean(enabled);
  }

  function toggleAutoOrbit() {
    controls.autoRotate = !controls.autoRotate;
    return controls.autoRotate;
  }

  function isAutoOrbit() {
    return controls.autoRotate;
  }

  function update() {
    controls.update();
  }

  return {
    camera,
    controls,
    handleResize,
    zoomIn,
    zoomOut,
    resetView,
    setAutoOrbit,
    toggleAutoOrbit,
    isAutoOrbit,
    update,
  };
}
