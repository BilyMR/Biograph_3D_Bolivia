// ============================================================================
// BioGraph 3D — Carga y Gestión de Modelos 3D y Animaciones de Mixamo (Tema 4)
// Carga de GLB, fijación de animaciones in-place y clonación con SkeletonUtils
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const gltfLoader = new GLTFLoader();

export const genderAssets = {
  M: { walkGltf: null, idleGltf: null },
  F: { walkGltf: null, idleGltf: null }
};

/**
 * Corrige el desplazamiento del hueso 'Hips' para que las animaciones de marcha
 * o respiración se reproduzcan "in-place" (en el lugar exacto del paciente).
 */
export function makeClipInPlace(clip) {
  if (!clip) return null;
  const clonedClip = clip.clone();

  clonedClip.tracks.forEach(track => {
    // Si es la pista de traslación del Hips (caderas), fijamos X y Z para evitar que el personaje se desplace
    if (track.name.toLowerCase().includes('hips') && track.name.endsWith('.position')) {
      const values = track.values;
      const baseX = values[0];
      const baseZ = values[2];
      for (let i = 0; i < values.length; i += 3) {
        values[i] = baseX;
        values[i + 2] = baseZ;
      }
    }
  });

  return clonedClip;
}

/**
 * Carga segura de un archivo GLB con Promesa
 */
export function tryLoadGLB(url) {
  return new Promise((resolve) => {
    gltfLoader.load(
      url,
      (gltf) => resolve(gltf),
      undefined,
      (err) => {
        console.warn(`[GLTFLoader] No se pudo cargar: ${url}`, err);
        resolve(null);
      }
    );
  });
}

/**
 * Carga de los 4 archivos de modelos principales de Mixamo (Hombre y Mujer, Walk e Idle)
 */
export async function loadModelAssets(onStatusUpdate) {
  if (onStatusUpdate) onStatusUpdate("Cargando assets 3D: hombre1.glb, hombre2.glb, mujer1.glb, mujer2.glb...");

  const [h1, h2, m1, m2, xbotFallback] = await Promise.all([
    tryLoadGLB('./hombre1.glb'),
    tryLoadGLB('./hombre2.glb'),
    tryLoadGLB('./mujer1.glb'),
    tryLoadGLB('./mujer2.glb'),
    tryLoadGLB('https://threejs.org/examples/models/gltf/Xbot.glb')
  ]);

  genderAssets.M.walkGltf = h1 || h2 || xbotFallback;
  genderAssets.M.idleGltf = h2 || h1 || xbotFallback;

  genderAssets.F.walkGltf = m1 || m2 || h1 || xbotFallback;
  genderAssets.F.idleGltf = m2 || m1 || h2 || xbotFallback;

  console.log("✅ Assets de Mixamo inicializados:", {
    Hombre_Walk: !!genderAssets.M.walkGltf,
    Hombre_Idle: !!genderAssets.M.idleGltf,
    Mujer_Walk: !!genderAssets.F.walkGltf,
    Mujer_Idle: !!genderAssets.F.idleGltf
  });

  return genderAssets;
}

/**
 * Instancia un personaje individual a partir de los assets clonados con SkeletonUtils
 */
export function instantiateCharacter(sexo, estadoAnimacion, modelScale, pickableMeshes, parentWrapper) {
  const sexKey = sexo === 'F' ? 'F' : 'M';
  const isIdle = estadoAnimacion.includes('idle');

  const chosenGltf = isIdle
    ? (genderAssets[sexKey].idleGltf || genderAssets[sexKey].walkGltf)
    : (genderAssets[sexKey].walkGltf || genderAssets[sexKey].idleGltf);

  let characterRoot;
  let mixer = null;
  const actionsMap = { walk: null, idle: null };

  if (chosenGltf && chosenGltf.scene) {
    // Clonación de la jerarquía de huesos mediante SkeletonUtils
    characterRoot = SkeletonUtils.clone(chosenGltf.scene);
    characterRoot.scale.setScalar(modelScale);

    characterRoot.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData.parentWrapper = parentWrapper;
        pickableMeshes.push(child);
      }
    });

    mixer = new THREE.AnimationMixer(characterRoot);

    const walkClip = genderAssets[sexKey].walkGltf?.animations?.[0];
    const idleClip = genderAssets[sexKey].idleGltf?.animations?.[0] ||
                     THREE.AnimationClip.findByName(chosenGltf.animations || [], 'idle') ||
                     walkClip;

    if (walkClip) {
      actionsMap.walk = mixer.clipAction(makeClipInPlace(walkClip));
    }
    if (idleClip) {
      actionsMap.idle = mixer.clipAction(makeClipInPlace(idleClip));
    }

    const activeAction = isIdle
      ? (actionsMap.idle || actionsMap.walk)
      : (actionsMap.walk || actionsMap.idle);

    if (activeAction) {
      // Ajuste de velocidad según la gravedad del paso (marcha normal vs marcha claudicante / dolor)
      activeAction.timeScale = estadoAnimacion === 'walk_limp' ? 0.62 : 1.0;
      activeAction.play();
    }
  } else {
    // Geometría procedural de respaldo (cápsula estilizada) si no hay modelo GLB cargado
    const capsuleGeo = new THREE.CapsuleGeometry(0.36 * modelScale, 1.1 * modelScale, 8, 16);
    const capsuleMat = new THREE.MeshStandardMaterial({
      color: sexo === 'F' ? 0xf472b6 : 0x60a5fa,
      roughness: 0.4
    });
    characterRoot = new THREE.Mesh(capsuleGeo, capsuleMat);
    characterRoot.position.y = 0.95;
    characterRoot.castShadow = true;
    characterRoot.userData.parentWrapper = parentWrapper;
    pickableMeshes.push(characterRoot);
  }

  return { characterRoot, mixer, actionsMap };
}

/**
 * Soporte para que el usuario o docente suba sus propios .glb desde el navegador
 */
export function setupGlbUpload(inputElement, onNewModelsLoaded) {
  if (!inputElement) return;

  inputElement.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    for (const file of files) {
      const name = file.name.toLowerCase();
      const url = URL.createObjectURL(file);
      const loaded = await tryLoadGLB(url);
      if (!loaded) continue;

      if (name.includes('mujer2')) genderAssets.F.idleGltf = loaded;
      else if (name.includes('mujer')) genderAssets.F.walkGltf = loaded;
      else if (name.includes('hombre2')) genderAssets.M.idleGltf = loaded;
      else genderAssets.M.walkGltf = loaded;
    }

    if (!genderAssets.M.idleGltf) genderAssets.M.idleGltf = genderAssets.M.walkGltf;
    if (!genderAssets.F.idleGltf) genderAssets.F.idleGltf = genderAssets.F.walkGltf;

    if (onNewModelsLoaded) onNewModelsLoaded();
  });
}
