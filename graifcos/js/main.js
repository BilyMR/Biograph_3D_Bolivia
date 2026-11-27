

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

function handleFilterUpdate(newCriteria) {
  currentFilters = { ...currentFilters, ...newCriteria };
  const visibles = filterCohort(currentFilters);
  updateKPIs(visibles);
}

function handleTimelineDateChange(maxDate, dayOfYear) {
  
  const effectiveDate = dayOfYear >= 365 ? null : maxDate;
  handleFilterUpdate({ maxDate: effectiveDate });
}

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

async function bootstrap() {
  const container = document.getElementById('canvas-container');
  const labelsLayer = document.getElementById('labels-layer');
  const loaderOverlay = document.getElementById('loader-overlay');
  const loaderText = document.getElementById('loader-text');

  initSceneManager(container);

  initGuides(scene, labelsLayer);

  cachedPatients = await loadDataset();

  await loadModelAssets((msg) => {
    if (loaderText) loaderText.textContent = msg;
  });

  const glbInput = document.getElementById('glb-upload');
  setupGlbUpload(glbInput, () => {
    clearCohort(scene);
    pickableMeshes.length = 0;
    buildCohort(cachedPatients, scene, pickableMeshes);
    handleFilterUpdate({});
  });

  buildCohort(cachedPatients, scene, pickableMeshes);

  initUI(pickableMeshes, handleFilterUpdate, handleApplyCustomJson);

  timelineController = initTimelineController(handleTimelineDateChange);

  updateKPIs(cachedPatients);

  if (loaderOverlay) {
    loaderOverlay.style.opacity = '0';
    setTimeout(() => {
      loaderOverlay.style.display = 'none';
    }, 400);
  }

  startRenderLoop();
}

const clock = new THREE.Clock();

function startRenderLoop() {
  function animate(time) {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    for (let i = 0; i < mixers.length; i++) {
      mixers[i].update(delta);
    }

    for (let i = 0; i < shaderUniformsList.length; i++) {
      shaderUniformsList[i].uTime.value = elapsed + i * 0.35;
    }

    updateBadges(headBadgesList, delta, elapsed);

    TWEEN.update(time);

    controls.update();

    updateProjections2D();

    renderer.render(scene, activeCamera);
  }

  animate();
}

window.addEventListener('DOMContentLoaded', bootstrap);
