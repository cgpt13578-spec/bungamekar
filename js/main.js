import * as THREE from 'three';
import { createBouquet } from './bouquet.js';
import { createPetalParticles } from './particles.js';
import { createCameraController } from './camera.js';
import { createBouquetAnimation } from './animation.js';

function init() {
  const container = document.getElementById('canvas-container');
  const loaderEl = document.getElementById('loader');

  // 1. Scene
  const scene = new THREE.Scene();

  // 2. Lightweight High-FPS Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // 3. Camera & OrbitControls (mouse drag to rotate, scroll/pinch to zoom)
  const camController = createCameraController(renderer);

  // 4. Bright, Soft, Airy Daylight Studio Lighting
  const hemiLight = new THREE.HemisphereLight('#fffbf5', '#d9c6bc', 1.25);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff6e8', 1.75);
  keyLight.position.set(4.5, 8.2, 6.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2.0;
  keyLight.shadow.camera.far = 18.0;
  keyLight.shadow.camera.left = -4.2;
  keyLight.shadow.camera.right = 4.2;
  keyLight.shadow.camera.top = 4.5;
  keyLight.shadow.camera.bottom = -4.5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#ffe8ef', 0.7);
  fillLight.position.set(-5.0, 3.6, 4.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight('#fff0d4', 0.95);
  rimLight.position.set(-1.5, 6.0, -5.5);
  scene.add(rimLight);

  // 5. Build the 3D Tulip Bouquet (with flowers blooming along the stems)
  const bouquet = createBouquet();
  scene.add(bouquet.group);

  const spawnOrigins = bouquet.getFlowerHeadPositions();

  // 6. Lightweight Instanced Floating 3D Tulip Petals
  const particles = createPetalParticles(scene, spawnOrigins);

  // 7. GSAP Master Timeline (autoplays seamlessly on load)
  const animation = createBouquetAnimation({
    bouquet,
    particles,
  });

  // Responsive Resize Handler
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h);
    camController.handleResize(w, h);
  });

  // 8. Main Render Loop
  const clock = new THREE.Clock();
  let simTime = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    if (!animation.isPaused()) {
      simTime += dt;
      bouquet.update(simTime, animation.getSwayIntensity());
      particles.update(dt, simTime);
    }

    camController.update();
    renderer.render(scene, camController.camera);
  }

  animate();

  // Instant smooth reveal & autoplay
  requestAnimationFrame(() => {
    if (loaderEl) loaderEl.classList.add('is-hidden');
    animation.play();
  });
}

init();
