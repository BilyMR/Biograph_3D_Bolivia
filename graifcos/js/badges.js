// ============================================================================
// BioGraph 3D — Emblemas Tridimensionales por Especialidad (Geometría Procedural)
// Representación visual sin alterar la textura nativa de la piel/ropa del modelo
// ============================================================================
import * as THREE from 'three';

/**
 * Genera el grupo 3D de la figura flotante representativa de la especialidad
 */
export function createSpecialtyHeadBadge(especialidad, colorHex, scaleFactor = 1.0) {
  const group = new THREE.Group();
  const color = new THREE.Color(colorHex);

  const mainMat = new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 0.68,
    roughness: 0.22,
    metalness: 0.65
  });

  let mainMesh;
  if (especialidad === "Cardiología") {
    // Octaedro tallado para Cardiología
    mainMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), mainMat);
  } else if (especialidad === "Traumatología") {
    // Cruz 3D ortopédica para Traumatología
    mainMesh = new THREE.Group();
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.14), mainMat);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.14), mainMat);
    vBar.castShadow = true;
    hBar.castShadow = true;
    mainMesh.add(vBar, hBar);
  } else if (especialidad === "Oncología") {
    // Icosaedro para Oncología
    mainMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 0), mainMat);
  } else if (especialidad === "Neurología") {
    // Nudo Torus complejo para Neurología (simboliza vías sinápticas)
    mainMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(0.15, 0.046, 48, 12), mainMat);
  } else {
    // Dodecaedro para Pediatría
    mainMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), mainMat);
  }

  if (mainMesh.isMesh) mainMesh.castShadow = true;
  group.add(mainMesh);

  // Anillo de energía giratorio debajo de la figura
  const ringGeo = new THREE.TorusGeometry(0.35, 0.024, 12, 36);
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.85 });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  group.add(ringMesh);

  // Altura base proporcional a la estatura del paciente
  const baseHeight = 2.18 * scaleFactor;
  group.position.set(0, baseHeight, 0);

  group.userData = {
    baseHeight,
    phase: Math.random() * Math.PI * 2,
    mainMesh,
    ringMesh
  };

  return group;
}

/**
 * Actualiza la rotación y el cabeceo sinusoidal de todos los emblemas en el render loop
 */
export function updateBadges(badgesList, delta, elapsed) {
  for (let i = 0; i < badgesList.length; i++) {
    const badge = badgesList[i];
    const { baseHeight, phase, mainMesh, ringMesh } = badge.userData;

    // Movimiento oscilatorio suave arriba/abajo
    badge.position.y = baseHeight + Math.sin(elapsed * 2.6 + phase) * 0.09;

    if (mainMesh) {
      mainMesh.rotation.y += delta * 1.6;
      mainMesh.rotation.x += delta * 0.7;
    }
    if (ringMesh) {
      ringMesh.rotation.z -= delta * 1.3;
    }
  }
}
