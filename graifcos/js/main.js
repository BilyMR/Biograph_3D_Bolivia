// ============================================================================
// BioGraph 3D Santa Cruz, Bolivia — Archivo Principal de Entrada (Bootstrap)
// Integración modular de Gráficos por Computador e Informática Médica
// ============================================================================
import * as THREE from 'three';
import * as TWEEN from '@tweenjs/tween.js';
import { FALLBACK_PATIENTS } from './config.js';
import { initSceneManager, scene, renderer, activeCamera, controls } from './scene.js';
import { updateBadges } from './badges.js';
import { loadModelAssets, setupGlbUpload } from './models.js';
import {
  initGuides,
  buildCohort,
  clearCohort,
  patientNodes,
  mixers,
  shaderUniformsList,
  headBadgesList,
  filterCohort
} from './cohort.js';
import { initUI, updateKPIs, updateProjections2D, selectedNode } from './ui.js';
import { initTimelineController } from './timeline.js';

const pickableMeshes = [];
let cachedPatients = [];
let timelineController = null;
let currentFilters = {
  genero: 'TODOS',
  especialidad: 'TODAS',
  clinica: 'TODAS',
  riesgo: 'TODOS',
  searchText: '',
  maxDate: null
};

/**
 * Carga el dataset JSON de pacientes de Santa Cruz o recurre al respaldo embebido
 */
async function loadDataset() {
  try {
    const res = await fetch('./pacientes_bolivia.json');
    if (!res.ok) throw new Error("Dataset local no disponible vía HTTP directo");
    const json = await res.json();
    return json;
  } catch (err) {
    console.info("ℹ️ Cargando dataset clínico desde configuración embebida:", err);
    return FALLBACK_PATIENTS;
  }
}

/**
 * Manejador unificado de filtrado de datos (Filtros del HUD + Filtro temporal)
 */
function handleFilterUpdate(newCriteria) {
  currentFilters = { ...currentFilters, ...newCriteria };
  const visibles = filterCohort(currentFilters);
  updateKPIs(visibles);
}

/**
 * Manejador del Slider y Reproductor de Línea de Tiempo
 */
function handleTimelineDateChange(maxDate, dayOfYear) {
  // Cuando se llega al día 365, maxDate es null para ver todo el año sin restricción
  const effectiveDate = dayOfYear >= 365 ? null : maxDate;
  handleFilterUpdate({ maxDate: effectiveDate });
}

/**
 * Manejador para aplicar JSON pegado dinámicamente en el HUD
 */
function handleApplyCustomJson(parsedJson) {
  if (Array.isArray(parsedJson)) {
    cachedPatients = parsedJson;
  } else if (parsedJson && parsedJson.paciente_id) {
    const idx = cachedPatients.findIndex(p => p.paciente_id === parsedJson.paciente_id);
    if (idx >= 0) {
      cachedPatients[idx] = parsedJson;
    } else {
      cachedPatients.push(parsedJson);
    }
  }

  clearCohort(scene);
  pickableMeshes.length = 0;
  buildCohort(cachedPatients, scene, pickableMeshes);
  handleFilterUpdate({});
}

/**
 * Función de inicialización general de la aplicación
 */
async function bootstrap() {
  const container = document.getElementById('canvas-container');
  const labelsLayer = document.getElementById('labels-layer');
  const loaderOverlay = document.getElementById('loader-overlay');
  const loaderText = document.getElementById('loader-text');

  // 1. Inicializar Motor 3D de Three.js
  initSceneManager(container);

  // 2. Inicializar Guías espaciales, etiquetas y marcas de clusters
  initGuides(scene, labelsLayer);

  // 3. Cargar Dataset de Pacientes
  cachedPatients = await loadDataset();

  // 4. Cargar Assets 3D de Mixamo (.glb)
  await loadModelAssets((msg) => {
    if (loaderText) loaderText.textContent = msg;
  });

  // 5. Soporte para carga de archivos GLB externos del usuario
  const glbInput = document.getElementById('glb-upload');
  setupGlbUpload(glbInput, () => {
    clearCohort(scene);
    pickableMeshes.length = 0;
    buildCohort(cachedPatients, scene, pickableMeshes);
    handleFilterUpdate({});
  });

  // 6. Construir Cohorte Tridimensional
  buildCohort(cachedPatients, scene, pickableMeshes);

  // 7. Inicializar Controlador de Interfaz de Usuario (HUD, Raycaster, Popups)
  initUI(pickableMeshes, handleFilterUpdate, handleApplyCustomJson);

  // 8. Inicializar Controlador de Línea de Tiempo
  timelineController = initTimelineController(handleTimelineDateChange);

  // 9. Calcular KPIs iniciales
  updateKPIs(cachedPatients);

  // 10. Ocultar pantalla de carga con transición suave
  if (loaderOverlay) {
    loaderOverlay.style.opacity = '0';
    setTimeout(() => {
      loaderOverlay.style.display = 'none';
    }, 400);
  }

  // 11. Iniciar Bucle de Renderizado
  startRenderLoop();
}

/**
 * Ciclo de Renderizado Continuo (Render Loop a 60 FPS)
 */
const clock = new THREE.Clock();

function startRenderLoop() {
  function animate(time) {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // 1. Actualización de mezcladores de animación Mixamo (THREE.AnimationMixer)
    for (let i = 0; i < mixers.length; i++) {
      mixers[i].update(delta);
    }

    // 2. Actualización de tiempo en shaders GLSL para animación de auras
    for (let i = 0; i < shaderUniformsList.length; i++) {
      shaderUniformsList[i].uTime.value = elapsed + i * 0.35;
    }

    // 3. Animación procedural de emblemas 3D sobre la cabeza
    updateBadges(headBadgesList, delta, elapsed);

    // 4. Actualización de interpolaciones de Tween.js
    TWEEN.update(time);

    // 5. Actualización de controles orbitales
    controls.update();

    // 6. Proyección matemática 3D -> 2D para etiquetas y Pop-up interactivo
    updateProjections2D();

    // 7. Renderizado final de la escena
    renderer.render(scene, activeCamera);
  }

  animate();
}

// Inicializar al cargar el documento
window.addEventListener('DOMContentLoaded', bootstrap);
