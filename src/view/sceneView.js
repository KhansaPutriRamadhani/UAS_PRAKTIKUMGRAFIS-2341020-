// ============================================================
// sceneView.js — VIEW (3D)
// Semua urusan three.js: scene, kamera, lighting, model 3D,
// particle system, dan kontrol mouse (OrbitControls) ada di sini.
// File ini tidak tahu apa-apa soal DOM/panel info (itu tugas uiView.js)
// ataupun alur tahap simulasi (itu tugas simController.js).
// ============================================================

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { stages, defaultSettings } from '../model/organData.js';

let scene, camera, renderer, controls;
let human;
let digestiveSystem;
let bodyGroup;
let food;

let startZoom = false;
let zoomFinished = false;
let rotateBody = true;
let rotationSpeed = defaultSettings.rotationSpeed;
let particlesEnabled = defaultSettings.showParticles;

// posisi kamera saat masuk ke mode "jelajah organ"
const targetCameraPos = new THREE.Vector3(0, 2.7, 2.6);

// target posisi makanan saat ini (untuk animasi lerp antar organ)
const foodTarget = new THREE.Vector3();
let currentPath = [];
let currentPoint = 0;
let isMoving = false;

const paths = [

  // Mulut (posisi awal)
  [
    new THREE.Vector3(0.02, 3.45, 0.11)
  ],

  // Mulut → Kerongkongan
  [
    new THREE.Vector3(0.02, 3.45, 0.11),
    new THREE.Vector3(0.01, 3.30, 0.09),
    new THREE.Vector3(0.00, 3.18, 0.06),
    new THREE.Vector3(-0.02, 3.08, 0.03),
    new THREE.Vector3(-0.04, 3.00, 0.01)
  ],

  // Kerongkongan → Lambung
  [
    new THREE.Vector3(-0.04, 3.00, 0.01),
    new THREE.Vector3(-0.02, 2.90, 0.02),
    new THREE.Vector3(0.02, 2.80, 0.03),
    new THREE.Vector3(0.06, 2.72, 0.04),
    new THREE.Vector3(0.09, 2.65, 0.05)
  ],

  // Lambung → Usus Halus
  [
    new THREE.Vector3(0.09, 2.65, 0.05),
    new THREE.Vector3(0.05, 2.60, 0.05),
    new THREE.Vector3(0.01, 2.55, 0.05),
    new THREE.Vector3(-0.02, 2.50, 0.05),
    new THREE.Vector3(-0.05, 2.43, 0.05)
  ],

  // Usus Halus → Usus Besar → Rektum
  [
      // masuk ke usus besar
      new THREE.Vector3(-0.05, 2.43, 0.05),

      // turun sedikit
      new THREE.Vector3(-0.12, 2.38, 0.05),
      new THREE.Vector3(-0.18, 2.28, 0.05),

      // naik (ascending colon)
      new THREE.Vector3(-0.18, 2.43, 0.05),
      new THREE.Vector3(-0.18, 2.43, 0.05),

      // menyamping atas (transverse colon)
      new THREE.Vector3(-0.05, 2.50, 0.05),
      new THREE.Vector3(0.10, 2.50, 0.05),
      new THREE.Vector3(0.21, 2.50, 0.05),

      // turun kanan (descending colon)
      new THREE.Vector3(0.21, 2.50, 0.05),
      new THREE.Vector3(0.21, 2.35, 0.05),

      // sigmoid
      new THREE.Vector3(0.12, 2.20, 0.05),
      new THREE.Vector3(0.02, 2.18, 0.05),

      // rektum (akhir)
      new THREE.Vector3(-0.02, 2.08, 0.05)
  ]

];
// wadah untuk semua particle burst yang sedang aktif
const activeParticles = [];

const clock = new THREE.Clock();

export function initScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111827);
  scene.fog = new THREE.Fog(0x111827, 6, 14);

  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  camera.position.set(0, 1.8, 4.6);
  camera.lookAt(0, 1.5, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);

  // --- Kontrol mouse: drag untuk rotate, scroll untuk zoom ---
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.2;
  controls.maxDistance = 8;
  controls.target.set(0, 1.8, 0);
  controls.maxPolarAngle = Math.PI * 0.85;

  // --- Lighting ---
  scene.add(new THREE.AmbientLight(0xffffff, 1.2));

  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(5, 10, 5);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  scene.add(light);

  const rimLight = new THREE.PointLight(0x6ea8ff, 0.8, 20);
  rimLight.position.set(-4, 3, -3);
  scene.add(rimLight);

  // --- Lantai ---
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.9 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  bodyGroup = new THREE.Group();
  scene.add(bodyGroup);

  loadHuman();
  loadDigestiveSystem();
  createFood();

  window.addEventListener('resize', onResize);

  animate();
}

function loadHuman() {
  const loader = new GLTFLoader();

  loader.load(
    '/models/Human.glb',
    (gltf) => {
      human = gltf.scene;

      human.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.material.side = THREE.DoubleSide;
        }
      });

      human.scale.setScalar(0.18);

      const box = new THREE.Box3().setFromObject(human);
      const center = box.getCenter(new THREE.Vector3());

      human.position.x -= center.x;
      human.position.y -= box.min.y;
      human.position.z -= center.z;

      bodyGroup.add(human);
    },
    undefined,
    (err) => console.error('Gagal load model manusia:', err)
  );
}

function loadDigestiveSystem() {
  const loader = new GLTFLoader();

  loader.load(
    '/models/DigestiveSystem/scene.gltf',
    (gltf) => {
      digestiveSystem = gltf.scene;
      digestiveSystem.scale.set(0.021, 0.021, 0.021);
      digestiveSystem.position.set(0, 2.2, -0.038);
      digestiveSystem.visible = true;

      digestiveSystem.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      bodyGroup.add(digestiveSystem);
    },
    undefined,
    (err) => console.error('Gagal load sistem pencernaan:', err)
  );
}

function createFood() {
  const geometry = new THREE.SphereGeometry(0.04, 32, 32);
  const material = new THREE.MeshStandardMaterial({
    color: 0xff9933,
    emissive: 0xff5500,
    emissiveIntensity: 0.25
  });

  food = new THREE.Mesh(geometry, material);
  food.castShadow = true;

  // makanan mulai persis di posisi organ pertama (mulut),
  // bukan melayang jauh di depan tubuh
  const mouthPos = stages[0].position;
  food.position.set(mouthPos.x, mouthPos.y, mouthPos.z);
  food.visible = false;

  bodyGroup.add(food);
  foodTarget.copy(food.position);
}

// ------------------------------------------------------------
// Particle system: ledakan partikel kecil (enzim/nutrisi) di
// posisi organ setiap kali makanan tiba di tahap baru.
// ------------------------------------------------------------
function spawnParticles(position, color) {
  if (!particlesEnabled) return;

  const count = 40;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = [];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = position.x;
    positions[i * 3 + 1] = position.y;
    positions[i * 3 + 2] = position.z;

    velocities.push(
      new THREE.Vector3(
        (Math.random() - 0.5) * 0.6,
        Math.random() * 0.6 + 0.2,
        (Math.random() - 0.5) * 0.6
      )
    );
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color,
    size: 0.025,
    transparent: true,
    opacity: 1,
    depthWrite: false
  });

  const points = new THREE.Points(geometry, material);
  bodyGroup.add(points);

  activeParticles.push({
    points,
    velocities,
    life: 0,
    maxLife: 1.4
  });
}

function updateParticles(delta) {
  for (let i = activeParticles.length - 1; i >= 0; i--) {
    const p = activeParticles[i];
    p.life += delta;

    const positions = p.points.geometry.attributes.position.array;

    for (let j = 0; j < p.velocities.length; j++) {
      positions[j * 3] += p.velocities[j].x * delta;
      positions[j * 3 + 1] += p.velocities[j].y * delta;
      positions[j * 3 + 2] += p.velocities[j].z * delta;
      p.velocities[j].y -= delta * 0.5; // gravitasi ringan
    }

    p.points.geometry.attributes.position.needsUpdate = true;
    p.points.material.opacity = 1 - p.life / p.maxLife;

    if (p.life >= p.maxLife) {
      bodyGroup.remove(p.points);
      p.points.geometry.dispose();
      p.points.material.dispose();
      activeParticles.splice(i, 1);
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  if (rotateBody && bodyGroup) {
    bodyGroup.rotation.y += rotationSpeed;
  }

  if (startZoom && !zoomFinished) {
    camera.position.lerp(targetCameraPos, 0.03);
    camera.lookAt(0, 2.7, 0);
    controls.target.lerp(new THREE.Vector3(0, 2.2, 0), 0.03);

    if (camera.position.distanceTo(targetCameraPos) < 0.05) {
      zoomFinished = true;
      startZoom = false;
      food.visible = true;
    }
  }

  if (isMoving && currentPath.length > 0) {

      const target = currentPath[currentPoint];

      food.position.lerp(target, 0.08);

      if (food.position.distanceTo(target) < 0.01) {

          currentPoint++;

          if (currentPoint >= currentPath.length) {

              isMoving = false;

          }

      }

  }

  updateParticles(delta);
  controls.update();
  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ------------------------------------------------------------
// API publik yang dipakai controller / main.js
// ------------------------------------------------------------

export function startSimulation() {
  if (human) {
    human.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone();
        child.material.transparent = true;
        child.material.opacity = defaultSettings.bodyOpacity;
      }
    });
  }

  rotateBody = false;
  startZoom = true;
  zoomFinished = false;
}

export function goToStage(index) {

    const stage = stages[index];
    if (!stage || !food) return;

    currentPath = paths[index];
    currentPoint = 0;
    isMoving = true;

    spawnParticles(
        new THREE.Vector3(stage.position.x, stage.position.y, stage.position.z),
        stage.particleColor
    );

}

export function resetScene() {
  rotateBody = true;
  startZoom = false;
  zoomFinished = false;

  camera.position.set(0, 1.8, 4.6);
  camera.lookAt(0, 1.5, 0);
  controls.target.set(0, 1.8, 0);

  if (food) {
    food.visible = false;
    const mouthPos = stages[0].position;
    food.position.set(mouthPos.x, mouthPos.y, mouthPos.z);
    foodTarget.copy(food.position);
  }

  if (human) {
    human.traverse((child) => {
      if (child.isMesh) {
        child.material.opacity = 1;
      }
    });
  }
}

export function setRotationSpeed(value) {
  rotationSpeed = value;
}

export function setBodyOpacity(value) {
  defaultSettings.bodyOpacity = value;
  if (human) {
    human.traverse((child) => {
      if (child.isMesh && child.material.transparent) {
        child.material.opacity = value;
      }
    });
  }
}

export function setParticlesEnabled(value) {
  particlesEnabled = value;
}