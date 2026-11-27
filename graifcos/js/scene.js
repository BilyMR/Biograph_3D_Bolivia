// ============================================================================
// BioGraph 3D — Gestión de Escena, Iluminación, Cámaras y Sombras (Temas 4 y 5)
// Soporte dual: Cámara Perspectiva y Axonométrica / Ortogonal Isométrica
// ============================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as TWEEN from '@tweenjs/tween.js';
import { CAMERA_PRESETS } from './config.js';

export let scene;
export let renderer;
export let perspCamera;
export let orthoCamera;
export let activeCamera;
export let controls;
export let isOrtho = false;

const frustumSize = 42;

/**
 * Texturizado procedural 2D con repetición (s, t) (Lección 6: Texturas)
 */
function createClinicalFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Fondo clínico oscuro azul medianoche
  ctx.fillStyle = '#060a16';
  ctx.fillRect(0, 0, 256, 256);

  // Cuadrícula médica / baldosas antisépticas
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 256, 256);

  // Detalle central holográfico
  ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
  ctx.fillRect(125, 125, 6, 6);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(24, 24);
  return texture;
}

/**
 * Inicializa la escena 3D, cámaras, luces y sombras
 */
export function initSceneManager(containerElement) {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040711);
  scene.fog = new THREE.FogExp2(0x040711, 0.009);

  const aspect = window.innerWidth / window.innerHeight;

  // 1. Cámara en Perspectiva (Visión cónica natural)
  perspCamera = new THREE.PerspectiveCamera(44, aspect, 0.5, 300);
  perspCamera.position.set(6, 26, 44);

  // 2. Cámara Ortográfica (Visión axonométrica isométrica para planimetría - Tema 5)
  orthoCamera = new THREE.OrthographicCamera(
    (-frustumSize * aspect) / 2,
    (frustumSize * aspect) / 2,
    frustumSize / 2,
    -frustumSize / 2,
    -120,
    300
  );
  orthoCamera.position.set(34, 28, 34);

  activeCamera = perspCamera;
  isOrtho = false;

  // 3. Renderer WebGL con Shadow Mapping
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  containerElement.appendChild(renderer.domElement);

  // 4. Controles de Órbita
  controls = new OrbitControls(activeCamera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.02; // Evita cruzar por debajo del suelo
  controls.minDistance = 6;
  controls.maxDistance = 140;

  // 5. Sistema de Iluminación
  const ambientLight = new THREE.AmbientLight(0xdbeafe, 1.45);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x0f172a, 1.15);
  hemiLight.position.set(0, 35, 0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 2.3);
  dirLight.position.set(22, 40, 26);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.left = -38;
  dirLight.shadow.camera.right = 38;
  dirLight.shadow.camera.top = 32;
  dirLight.shadow.camera.bottom = -32;
  dirLight.shadow.bias = -0.0004;
  scene.add(dirLight);

  // Luz secundaria de relleno lateral
  const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
  fillLight.position.set(-25, 20, -20);
  scene.add(fillLight);

  // 6. Piso Clínico Texturizado
  const floorGeo = new THREE.PlaneGeometry(84, 64);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    map: createClinicalFloorTexture(),
    roughness: 0.8,
    metalness: 0.15
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // 7. Evento Resize
  window.addEventListener('resize', handleResize);

  return { scene, renderer, activeCamera, controls };
}

function handleResize() {
  const aspect = window.innerWidth / window.innerHeight;

  perspCamera.aspect = aspect;
  perspCamera.updateProjectionMatrix();

  orthoCamera.left = (-frustumSize * aspect) / 2;
  orthoCamera.right = (frustumSize * aspect) / 2;
  orthoCamera.top = frustumSize / 2;
  orthoCamera.bottom = -frustumSize / 2;
  orthoCamera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
}

/**
 * Conmuta entre cámara en Perspectiva e Isométrica (Ortográfica)
 */
export function setCameraProjection(useOrtho) {
  isOrtho = useOrtho;
  activeCamera = isOrtho ? orthoCamera : perspCamera;
  controls.object = activeCamera;
  controls.update();
  return isOrtho;
}

/**
 * Aplica un preset de cámara con animación fluida de Tween.js
 */
export function applyCameraPreset(presetKey) {
  const preset = CAMERA_PRESETS[presetKey];
  if (!preset) return;

  setCameraProjection(preset.isOrtho);

  const [px, py, pz] = preset.pos;
  const [tx, ty, tz] = preset.target;

  new TWEEN.Tween(activeCamera.position)
    .to({ x: px, y: py, z: pz }, 900)
    .easing(TWEEN.Easing.Cubic.InOut)
    .start();

  new TWEEN.Tween(controls.target)
    .to({ x: tx, y: ty, z: tz }, 900)
    .easing(TWEEN.Easing.Cubic.InOut)
    .start();
}

/**
 * Enfoca suavemente la cámara sobre una posición (ej. paciente seleccionado)
 */
export function focusCameraOn(targetVector3, offsetDistance = 10) {
  const currentCamPos = activeCamera.position;
  const direction = currentCamPos.clone().sub(targetVector3).normalize();
  const targetCamPos = targetVector3.clone().add(direction.multiplyScalar(offsetDistance));
  targetCamPos.y = Math.max(3.5, targetCamPos.y);

  new TWEEN.Tween(controls.target)
    .to({ x: targetVector3.x, y: targetVector3.y + 1.2, z: targetVector3.z }, 750)
    .easing(TWEEN.Easing.Quadratic.Out)
    .start();

  new TWEEN.Tween(activeCamera.position)
    .to({ x: targetCamPos.x, y: targetCamPos.y, z: targetCamPos.z }, 850)
    .easing(TWEEN.Easing.Quadratic.Out)
    .start();
}
